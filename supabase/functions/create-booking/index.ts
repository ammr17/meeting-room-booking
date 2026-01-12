import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Handle CORS preflight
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

  const { room_id, date, slot_ids, name, email, department } = body;

  if (!room_id || !date || !slot_ids || !slot_ids.length || !name || !email || !department) {
    return new Response(
      JSON.stringify({ error: "Missing required fields" }),
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    // 1️⃣ Generate cancel token for this booking
    const cancelToken = crypto.randomUUID();

    // 2️⃣ Insert a booking row per slot
    const inserts = slot_ids.map((slot_id) => ({
      room_id,
      booking_date: date,
      slot_id,
      name,
      email,
      department,
      cancel_token: cancelToken,
      status: "pending",
    }));

    const { error } = await supabase.from("bookings").insert(inserts);

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: corsHeaders }
      );
    }

    // 3️⃣ Success response
    return new Response(
      JSON.stringify({ success: true, cancelToken }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Internal server error", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
