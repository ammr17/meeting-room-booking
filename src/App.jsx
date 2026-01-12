import { Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminBookings from './pages/AdminBookings';
import CancelBooking from './pages/CancelBooking';
import PublicBookingGrid from './pages/PublicBookingGrid';
import BookingConfirmation from "./pages/BookingConfirmation";
import BookingSuccess from './pages/BookingSuccess';
import RoomBookingDetail from './pages/RoomBookingDetail';

function PublicHome() {
  return <h1>Meeting Room Booking (Public)</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicBookingGrid />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/bookings" element={<AdminBookings />} />
      <Route path="/cancel" element={<CancelBooking />} />
      <Route path="/confirm" element={<BookingConfirmation />} />
      <Route path="/success" element={<BookingSuccess />} />
      <Route path="/room-booking" element={<RoomBookingDetail />} />
    </Routes>
  );
}
