import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  BarChart3,
  Filter,
  TrendingUp,
  AlertCircle,
  Building,
  CalendarDays,
  RefreshCw,
  Users
} from "lucide-react";

// ===== STYLED COMPONENTS =====
const DashboardContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const HeaderTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  background: linear-gradient(to right, #000000, #2e333a); // for dark mode #f1f5f9, #94a3b8
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Subtitle = styled.p`
  color: var(--admin-text-secondary);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--admin-card);
  border: 1px solid var(--admin-border);
  border-radius: 8px;
  color: var(--admin-text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(46, 125, 50, 0.1);
    color: var(--admin-primary);
    border-color: var(--admin-primary);
  }
`;

const DateInfo = styled.div`
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--admin-border);
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--admin-border);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    border-color: ${props => props.color}40;
  }
`;

const StatHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: ${props => props.color}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.color};
`;

const StatTrend = styled.div`
  font-size: 0.75rem;
  color: ${props => props.positive ? '#22c55e' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: var(--admin-text);
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
`;

const StatDescription = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
  margin-top: 0.5rem;
`;

const ChartsSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
  
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--admin-border);
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ChartTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--admin-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--admin-border);
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    border-color: var(--admin-primary);
    background: rgba(46, 125, 50, 0.05);
  }
`;

const ActionIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: var(--admin-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-bottom: 1rem;
`;

const ActionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--admin-text);
  margin-bottom: 0.5rem;
`;

const ActionDescription = styled.p`
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
  margin-bottom: 1rem;
  line-height: 1.5;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(46, 125, 50, 0.1);
  border: 1px solid var(--admin-primary);
  border-radius: 6px;
  color: var(--admin-primary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--admin-primary);
    color: white;
  }
`;

const RecentActivity = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--admin-border);
`;

const ActivityHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: rgba(230, 230, 230, 0.5); // for dark mode rgba(15, 23, 42, 0.5)
  border-radius: 8px;
  border-left: 4px solid ${props => {
    switch(props.type) {
      case 'approved': return '#22c55e';
      case 'pending': return '#f59e0b';
      case 'cancelled': return '#ef4444';
      default: return '#94a3b8';
    }
  }};
`;

const ActivityIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: ${props => {
    switch(props.type) {
      case 'approved': return 'rgba(34, 197, 94, 0.1)';
      case 'pending': return 'rgba(245, 158, 11, 0.1)';
      case 'cancelled': return 'rgba(239, 68, 68, 0.1)';
      default: return 'rgba(148, 163, 184, 0.1)';
    }
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
    switch(props.type) {
      case 'approved': return '#22c55e';
      case 'pending': return '#f59e0b';
      case 'cancelled': return '#ef4444';
      default: return '#94a3b8';
    }
  }};
`;

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityTitle = styled.div`
  font-weight: 500;
  color: var(--admin-text);
  margin-bottom: 0.25rem;
`;

const ActivityTime = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid rgba(46, 125, 50, 0.1);
  border-top-color: var(--admin-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

// ===== UTILITY FUNCTIONS =====
const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const getTimeAgo = (timestamp) => {
  // Convert UTC timestamp to Malaysia time (UTC+8)
  const utcDate = new Date(timestamp);
  const malaysiaTime = new Date(utcDate.getTime() + (8 * 60 * 60 * 1000)); // Add 8 hours
  const now = new Date();
  
  // Get current time in Malaysia timezone
  const malaysiaNow = new Date(now.getTime());
  
  const diff = Math.floor((malaysiaNow - malaysiaTime) / 1000);
  
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const getWeekRange = () => {
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - today.getDay())); // Saturday
  
  return {
    start: startOfWeek.toISOString().split('T')[0],
    end: endOfWeek.toISOString().split('T')[0],
    currentWeek: `Week ${Math.ceil(today.getDate() / 7)}`
  };
};

