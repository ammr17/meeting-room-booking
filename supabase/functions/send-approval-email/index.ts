import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // ✅ Handle CORS preflight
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

  const { email, name, room, date, timeLabel, cancelToken } = body;

  if (!email || !timeLabel || !date) {
    return new Response(
      JSON.stringify({ error: "Missing required fields" }),
      { status: 400, headers: corsHeaders }
    );
  }

  // Parse "08:00 - 09:00"
  const [start, end] = timeLabel.split(" - ");

  const formatTime = (t: string) => t.replace(":", "") + "00";
  const dateStr = date.replace(/-/g, "");

  const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Meeting Room Booking
DTSTART:${dateStr}T${formatTime(start)}
DTEND:${dateStr}T${formatTime(end)}
LOCATION:${room}
DESCRIPTION:Meeting room booking approved
END:VEVENT
END:VCALENDAR`;

  const cancelUrl = `https://yourdomain.com/cancel?token=${cancelToken}`;

  const { error } = await resend.emails.send({
    from: "Meeting Rooms <onboarding@resend.dev>",
    to: email,
    subject: "Your meeting room booking is approved",
    html: `
      <p>Hello ${name},</p>
      <p>Your booking has been approved.</p>
      <p><strong>Room:</strong> ${room}</p>
      <p><strong>Date:</strong> ${date}</p>
      <p><strong>Time:</strong> ${timeLabel}</p>
      <p>
        <a href="${cancelUrl}">Cancel this booking</a>
      </p>
    `,
    attachments: [
      {
        filename: "booking.ics",
        content: ics,
      },
    ],
  });

  if (error) {
    return new Response(JSON.stringify(error), {
      status: 500,
      headers: corsHeaders,
    });
  }

  return new Response(
    JSON.stringify({ success: true }),
    { status: 200, headers: corsHeaders }
  );
});
