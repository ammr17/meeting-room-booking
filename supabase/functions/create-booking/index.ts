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

  const {
    room_id, date, slot_ids,
    name, email, department,
    staff_number, purpose, 
  } = body;

  if (!room_id || !date || !slot_ids || !slot_ids.length || !name || !email) {
    return new Response(
      JSON.stringify({ error: "Missing required fields" }),
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    // Check if this room needs approval
    const { data: roomData, error: roomError } = await supabase
      .from("rooms")
      .select("needs_approval")
      .eq("id", room_id)
      .single();

    if (roomError || !roomData) {
      return new Response(
        JSON.stringify({ error: "Room not found" }),
        { status: 404, headers: corsHeaders }
      );
    }

    const needsApproval = roomData.needs_approval;
    const initialStatus = needsApproval ? "pending" : "approved";

    // Generate cancel token for this booking
    const cancelToken = crypto.randomUUID();

    // Insert a booking row per slot
    const inserts = slot_ids.map((slot_id: string) => ({
      room_id,
      booking_date: date,
      slot_id,
      name,
      email,
      department,
      staff_number: staff_number || null,
      purpose: purpose || null,
      cancel_token: cancelToken,
      status: initialStatus,
    }));

    const { error } = await supabase.from("bookings").insert(inserts);

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({ success: true, cancelToken, needsApproval, status: initialStatus }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Internal server error", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
