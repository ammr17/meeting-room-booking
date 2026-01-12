import { Link } from 'react-router-dom';
import { useAdmin } from '../lib/useAdmin';

export default function AdminDashboard() {
  const { isAdmin, loading } = useAdmin();

  if (loading) return <p>Loading...</p>;
  if (!isAdmin) return <p>Access denied</p>;

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <ul>
        <li><Link to="/admin/bookings">Pending Bookings</Link></li>
      </ul>
    </div>
  );
}
