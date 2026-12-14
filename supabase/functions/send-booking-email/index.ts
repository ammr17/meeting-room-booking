import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// ── Change this to the real shared Gmail before deploying ──
const ADMIN_CALENDAR_EMAIL = "hijaneismat158@gmail.com";
const FROM_ADDRESS = "SMMTC Booking <noreply@smmtc.cc>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────

function buildICS(
  summary: string,
  description: string,
  location: string,
  dateStr: string,    // YYYY-MM-DD
  startTime: string,  // HH:MM
  endTime: string,    // HH:MM
  uid: string
): string {
  const dateCompact = dateStr.replace(/-/g, "");
  const fmt = (t: string) => t.replace(":", "") + "00";
  const now = new Date().toISOString().replace(/[-:.]/g, "").slice(0, 15) + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SMMTC Meeting Room//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${uid}@smmtc.com`,
    `DTSTAMP:${now}`,
    `DTSTART:${dateCompact}T${fmt(startTime)}`,
    `DTEND:${dateCompact}T${fmt(endTime)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function buildCancelICS(
  summary: string,
  dateStr: string,
  startTime: string,
  endTime: string,
  uid: string
): string {
  const dateCompact = dateStr.replace(/-/g, "");
  const fmt = (t: string) => t.replace(":", "") + "00";
  const now = new Date().toISOString().replace(/[-:.]/g, "").slice(0, 15) + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SMMTC Meeting Room//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:CANCEL",
    "BEGIN:VEVENT",
    `UID:${uid}@smmtc.com`,
    `DTSTAMP:${now}`,
    `DTSTART:${dateCompact}T${fmt(startTime)}`,
    `DTEND:${dateCompact}T${fmt(endTime)}`,
    `SUMMARY:${summary}`,
    "STATUS:CANCELLED",
    "SEQUENCE:1",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function formatDate(dateStr: string): string {
  // Parse as local date to avoid UTC offset shifting the day
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-MY", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function bookingTable(fields: { label: string; value: string }[]): string {
  const rows = fields
    .filter((f) => f.value)
    .map(
      (f) =>
        `<tr>
          <td style="padding:6px 12px 6px 0;color:#666;white-space:nowrap;vertical-align:top;">${f.label}</td>
          <td style="padding:6px 0;font-weight:600;">${f.value}</td>
        </tr>`
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0;">${rows}</table>`;
}