// ===== SIMPLE BAR CHART COMPONENT =====
const SimpleBarChart = ({ data, labels, colors }) => {
  const maxValue = Math.max(...data, 1);
  
  return (
    <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '1rem 0' }}>
      {data.map((value, index) => (
        <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              width: '80%',
              height: `${(value / maxValue) * 150}px`,
              background: colors[index],
              borderRadius: '4px 4px 0 0',
              transition: 'height 0.3s ease',
              opacity: 0.8,
            }}
          />
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--admin-text-secondary)', textAlign: 'center' }}>
            {labels[index]}
          </div>
          <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--admin-text)', marginTop: '0.25rem' }}>
            {value}
          </div>
        </div>
      ))}
    </div>
  );
};

// ===== SIMPLE PIE CHART COMPONENT =====
const SimplePieChart = ({ data, labels, colors }) => {
  const total = data.reduce((sum, value) => sum + value, 0);
  let accumulatedAngle = 0;
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', padding: '1rem' }}>
      <div style={{ position: 'relative', width: '160px', height: '160px' }}>
        {data.map((value, index) => {
          if (value === 0) return null;
          const percentage = (value / total) * 100;
          const angle = (percentage / 100) * 360;
          
          const slice = (
            <div
              key={index}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                background: `conic-gradient(${colors[index]} 0deg ${angle}deg, transparent ${angle}deg 360deg)`,
                transform: `rotate(${accumulatedAngle}deg)`,
              }}
            />
          );
          
          accumulatedAngle += angle;
          return slice;
        })}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'var(--admin-card)',
        }} />
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {data.map((value, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: colors[index] }} />
            <div style={{ fontSize: '0.875rem', color: 'var(--admin-text)' }}>
              {labels[index]}
            </div>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--admin-text)', marginLeft: '0.5rem' }}>
              {value} ({Math.round((value / total) * 100)}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ===== MAIN COMPONENT =====
export default function AdminDashboard() {
  const [stats, setStats] = useState({
    todayApproved: 0,
    weekPending: 0,
    weekApproved: 0,
    weekCancelled: 0,
    totalRooms: 0,
    activeRooms: 0,
    weekTrend: 0,
  });
  
  const [weekData, setWeekData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);

    const today = new Date().toISOString().split("T")[0];
    const weekRange = getWeekRange();

    try {
      // Fetch today's approved bookings
      const { data: todayApprovedData } = await supabase
        .from("bookings")
        .select("*")
        .eq("booking_date", today)
        .eq("status", "approved");

      // Fetch this week's bookings
      const { data: weekBookingsData } = await supabase
        .from("bookings")
        .select("*")
        .gte("booking_date", weekRange.start)
        .lte("booking_date", weekRange.end);

      // Fetch rooms data
      const { data: roomsData } = await supabase
        .from("rooms")
        .select("id, is_active");

      // Fetch recent activity (last 10 bookings)
      const { data: recentBookings } = await supabase
        .from("bookings")
        .select("*, rooms(name)")
        .order('created_at', { ascending: false })
        .limit(10);

      // Fetch last week's data for trend calculation
      const lastWeekStart = new Date(weekRange.start);
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);
      const lastWeekEnd = new Date(weekRange.end);
      lastWeekEnd.setDate(lastWeekEnd.getDate() - 7);
      
      const { data: lastWeekData } = await supabase
        .from("bookings")
        .select("id")
        .gte('booking_date', lastWeekStart.toISOString().split('T')[0])
        .lte('booking_date', lastWeekEnd.toISOString().split('T')[0]);

      if (todayApprovedData && weekBookingsData && roomsData && recentBookings) {
        // Calculate week stats
        const weekPending = weekBookingsData.filter(b => b.status === "pending").length;
        const weekApproved = weekBookingsData.filter(b => b.status === "approved").length;
        const weekCancelled = weekBookingsData.filter(b => b.status === "cancelled").length;
        const activeRooms = roomsData.filter(r => r.is_active).length;
        
        // Week trend calculation
        const lastWeekCount = lastWeekData?.length || 0;
        const weekTrend = weekBookingsData.length > 0 
          ? Math.round(((weekBookingsData.length - lastWeekCount) / (lastWeekCount || 1)) * 100) 
          : 0;

        setStats({
          todayApproved: todayApprovedData.length,
          weekPending: weekPending,
          weekApproved: weekApproved,
          weekCancelled: weekCancelled,
          totalRooms: roomsData.length,
          activeRooms: activeRooms,
          weekTrend: weekTrend,
        });

        // Prepare week distribution data for chart
        setWeekData([
          { day: 'Mon', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Tue', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Wed', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Thu', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Fri', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Sat', approved: 0, pending: 0, cancelled: 0 },
          { day: 'Sun', approved: 0, pending: 0, cancelled: 0 },
        ]);

        // Format recent activity
        const formattedActivity = recentBookings.map(booking => ({
          id: booking.id,
          title: `${booking.name} booked ${booking.rooms?.name || 'Unknown Room'}`,
          type: booking.status,
          time: getTimeAgo(booking.created_at),
          room: booking.rooms?.name,
        }));
        setRecentActivity(formattedActivity);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }

    setLoading(false);
  };

  const actionCards = [
    {
      icon: <Filter size={24} />,
      title: "Manage Bookings",
      description: "Approve, reject, or manage pending and upcoming room bookings",
      action: () => navigate("/admin/bookings"),
      buttonText: "View Bookings"
    },
    {
      icon: <Building size={24} />,
      title: "Manage Rooms",
      description: "Add new rooms, update facilities, or deactivate rooms for maintenance",
      action: () => navigate("/admin/rooms"),
      buttonText: "Manage Rooms"
    },
    {
      icon: <CalendarDays size={24} />,
      title: "Calendar Overview",
      description: "View all bookings in calendar format for better scheduling insights",
      action: () => navigate("/admin/calendar"),
      buttonText: "View Calendar"
    }
  ];

  const getWeekStatusData = () => {
    // Calculate totals for the week
    return [stats.weekApproved, stats.weekPending, stats.weekCancelled];
  };

  if (loading) {
    return (
      <DashboardContainer>
        <LoadingContainer>
          <LoadingSpinner />
          <div style={{ color: 'var(--admin-text-secondary)' }}>
            Loading dashboard data...
          </div>
        </LoadingContainer>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <Header>
        <HeaderTop>
          <div>
            <Title>
              <BarChart3 size={24} />
              Admin Dashboard
            </Title>
          </div>
          <RefreshButton onClick={fetchDashboardData}>
            <RefreshCw size={14} />
            Refresh Data
          </RefreshButton>
        </HeaderTop>
        <DateInfo>
          Today is {formatDate(new Date().toISOString().split('T')[0])} • {getWeekRange().currentWeek}
        </DateInfo>
      </Header>

      {/* Stats Grid */}
      <StatsGrid>
        {/* Today's Approved Bookings */}
        <StatCard color="#2e7d32">
          <StatHeader>
            <StatIcon color="#2e7d32">
              <CheckCircle size={24} />
            </StatIcon>
            <StatTrend positive={stats.todayApproved > 0}>
              <TrendingUp size={12} />
              Today
            </StatTrend>
          </StatHeader>
          <StatValue>{stats.todayApproved}</StatValue>
          <StatLabel>Approved Today</StatLabel>
          <StatDescription>
            Bookings approved for today's schedule
          </StatDescription>
        </StatCard>

        {/* This Week Pending */}
        <StatCard color="#f59e0b">
          <StatHeader>
            <StatIcon color="#f59e0b">
              <Clock size={24} />
            </StatIcon>
            <StatTrend positive={stats.weekTrend >= 0}>
              <TrendingUp size={12} />
              {stats.weekTrend >= 0 ? '+' : ''}{stats.weekTrend}% vs last week
            </StatTrend>
          </StatHeader>
          <StatValue>{stats.weekPending}</StatValue>
          <StatLabel>Pending This Week</StatLabel>
          <StatDescription>
            Awaiting review for this week
          </StatDescription>
        </StatCard>

        {/* This Week Approved */}
        <StatCard color="#22c55e">
          <StatHeader>
            <StatIcon color="#22c55e">
              <Calendar size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.weekApproved}</StatValue>
          <StatLabel>Approved This Week</StatLabel>
          <StatDescription>
            Total approved bookings this week
          </StatDescription>
        </StatCard>

        {/* This Week Cancelled */}
        <StatCard color="#ef4444">
          <StatHeader>
            <StatIcon color="#ef4444">
              <XCircle size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.weekCancelled}</StatValue>
          <StatLabel>Cancelled This Week</StatLabel>
          <StatDescription>
            Bookings cancelled this week
          </StatDescription>
        </StatCard>
      </StatsGrid>

      {/* Charts Section */}
      <ChartsSection>
        <ChartCard>
          <ChartHeader>
            <ChartTitle>
              <BarChart3 size={18} />
              Weekly Booking Distribution
            </ChartTitle>
          </ChartHeader>
          <SimplePieChart
            data={getWeekStatusData()}
            labels={['Approved', 'Pending', 'Cancelled']}
            colors={['#22c55e', '#f59e0b', '#ef4444']}
          />
          <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--admin-text-secondary)', marginTop: '1rem' }}>
            Total: {stats.weekApproved + stats.weekPending + stats.weekCancelled} bookings this week
          </div>
        </ChartCard>

        <ChartCard>
          <ChartHeader>
            <ChartTitle>
              <Users size={18} />
              Room Utilization
            </ChartTitle>
          </ChartHeader>
          <SimpleBarChart
            data={[stats.activeRooms, stats.totalRooms - stats.activeRooms]}
            labels={['Active Rooms', 'Inactive Rooms']}
            colors={['#2e7d32', '#ef4444']}
          />
          <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--admin-text-secondary)', marginTop: '1rem' }}>
            {stats.activeRooms} of {stats.totalRooms} rooms available
          </div>
        </ChartCard>
      </ChartsSection>

      {/* Quick Actions */}
      <ChartTitle style={{ marginBottom: '1rem' }}>
        <AlertCircle size={18} />
        Quick Actions
      </ChartTitle>
      <ActionsGrid>
        {actionCards.map((card, index) => (
          <ActionCard key={index} onClick={card.action}>
            <ActionIcon>
              {card.icon}
            </ActionIcon>
            <ActionTitle>{card.title}</ActionTitle>
            <ActionDescription>{card.description}</ActionDescription>
            <ActionButton onClick={(e) => {
              e.stopPropagation();
              card.action();
            }}>
              {card.buttonText}
            </ActionButton>
          </ActionCard>
        ))}
      </ActionsGrid>

      {/* Recent Activity */}
      <RecentActivity>
        <ActivityHeader>
          <ChartTitle>
            <Clock size={18} />
            Recent Activity
          </ChartTitle>
          <ActionButton onClick={() => navigate("/admin/bookings")}>
            View All
          </ActionButton>
        </ActivityHeader>
        
        {recentActivity.length > 0 ? (
          <ActivityList>
            {recentActivity.slice(0, 5).map((activity) => (
              <ActivityItem key={activity.id} type={activity.type}>
                <ActivityIcon type={activity.type}>
                  {activity.type === 'approved' && <CheckCircle size={16} />}
                  {activity.type === 'pending' && <Clock size={16} />}
                  {activity.type === 'cancelled' && <XCircle size={16} />}
                </ActivityIcon>
                <ActivityContent>
                  <ActivityTitle>{activity.title}</ActivityTitle>
                  <ActivityTime>{activity.time} • Room: {activity.room}</ActivityTime>
                </ActivityContent>
              </ActivityItem>
            ))}
          </ActivityList>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--admin-text-secondary)' }}>
            No recent activity
          </div>
        )}
      </RecentActivity>
    </DashboardContainer>
  );
}