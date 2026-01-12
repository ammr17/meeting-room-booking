// src/pages/RoomBookingDetail.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, useLocation } from "react-router-dom";

export default function RoomBookingDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roomId } = location.state || {}; // passed from main grid

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [room, setRoom] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [error, setError] = useState("");
  const todayStr = new Date().toISOString().split("T")[0];
  const isPastDate = date < todayStr;

  useEffect(() => {
    if (!roomId) {
      navigate("/"); // fallback if no roomId
      return;
    }
    fetchData();
  }, [date, roomId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [{ data: roomData }, { data: slotsData }, { data: bookingsData }] =
        await Promise.all([
          supabase
            .from("rooms")
            .select("*")
            .eq("id", roomId)
            .single(),

          supabase
            .from("time_slots")
            .select("*")
            .order("start_time"),

          supabase
            .from("bookings")
            .select("slot_id,status")
            .eq("booking_date", date)
            .eq("room_id", roomId)
            .in("status", ["pending", "approved"]),
        ]);

      setRoom(roomData);
      setTimeSlots(slotsData || []);
      setBookings(bookingsData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isBlocked = (slotId) =>
    bookings.some((b) => b.slot_id === slotId);

  const isSequential = (slots) => {
    if (slots.length <= 1) return true;
    const sorted = [...slots].sort((a, b) =>
      a.start_time.localeCompare(b.start_time)
    );
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i - 1].end_time !== sorted[i].start_time) return false;
    }
    return true;
  };

  const handleSlotClick = (slot) => {
    setError("");
    const exists = selectedSlots.find((s) => s.id === slot.id);
    let updated = exists
      ? selectedSlots.filter((s) => s.id !== slot.id)
      : [...selectedSlots, slot];

    if (!isSequential(updated)) {
      setError("Please select sequential time slots.");
      return;
    }

    setSelectedSlots(updated);
  };

  const handleBook = () => {
    navigate("/confirm", {
      state: {
        room,
        date,
        selectedSlots,
      },
    });
  };

  if (loading || !room) return <p>Loading room details...</p>;

  return (
    <div style={{ padding: "1rem" }}>
      <h2>Book {room.name}</h2>

      <div style={{ marginBottom: "1rem" }}>
        {room.image_url && (
          <img
            src={room.image_url}
            alt={room.name}
            style={{ width: "100%", maxWidth: "300px", borderRadius: "4px" }}
          />
        )}
        <p><strong>Location:</strong> {room.location || "-"}</p>
        <p><strong>Capacity:</strong> {room.capacity} pax</p>
        <p>
          <strong>Facilities:</strong>{" "}
          {room.facilities?.map(f => f.toUpperCase()).join(", ") || "-"}
        </p>
      </div>

      {/* Date Selector */}
      <label>
        Date:&nbsp;
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>

      {/* Time slot grid */}
      <div style={{ overflowX: "auto", marginTop: "1rem" }}>
        <table border="1" cellPadding="8">
          <thead>
            <tr>
              <th></th>
              {timeSlots.map((slot) => (
                <th key={slot.id}>{slot.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr style={{ height: "60px" }}> {/* taller row for easier click */}
            <td style={{ minWidth: "200px", verticalAlign: "middle", fontWeight: "bold" }}>
                {room.name}
            </td>
                {timeSlots.map((slot) => {
                const blocked = !room.is_active || isBlocked(slot.id);
                const isSelected = selectedSlots.some((s) => s.id === slot.id);

                let backgroundColor = "#86efac"; // green
                if (blocked) backgroundColor = "#f87171"; // red
                else if (isSelected) backgroundColor = "#fde047"; // yellow

                return (
                  <td
                    key={slot.id}
                    onClick={() => !blocked && !isPastDate && handleSlotClick(slot)}
                    style={{
                      backgroundColor,
                      textAlign: "center",
                      cursor: blocked || isPastDate ? "not-allowed" : "pointer",
                      userSelect: "none",
                      opacity: isPastDate ? 0.6 : 1,
                    }}
                  >
                    {blocked ? "" : isSelected ? "✓" : ""}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>

        {/* Legend */}
        <div style={{ textAlign: "center", marginTop: "0.5rem", marginBottom: "1rem" }}>
            <span style={{ backgroundColor: "#86efac", padding: "4px 8px", marginRight: "8px" }}>Available</span>
            <span style={{ backgroundColor: "#fde047", padding: "4px 8px", marginRight: "8px" }}>Selected</span>
            <span style={{ backgroundColor: "#f87171", padding: "4px 8px" }}>Unavailable</span>
        </div>
        
        {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}

        {/* Book button */}
        <div style={{ marginTop: "1rem", textAlign: "right" }}>
          <button
            onClick={() => navigate("/")}
            style={{
                padding: "10px 16px",
                fontSize: "16px",
                marginBottom: "1rem",
                borderRadius: "4px",
                border: "none",
                backgroundColor: "#2563eb",
                color: "white",
                cursor: "pointer",
            }}
            >
            Back
          </button>

          <button
            disabled={selectedSlots.length === 0}
            onClick={handleBook}
            style={{
              padding: "10px 16px",
              fontSize: "16px",
              cursor: selectedSlots.length === 0 ? "not-allowed" : "pointer",
              backgroundColor: selectedSlots.length === 0 ? "#d1d5db" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "4px",
            }}
          >
            BOOK
          </button>
        </div>
      </div>
    </div>
  );
}
