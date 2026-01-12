import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function CancelBooking() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    const cancelBooking = async () => {
      try {
        // Cancel ONLY rows that are NOT already cancelled
        const { data: updatedRows, error } = await supabase
          .from("bookings")
          .update({ status: "cancelled" })
          .eq("cancel_token", token)
          .neq("status", "cancelled")
          .select("id");

        if (error) {
          console.error(error);
          setStatus("error");
          return;
        }

        // 2️⃣ If nothing was updated → already cancelled OR invalid token
        if (!updatedRows || updatedRows.length === 0) {
          // Check if token exists at all
          const { data: existing } = await supabase
            .from("bookings")
            .select("id")
            .eq("cancel_token", token)
            .limit(1);

          if (!existing || existing.length === 0) {
            setStatus("invalid");
          } else {
            setStatus("already");
          }
          return;
        }

        // 3️⃣ Trigger cancellation email (edge function handles idempotency)
        try {
          await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
              },
              body: JSON.stringify({
                emailType: "cancelled",
                cancelToken: token,
              }),
            }
          );
        } catch (e) {
          console.error("Cancellation email failed:", e);
          // Do NOT block UI
        }

        // 4️⃣ Success UI
        setStatus("success");
      } catch (err) {
        console.error(err);
        setStatus("error");
      }
    };

    cancelBooking();
  }, [token]);

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      {status === "loading" && <p>Processing your cancellation...</p>}
      {status === "invalid" && <p>Invalid or expired cancellation link. Please try again. If it still persists, contact the administrator.</p>}
      {status === "already" && <p>This booking has already been cancelled.</p>}
      {status === "success" && <p>Your booking has been successfully cancelled.</p>}
      {status === "error" && <p>Something went wrong. Please try again. If it still persists, try again at a later time or contact the administrator.</p>}
    </div>
  );
}
