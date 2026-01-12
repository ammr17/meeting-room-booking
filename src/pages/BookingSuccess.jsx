import { useLocation, useNavigate } from "react-router-dom";

export default function BookingSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.room || !state.date || !state.slots) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>No booking data found. Please make a booking first.</p>
        <button onClick={() => navigate("/")}>Go back</button>
      </div>
    );
  }

  const { room, date, slots, name, email, department, cancelToken } = state;

  const startTime = slots
    .map((s) => s.label)
    .sort((a, b) => a.split(" - ")[0].localeCompare(b.split(" - ")[0]))[0]
    .split(" - ")[0];
  const endTime = slots
    .map((s) => s.label)
    .sort((a, b) => a.split(" - ")[0].localeCompare(b.split(" - ")[0]))[
      slots.length - 1
    ]
    .split(" - ")[1];

  const combinedLabel = `${startTime} - ${endTime}`;
  const detailedSlots = slots.map((s) => s.label).join(", ");

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h2>Booking Submitted Successfully</h2>

      <div style={{ margin: "1rem 0" }}>
        <strong>Room:</strong> {room.name} ({room.capacity} pax)
        {room.image_url && (
          <div style={{ marginTop: "6px" }}>
            <img
              src={room.image_url}
              alt={room.name}
              style={{ width: "100%", maxWidth: "300px", borderRadius: "4px" }}
            />
          </div>
        )}
      </div>

      <p>
        <strong>Date:</strong> {date}
      </p>
      <p>
        <strong>Time:</strong> {combinedLabel}
        <br />
        <small>({detailedSlots})</small>
      </p>

      <p>
        <strong>Name:</strong> {name}
      </p>
      <p>
        <strong>Email:</strong> {email}
      </p>
      <p>
        <strong>Department:</strong> {department}
      </p>

      <div style={{ marginTop: "1rem", fontWeight: "bold" }}>
        <p>Your booking is now pending approval from the admin.</p>
        <p>
          Admin will review and approve/reject your booking within 5 working days.
        </p>
      </div>

      <button onClick={() => navigate("/")} style={{ marginTop: "1rem" }}>
        Back to Main Page
      </button>
    </div>
  );
}
