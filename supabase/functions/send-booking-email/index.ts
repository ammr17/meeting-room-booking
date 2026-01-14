import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: corsHeaders }
    );
  }

  const { emailType, cancelToken } = body;

  if (!emailType || !cancelToken) {
    return new Response(
      JSON.stringify({ error: "Missing emailType or cancelToken" }),
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    // 1️⃣ Fetch bookings + email sent flags
    const { data: bookings, error } = await supabase
      .from("bookings")
      .select(`
        booking_date,
        name,
        email,
        approval_email_sent,
        rejection_email_sent,
        cancellation_email_sent,
        submission_email_sent,
        rooms ( name ),
        time_slots (
          label,
          start_time,
          end_time
        )
      `)
      .eq("cancel_token", cancelToken);

    if (error || !bookings || bookings.length === 0) {
      return new Response(
        JSON.stringify({ error: "Bookings not found" }),
        { status: 404, headers: corsHeaders }
      );
    }

    const booking = bookings[0];

    // 2️⃣ Idempotency check
    if (
      (emailType === "approved" && booking.approval_email_sent) ||
      (emailType === "rejected" && booking.rejection_email_sent) ||
      (emailType === "cancelled" && booking.cancellation_email_sent) ||
      (emailType === "submitted" && booking.submission_email_sent)
    ) {
      return new Response(
        JSON.stringify({ success: true, skipped: true }),
        { status: 200, headers: corsHeaders }
      );
    }

    const room = booking.rooms.name;
    const date = booking.booking_date;
    const name = booking.name;
    const email = booking.email;

    // 3️⃣ Sort slots
    const slots = bookings
      .map((b) => b.time_slots)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));

    const startTime = slots[0].start_time.slice(0, 5);
    const endTime = slots[slots.length - 1].end_time.slice(0, 5);
    const combinedLabel = `${startTime} - ${endTime}`;
    const detailedSlots = slots.map((s) => s.label).join(", ");

    // 4️⃣ ICS (approved only)
    let ics: string | undefined;
    if (emailType === "approved") {
      const dateStr = date.replace(/-/g, "");
      const format = (t: string) => t.replace(":", "") + "00";
      ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Meeting Room Booking
DTSTART:${dateStr}T${format(startTime)}
DTEND:${dateStr}T${format(endTime)}
LOCATION:${room}
DESCRIPTION:Meeting room booking approved
END:VEVENT
END:VCALENDAR`;
    }

    // 5️⃣ Email body
    let htmlBody = `<p>Hello ${name},</p>`;
    const cancelUrl = `https://meeting-room-booking-indol.vercel.app/cancel?token=${encodeURIComponent(cancelToken)}`;

    if (emailType === "approved") {
      htmlBody += `
        <p>Your booking has been approved.</p>
        <p><strong>Room:</strong> ${room}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${combinedLabel}</p>
        <p><small>(${detailedSlots})</small></p>
        <p><a href="${cancelUrl}">Cancel this booking</a></p>
      `;
    } else if (emailType === "rejected") {
      htmlBody += `
        <p>Your booking request was rejected.</p>
        <p><strong>Room:</strong> ${room}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${combinedLabel}</p>
        <p>Please contact the administrator if you require further inquiries or have any questions.</p>
      `;
    } else if (emailType === "cancelled") {
      htmlBody += `
        <p>Your booking has been cancelled.</p>
        <p>[If you already <em>added it to your calendar</em>, please remove the event <strong>manually</strong>.]</p>
        <p><strong>Room:</strong> ${room}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${combinedLabel}</p>
        <p>If you didn't make this cancellation, do contact the administrator for further actions.</p>
      `;
    } else if (emailType === "submitted") {
      htmlBody += `
        <p>Your meeting room booking was successful. It is now <strong>pending approval from the admin</strong>.</p>
        <p><strong>Room:</strong> ${room}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${combinedLabel}</p>
        <p><small>(${detailedSlots})</small></p>
        <p><small>Booking Reference: ${cancelToken}</small></p>
        <p>The admin will review and approve or reject within 5 working days.</p>
        <p>If you didn't make this request, please <a href="${cancelUrl}">cancel the booking</a> and/or contact the admin for further actions.</p>
      `;
    }

    // 6️⃣ Send email
    await resend.emails.send({
      from: "Meeting Rooms <onboarding@resend.dev>",
      to: email,
      subject:
        emailType === "approved"
          ? "Your meeting room booking is approved"
          : emailType === "rejected"
          ? "Your booking request was rejected"
          : emailType === "cancelled"
          ? "Booking cancelled"
          : "Booking submitted successfully",
      html: htmlBody,
      attachments:
        emailType === "approved" && ics
          ? [{ filename: "booking.ics", content: ics }]
          : [],
    });

    // 7️⃣ Mark email as sent
    const flagColumn =
      emailType === "approved"
        ? "approval_email_sent"
        : emailType === "rejected"
        ? "rejection_email_sent"
        : emailType === "cancelled"
        ? "cancellation_email_sent"
        : "submission_email_sent";

    await supabase
      .from("bookings")
      .update({ [flagColumn]: true })
      .eq("cancel_token", cancelToken);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Internal error", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
