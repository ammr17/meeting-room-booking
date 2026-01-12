import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function PublicBookingGrid() {
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [rooms, setRooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [filterPax, setFilterPax] = useState("");
  const [filterFacility, setFilterFacility] = useState("");
  const [allFacilities, setAllFacilities] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);

    const [{ data: roomsData }, { data: slotsData }, { data: bookingsData }] =
      await Promise.all([
        supabase
          .from("rooms")
          .select("*")
          .order("name"),

        supabase
          .from("time_slots")
          .select("*")
          .order("start_time"),

        supabase
          .from("bookings")
          .select(`
            room_id, 
            status,
            slot_id
            `)
          .eq("booking_date", date)
          .in("status", ["pending", "approved"]),
      ]);
    
    // Extract unique facilities from rooms
    const facilitiesSet = new Set();
    (roomsData || []).forEach((room) => {
    if (room.facilities) {
        room.facilities.forEach((f) => facilitiesSet.add(f));
    }
    });
    setAllFacilities([...facilitiesSet]);
    setRooms(roomsData || []);
    setTimeSlots(slotsData || []);
    setBookings(bookingsData || []);
    setLoading(false);
  };

  const isBlocked = (roomId, slotId) => {
    return bookings.some(
      (b) =>
        b.room_id === roomId &&
        b.slot_id === slotId
    );
  };

  const isSequential = (slots) => {
    if (slots.length <= 1) return true;

    const sorted = [...slots].sort((a, b) =>
        a.start_time.localeCompare(b.start_time)
    );

    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i - 1].end_time !== sorted[i].start_time) {
        return false;
        }
    }
    return true;
  };

  const handleSlotClick = (roomId, slot) => {
    setError("");

    if (selectedRoomId && selectedRoomId !== roomId) return;

    const exists = selectedSlots.find((s) => s.id === slot.id);

    let updated;

    if (exists) {
        updated = selectedSlots.filter((s) => s.id !== slot.id);
    } else {
        updated = [...selectedSlots, slot];
    }

    if (!isSequential(updated)) {
        setError("Please select sequential time slots.");
        return;
    }

    setSelectedRoomId(updated.length ? roomId : null);
    setSelectedSlots(updated);
  };

  const handleBook = () => {
    const room = rooms.find((r) => r.id === selectedRoomId);

    navigate("/confirm", {
        state: {
        room,
        date,
        selectedSlots,
        },
    });
  };

  return (
    <div style={{ padding: "1rem" }}>
        <h2>Book a Meeting Room</h2>

        {/* Date Selector */}
        <label>
        Date:&nbsp;
        <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
        />
        </label>

        {loading ? (
        <p>Loading availability...</p>
        ) : (
        <div style={{ overflowX: "auto", marginTop: "1rem" }}>
        {/* Filters */}
        <div style={{ margin: "1rem 0", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <label>
            Min Pax:&nbsp;
            <input
            type="number"
            min="1"
            value={filterPax}
            onChange={(e) => setFilterPax(e.target.value)}
            style={{ padding: "4px 6px" }}
            />
        </label>

        </div>
        {/* Facility filter checkboxes */}
        {allFacilities.length > 0 && (
        <div style={{ margin: "1rem 0", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <p>Filter by Facilities:</p>
            {allFacilities.map((f) => (
            <label key={f} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <input
                type="checkbox"
                value={f}
                checked={selectedFacilities.includes(f)}
                onChange={(e) => {
                    if (e.target.checked) {
                    setSelectedFacilities([...selectedFacilities, f]);
                    } else {
                    setSelectedFacilities(selectedFacilities.filter((sf) => sf !== f));
                    }
                }}
                />
                {f.toUpperCase()}
            </label>
            ))}
        </div>
        )}

            <table border="1" cellPadding="8">
            <thead>
                <tr>
                <th>Room</th>
                {timeSlots.map((slot) => (
                    <th key={slot.id}>{slot.label}</th>
                ))}
                </tr>
            </thead>

            <tbody>
                {rooms
                    .filter((room) => {
                        const paxOk = filterPax ? room.capacity >= parseInt(filterPax) : true;
                        const facilityOk =
                        selectedFacilities.length === 0 || // no filter selected
                        selectedFacilities.every((sf) =>
                            room.facilities?.includes(sf)
                        );
                        return paxOk && facilityOk;
                    })
                    .map((room) => (
                        <tr key={room.id}>
                    {/* Room info column */}
                    <td
                    style={{
                        minWidth: "200px",
                        cursor: "pointer",
                        backgroundColor: "#f0f9ff", // subtle highlight on hover
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#dbeafe"} 
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#f0f9ff"} 
                    onClick={() => navigate("/room-booking", { state: { roomId: room.id } })}
                    >
                    <strong>{room.name}</strong>
                    <br />
                    <small>{room.capacity} pax</small>
                    <br />
                    <small>
                      {room.facilities
                        ? room.facilities.map(f => f.toUpperCase()).join(", ")
                        : "-"}
                    </small>
                    </td>

                    {/* Time slots */}
                    {timeSlots.map((slot) => {
                    const blocked =
                        !room.is_active || isBlocked(room.id, slot.id);

                    const isSelected =
                        selectedRoomId === room.id &&
                        selectedSlots.some((s) => s.id === slot.id);

                    const isOtherRoomDisabled =
                        selectedRoomId && selectedRoomId !== room.id;

                    // ✅ 1️⃣ Check if date is past
                    const isPastDate = new Date(date) < new Date(new Date().toISOString().split("T")[0]);

                    let backgroundColor = "#86efac"; // green

                    if (blocked) backgroundColor = "#f87171"; // red
                    else if (isSelected) backgroundColor = "#fde047"; // yellow
                    else if (isOtherRoomDisabled) backgroundColor = "#e5e7eb"; // grey

                    return (
                        <td
                        key={slot.id}
                        onClick={() => {
                            if (!blocked && !isOtherRoomDisabled && !isPastDate) {
                            handleSlotClick(room.id, slot);
                            }
                        }}
                        style={{
                            backgroundColor,
                            textAlign: "center",
                            cursor:
                            blocked || isOtherRoomDisabled || isPastDate
                                ? "not-allowed"
                                : "pointer",
                            opacity: isOtherRoomDisabled || isPastDate ? 0.6 : 1,
                            userSelect: "none",
                        }}
                        >
                        {blocked ? "" : isSelected ? "✓" : ""}
                        </td>
                    );
                    })}
                </tr>
                ))}
            </tbody>
            </table>

            {/* Legend */}
            <div style={{ textAlign: "center", marginTop: "0.5rem", marginBottom: "1rem" }}>
            <span style={{ backgroundColor: "#86efac", padding: "4px 8px", marginRight: "8px" }}>Available</span>
            <span style={{ backgroundColor: "#fde047", padding: "4px 8px", marginRight: "8px" }}>Selected</span>
            <span style={{ backgroundColor: "#f87171", padding: "4px 8px" }}>Unavailable</span>
            </div>

            {/* Error message */}
            {error && (
            <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>
            )}

            {/* Book button */}
            <div style={{ marginTop: "1rem", textAlign: "right" }}>
            <button
                disabled={!selectedRoomId || selectedSlots.length === 0}
                onClick={handleBook}
                style={{
                padding: "10px 16px",
                fontSize: "16px",
                cursor:
                    !selectedRoomId || selectedSlots.length === 0
                    ? "not-allowed"
                    : "pointer",
                backgroundColor:
                    !selectedRoomId || selectedSlots.length === 0
                    ? "#d1d5db"
                    : "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "4px",
                }}
            >
                BOOK
            </button>
            </div>
        </div>
        )}
    </div>
    );

}