// ─────────────────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  let body: { emailType?: string; cancelToken?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const { emailType, cancelToken } = body;

  if (!emailType || !cancelToken) {
    return new Response(JSON.stringify({ error: "Missing emailType or cancelToken" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  try {
    const { data: bookings, error } = await supabase
      .from("bookings")
      .select(`
        booking_date,
        name,
        email,
        department,
        staff_number,
        purpose,
        cancel_token,
        submission_email_sent,
        approval_email_sent,
        rejection_email_sent,
        cancellation_email_sent,
        rooms ( name, location, needs_approval ),
        time_slots ( label, start_time, end_time )
      `)
      .eq("cancel_token", cancelToken);

    if (error || !bookings || bookings.length === 0) {
      return new Response(JSON.stringify({ error: "Bookings not found" }), {
        status: 404,
        headers: corsHeaders,
      });
    }

    const booking = bookings[0];

    // Idempotency — never send the same email twice
    if (
      (emailType === "submitted"  && booking.submission_email_sent)  ||
      (emailType === "approved"   && booking.approval_email_sent)    ||
      (emailType === "rejected"   && booking.rejection_email_sent)   ||
      (emailType === "cancelled"  && booking.cancellation_email_sent)
    ) {
      return new Response(JSON.stringify({ success: true, skipped: true }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    // ── Core booking data ──
    const roomName     = booking.rooms.name;
    const roomLocation = booking.rooms.location || roomName;
    const needsApproval = booking.rooms.needs_approval;
    const date          = booking.booking_date;
    const name          = booking.name;
    const email         = booking.email;
    const cancelUrl     = `http://www.smmtc.cc/cancel?token=${encodeURIComponent(cancelToken)}`;

    // ── Sort slots and derive time range ──
    const slots = bookings
      .map((b: any) => b.time_slots)
      .sort((a: any, b: any) => a.start_time.localeCompare(b.start_time));

    const startTime    = slots[0].start_time.slice(0, 5);
    const endTime      = slots[slots.length - 1].end_time.slice(0, 5);
    const timeRange    = `${startTime} – ${endTime}`;
    const slotLabels   = slots.map((s: any) => s.label).join(", ");
    const formattedDate = formatDate(date);

    // ── Shared booking details table ──
    const detailsTable = bookingTable([
      { label: "Room",              value: roomName },
      { label: "Date",              value: formattedDate },
      { label: "Time",              value: timeRange },
      { label: "Slots",             value: slotLabels },
      { label: "Name",              value: name },
      { label: "Department",        value: booking.department },
      { label: "Staff / Student No.", value: booking.staff_number || "" },
      { label: "Purpose",           value: booking.purpose || "" },
      { label: "Booking Reference", value: `<span style="font-family:monospace;font-size:12px;">${cancelToken}</span>` },
    ]);

    // ── ICS file (built once, used for confirmed/approved emails) ──
    const icsDescription =
      `Booked by: ${name} (${booking.department})` +
      (booking.purpose ? `\\nPurpose: ${booking.purpose}` : "") +
      `\\nRef: ${cancelToken}`;

    const icsContent = buildICS(
      `[SMMTC] ${roomName} - ${booking.purpose}`,
      icsDescription,
      roomLocation,
      date,
      startTime,
      endTime,
      cancelToken
    );

    // Resend expects base64-encoded content for attachments
    const icsAttachment = {
      filename: "booking.ics",
      content: btoa(new TextEncoder().encode(icsContent).reduce((s, b) => s + String.fromCharCode(b), "")),
    };

    const icsEmailToAdmin = {
      from: FROM_ADDRESS,
      to: ADMIN_CALENDAR_EMAIL,
      subject: `[Calendar] ${roomName} — ${name} on ${formattedDate}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
          <h3 style="color:#1a3c34;">New Confirmed Booking — Add to Shared Calendar</h3>
          <p>Please open the attached <strong>.ics</strong> file to add this booking to the shared calendar.</p>
          ${detailsTable}
        </div>
      `,
      attachments: [icsAttachment],
    };

    // ─────────────────────────────────────────────────────
    // EMAIL SENDING LOGIC
    // ─────────────────────────────────────────────────────

    if (emailType === "submitted") {

      if (!needsApproval) {
        // ── Auto-approved room: confirmed immediately ──
        // 1. Booker gets a confirmation email
        await resend.emails.send({
          from: FROM_ADDRESS,
          to: email,
          subject: `Booking Confirmed — ${roomName} on ${formattedDate}`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
              <h2 style="color:#1a3c34;">Booking Confirmed!</h2>
              <p>Hello <strong>${name}</strong>,</p>
              <p>Your meeting room booking has been <strong>confirmed</strong>.</p>
              ${detailsTable}
              <p style="color:#555;">
                Your booking has been added to the <strong>SMMTC Shared Calendar</strong>.
                Please refer to it to view the full schedule.
              </p>
              <p style="margin-top:24px;">
                <a href="${cancelUrl}" style="color:#d32f2f;font-size:13px;">Cancel this booking</a>
              </p>
            </div>
          `,
        });

        // 2. Admin gets ICS to add to shared calendar
        await resend.emails.send(icsEmailToAdmin);

      } else {
        // ── Approval-required room: pending ──
        // Only booker gets an email — no ICS yet
        await resend.emails.send({
          from: FROM_ADDRESS,
          to: email,
          subject: `Booking Submitted — Awaiting Approval`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
              <h2 style="color:#1a3c34;">Booking Submitted Successfully</h2>
              <p>Hello <strong>${name}</strong>,</p>
              <p>Your booking request has been received and is <strong>pending approval</strong> from the administrator.</p>
              ${detailsTable}
              <p style="color:#555;">
                You will receive another email once your booking has been reviewed.
                The administrator aims to respond within <strong>5 working days</strong>.
              </p>
              <p style="margin-top:24px;">
                <a href="${cancelUrl}" style="color:#d32f2f;font-size:13px;">Cancel this booking request</a>
              </p>
            </div>
          `,
        });
      }

    } else if (emailType === "approved") {
      // ── Admin approved a pending booking ──
      // 1. Booker gets approval email
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: email,
        subject: `Booking Approved — ${roomName} on ${formattedDate}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h2 style="color:#1a3c34;">Booking Approved!</h2>
            <p>Hello <strong>${name}</strong>,</p>
            <p>Your meeting room booking has been <strong>approved</strong> by the administrator.</p>
            ${detailsTable}
            <p style="color:#555;">
              Your booking has been added to the <strong>SMMTC Shared Calendar</strong>.
              Please refer to it to view the full schedule.
            </p>
            <p style="margin-top:24px;">
              <a href="${cancelUrl}" style="color:#d32f2f;font-size:13px;">Cancel this booking</a>
            </p>
          </div>
        `,
      });

      // 2. Admin gets ICS to add to shared calendar
      await resend.emails.send(icsEmailToAdmin);

    } else if (emailType === "rejected") {
      // ── Admin rejected — booker only, no ICS ──
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: email,
        subject: `Booking Request Rejected`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h2 style="color:#d32f2f;">Booking Request Rejected</h2>
            <p>Hello <strong>${name}</strong>,</p>
            <p>Unfortunately, your meeting room booking request has been rejected by the administrator.</p>
            ${detailsTable}
            <p style="color:#555;">
              If you believe this is an error or require further clarification,
              please contact the SMMTC administrator directly.
            </p>
          </div>
        `,
      });

    } else if (emailType === "cancelled") {
      // ── Booking cancelled — email booker + send ICS cancellation to admin ──
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: email,
        subject: `Booking Cancelled`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h2 style="color:#d32f2f;">Booking Cancelled</h2>
            <p>Hello <strong>${name}</strong>,</p>
            <p>Your meeting room booking has been successfully <strong>cancelled</strong>.</p>
            ${detailsTable}
            <p style="color:#888;font-size:13px;">
              If you did not request this cancellation, please contact the administrator immediately.
            </p>
          </div>
        `,
      });

      // Send ICS cancellation to admin so the event is removed from shared calendar
      const cancelIcsContent = buildCancelICS(
        `[CANCELLED] ${roomName} - ${booking.purpose || name}`,
        date,
        startTime,
        endTime,
        cancelToken
      );

      const cancelIcsAttachment = {
        filename: "cancel-booking.ics",
        content: btoa(new TextEncoder().encode(cancelIcsContent).reduce((s, b) => s + String.fromCharCode(b), "")),
      };

      await resend.emails.send({
        from: FROM_ADDRESS,
        to: ADMIN_CALENDAR_EMAIL,
        subject: `[Cancelled] ${roomName} — ${booking.purpose || name} on ${formattedDate}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h3 style="color:#d32f2f;">Booking Cancelled — Remove from Shared Calendar</h3>
            <p>The following booking has been cancelled. Please open the attached <strong>.ics</strong> file to remove it from the shared calendar.</p>
            ${detailsTable}
          </div>
        `,
        attachments: [cancelIcsAttachment],
      });
    }

    // ── Mark email flag so it won't be sent again ──
    const flagColumn =
      emailType === "approved"  ? "approval_email_sent"     :
      emailType === "rejected"  ? "rejection_email_sent"    :
      emailType === "cancelled" ? "cancellation_email_sent" :
                                  "submission_email_sent";

    await supabase
      .from("bookings")
      .update({ [flagColumn]: true })
      .eq("cancel_token", cancelToken);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: corsHeaders,
    });

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Internal error", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
