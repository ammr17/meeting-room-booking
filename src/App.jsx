import { Routes, Route } from "react-router-dom";

import PublicBookingGrid from "./pages/PublicBookingGrid";
import CancelBooking from "./pages/CancelBooking";
import BookingConfirmation from "./pages/BookingConfirmation";
import BookingSuccess from "./pages/BookingSuccess";
import RoomBookingDetail from "./pages/RoomBookingDetail";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminRooms from "./pages/admin/AdminRooms";
import AdminCalendar from "./pages/admin/AdminCalendar";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PublicBookingGrid />} />
      <Route path="/cancel" element={<CancelBooking />} />
      <Route path="/confirm" element={<BookingConfirmation />} />
      <Route path="/success" element={<BookingSuccess />} />
      <Route path="/room-booking" element={<RoomBookingDetail />} />

      {/* Admin */}
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="rooms" element={<AdminRooms />} />
        <Route path="calendar" element={<AdminCalendar />} />
      </Route>
    </Routes>
  );
}
