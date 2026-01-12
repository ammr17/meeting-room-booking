import { useEffect, useState } from 'react'; 
import { supabase } from '../lib/supabase'; 
import { useAdmin } from '../lib/useAdmin'; 

export default function AdminBookings() { 
  const { isAdmin, loading } = useAdmin(); 
  const [bookings, setBookings] = useState([]); 

  useEffect(() => { 
    if (!isAdmin) return; 
    
    const fetchBookings = async () => { 
      const { data, error } = await supabase 
        .from('bookings') 
        .select(` 
          id, 
          cancel_token, 
          booking_date, 
          status, 
          name, 
          email, 
          department, 
          rooms ( name ), 
          time_slots ( label, start_time, end_time ) 
        `) 
        .eq('status', 'pending') 
        .order('booking_date'); 
        
      if (error) {
        console.error("Error fetching bookings:", error);
        return;
      }

      if (!data || data.length === 0) {
        setBookings([]);
        return;
      }      

      // GROUP rows by cancel_token 
      const grouped = Object.values( 
        data.reduce((acc, row) => { 
          if (!acc[row.cancel_token]) { 
            acc[row.cancel_token] = { 
              cancel_token: row.cancel_token, 
              booking_date: row.booking_date, 
              name: row.name, 
              email: row.email, 
              department: row.department, 
              room: row.rooms.name, 
              slots: [], 
            }; 
          } 
          
          if (row.time_slots) {
            acc[row.cancel_token].slots.push(row.time_slots);
          }

          return acc; 
        }, {}) 
      ); 
      
      setBookings(grouped); 
    }; 
    fetchBookings(); 
  }, [isAdmin]); 
  
  if (loading) return <p>Loading...</p>; 
  if (!isAdmin) return <p>Access denied</p>; 
  
  return (
    <div>
      <h2>Pending Bookings</h2>

      {bookings.length === 0 && <p>No pending bookings</p>}

      {bookings.map((b) => {
        if (!b.slots || b.slots.length === 0) return null;

        // Sort slots by start_time
        const sortedSlots = [...b.slots].sort((a, z) =>
          a.start_time.localeCompare(z.start_time)
        );

        const startTime = sortedSlots[0].start_time.slice(0, 5);
        const endTime =
          sortedSlots[sortedSlots.length - 1].end_time.slice(0, 5);

        return (
          <div
            key={b.cancel_token}
            style={{
              border: "1px solid #ccc",
              padding: "8px",
              marginBottom: "8px",
            }}
          >
            <p><strong>Room:</strong> {b.room}</p>
            <p><strong>Date:</strong> {b.booking_date}</p>

            <p>
              <strong>Time:</strong> {startTime} - {endTime}
              <br />
              <small>
                ({sortedSlots.map((s) => s.label).join(", ")})
              </small>
            </p>

            <p><strong>Name:</strong> {b.name}</p>
            <p><strong>Email:</strong> {b.email}</p>

            <ApproveRejectButtons cancelToken={b.cancel_token} />
          </div>
        );
      })}
    </div>
  );
}

function ApproveRejectButtons({ cancelToken }) {
  const handleUpdate = async (status) => {
    // 1️⃣ Update ALL slots in this booking
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ status })
      .eq('cancel_token', cancelToken);

    if (updateError) {
      alert(updateError.message);
      return;
    }

    // 2️⃣ Fetch booking info (ANY ONE row is enough)
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        name,
        email,
        cancel_token,
        booking_date,
        rooms ( name ),
        time_slots ( label, start_time, end_time )
      `)
      .eq('cancel_token', cancelToken)
      .order('slot_id')
      .limit(1)
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    // 3️⃣ Trigger email ONCE
    const emailType = status === 'approved' ? 'approved' : 'rejected';

    await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          emailType,
          cancelToken,
        }),
      }
    );
  };

  return (
    <>
      <button onClick={() => handleUpdate('approved')}>Approve</button>
      <button onClick={() => handleUpdate('rejected')}>Reject</button>
    </>
  );
}
