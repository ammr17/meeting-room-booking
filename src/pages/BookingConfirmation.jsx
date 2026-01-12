import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get data passed via state from booking grid page
  const { room, date, selectedSlots } = location.state || {};

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  if (!room || !date || !selectedSlots || selectedSlots.length === 0) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>No booking data found. Please select time slots first.</p>
        <button onClick={() => navigate("/")}>Back to Booking</button>
      </div>
    );
  }

  // Sort selected slots by start_time
  const sortedSlots = [...selectedSlots].sort((a, b) =>
    a.start_time.localeCompare(b.start_time)
  );

  const combinedLabel = `${sortedSlots[0].start_time.slice(0, 5)} - ${
    sortedSlots[sortedSlots.length - 1].end_time.slice(0, 5)
  }`;

  const detailedSlots = sortedSlots.map((s) => s.label).join(", ");

  const handleBook = async () => {
    if (!name || !email || !department) {
        alert("Please fill in all your details.");
        return;
    }

    if (!agreed) {
      alert("You must agree to the Terms & Conditions to proceed.");
      return;
    }

    setLoading(true);

    try {
        const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-booking`,
        {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
            room_id: room.id,
            date,
            slot_ids: sortedSlots.map((s) => s.id),
            name,
            email,
            department,
            }),
        }
        );

        const data = await response.json();

        if (response.ok) {
            const cancelToken = data.cancelToken;

            // Trigger pending email from frontend
            try {
                await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({
                    emailType: "submitted",
                    cancelToken,
                }),
                });
            } catch (err) {
                console.error("Failed to send submitted booking email:", err);
            }
            
            // Navigate to the Success page and pass booking summary
            navigate("/success", {
                state: {
                room,
                date,
                slots: sortedSlots,
                combinedLabel,
                detailedSlots,
                name,
                email,
                department,
                cancelToken: data.cancelToken, 
                },
            });
            } else {
            alert("Booking failed: " + (data.error || "Unknown error"));
        }
    } catch (err) {
        console.error(err);
        alert("Booking failed. Check console for details.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Booking Details</h2>

      <div style={{ marginBottom: "1rem" }}>
        <p>
          <strong>Room:</strong> {room.name} ({room.capacity} pax)
        </p>
        <p>
          <strong>Date:</strong> {date}
        </p>
        <p>
          <strong>Time:</strong> {combinedLabel}
        </p>
        <p>
          <small>({detailedSlots})</small>
        </p>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>
          Name: <br />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>
          Email: <br />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>
          Department: <br />
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            style={{ width: "100%", padding: "6px" }}
          />
        </label>
      </div>

      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "6px",
          padding: "1rem",
          marginBottom: "1.5rem",
          background: "#f9f9f9",
          fontSize: "14px",
        }}
      >
        <strong>Terms & Conditions</strong>
        <ol style={{ marginTop: "0.5rem", paddingLeft: "1.2rem" }}>
          <li>
            Users should use the facilities & equipment with care. No facilities or
            equipment are to be removed from the designated rooms.
          </li>
          <li>Users are subjected to the UUM Rules & Regulations.</li>
          <li>
            Users must make sure the rooms are clean and not to leave any rubbish in
            the rooms.
          </li>
        </ol>

        <div style={{ marginTop: "1rem" }}>
          <label style={{ display: "flex", gap: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>
              By clicking <strong>Confirm</strong>, I agree that:
              <br />
              1. I have read and accepted the Terms & Conditions above.
              <br />
              2. I am a UUM staff or student.
            </span>
          </label>
        </div>
      </div>

      <button onClick={() => navigate("/")} 
          style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        Back
      </button>
      
      <button
        onClick={handleBook}
        disabled={loading || !agreed}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: agreed ? "pointer" : "not-allowed",
          opacity: agreed ? 1 : 0.6,
        }}
      >
        {loading ? "Submitting..." : "Confirm"}
      </button>
    </div>
  );
}
