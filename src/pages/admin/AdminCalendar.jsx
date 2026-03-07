import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import styled from "styled-components";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Filter,
  Building,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
  User,
  Hash,
  Check,
  RotateCcw
} from "lucide-react";

// ===== STYLED COMPONENTS =====
const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: none;
  border: 1px solid var(--admin-border);
  border-radius: 8px;
  color: var(--admin-text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  margin-bottom: 1rem;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--admin-card);
    border-color: var(--admin-primary);
    color: var(--admin-primary);
  }
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  background: linear-gradient(to right, #000000, #2e333a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Subtitle = styled.p`
  color: var(--admin-text-secondary);
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const FiltersCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--admin-border);
`;

const FilterHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const FilterTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--admin-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FilterRow = styled.div`
  display: flex;
  gap: 1.5rem;
  align-items: flex-end;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 200px;
`;

const FilterLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--admin-text-secondary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Select = styled.select`
  padding: 0.625rem 1rem;
  background: rgba(231, 231, 231, 0.5);
  border: 1.5px solid var(--admin-border);
  border-radius: 8px;
  font-size: 0.875rem;
  color: var(--admin-text);
  transition: all 0.2s ease;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: var(--admin-primary);
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
  
  option {
    background: var(--admin-card);
    color: var(--admin-text);
  }
`;

const FilterActions = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--admin-border);
`;

const ApplyButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: var(--admin-primary);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #1b5e20;
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ClearButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid #94a3b8;
  border-radius: 8px;
  color: #94a3b8;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #94a3b8;
    color: white;
  }
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: rgba(46, 125, 50, 0.1);
  border: 1px solid var(--admin-primary);
  border-radius: 8px;
  color: var(--admin-primary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--admin-primary);
    color: white;
  }
`;

const ViewToggle = styled.div`
  display: flex;
  background: rgba(229, 229, 229, 0.5);
  border: 1px solid var(--admin-border);
  border-radius: 8px;
  overflow: hidden;
  margin-left: auto;
`;

const ViewButton = styled.button`
  padding: 0.5rem 1rem;
  background: ${props => props.active ? 'var(--admin-primary)' : 'transparent'};
  border: none;
  color: ${props => props.active ? 'white' : 'var(--admin-text-secondary)'};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover:not(.active) {
    background: rgba(46, 125, 50, 0.1);
    color: var(--admin-primary);
  }
`;

const CalendarContainer = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  border: 1px solid var(--admin-border);
  overflow: hidden;
  margin-bottom: 2rem;
`;

const StatsBar = styled.div`
  display: flex;
  gap: 1.5rem;
  padding: 0.875rem 1.5rem;
  background: rgba(213, 213, 213, 0.5);
  border-bottom: 1px solid var(--admin-border);
  flex-wrap: wrap;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--admin-text);
`;

const StatColor = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: ${props => props.color};
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
`;

const ModalContent = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 2rem;
  width: 100%;
  max-width: 500px;
  border: 1px solid var(--admin-border);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--admin-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--admin-text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  
  &:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }
`;

const BookingDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const DetailRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 0.75rem;
  background: rgba(207, 207, 207, 0.3);
  border-radius: 8px;
`;

const DetailIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${props => props.color || 'rgba(46, 125, 50, 0.1)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.iconColor || 'var(--admin-primary)'};
  flex-shrink: 0;
`;

const DetailContent = styled.div`
  flex: 1;
`;

const DetailLabel = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.25rem;
`;

const DetailValue = styled.div`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--admin-text);
`;

const ModalActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
`;

const ManageButton = styled(ActionButton)`
  background: var(--admin-primary);
  color: white;
  
  &:hover {
    background: #1b5e20;
  }
`;

const CloseModalButton = styled(ActionButton)`
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid #94a3b8;
  color: #94a3b8;
  
  &:hover {
    background: #94a3b8;
    color: white;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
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

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--admin-text-secondary);
`;

const DateNavigation = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 0.875rem;
  background: rgba(236, 236, 236, 0.5);
  border-bottom: 1px solid var(--admin-border);
`;

const DateButton = styled.button`
  background: none;
  border: none;
  color: var(--admin-text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  
  &:hover {
    background: rgba(46, 125, 50, 0.1);
    color: var(--admin-primary);
  }
`;

const DateDisplay = styled.div`
  font-size: 1rem;
  font-weight: 500;
  color: var(--admin-text);
  min-width: 200px;
  text-align: center;
`;

const CalendarStyles = styled.div`
  .rbc-calendar {
    background: transparent;
    color: var(--admin-text);
  }
  
  .rbc-toolbar {
    display: none;
  }
  
  /* Fix for week view header columns */
  .rbc-time-header {
    min-height: 60px !important;
  }
  
  .rbc-time-header-content {
    min-height: 60px !important;
  }
  
  .rbc-header {
    background: rgba(181, 181, 181, 0.5);
    border-bottom: 1px solid var(--admin-border);
    color: var(--admin-text);
    font-weight: 500;
    padding: 0.75rem 0.5rem;
    font-size: 0.875rem;
    min-height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    word-break: break-word;
    overflow: visible !important;
    white-space: normal !important;
  }
  
  .rbc-day-bg {
    background: var(--admin-card);
    border-color: var(--admin-border);
  }
  
  .rbc-off-range-bg {
    background: rgba(15, 23, 42, 0.3);
  }
  
  .rbc-today {
    background: rgba(46, 125, 50, 0.1);
  }
  
  .rbc-event {
    border: none;
    border-radius: 4px;
    padding: 2px 4px;
    font-size: 0.75rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  
  .rbc-selected {
    box-shadow: 0 0 0 2px rgba(46, 125, 50, 0.3);
  }
  
  .rbc-show-more {
    color: var(--admin-primary);
    font-size: 0.75rem;
  }
  
  .rbc-time-view {
    .rbc-time-header {
      border-color: var(--admin-border);
      min-height: 80px !important;
    }
    
    .rbc-time-header-content {
      min-height: 80px !important;
    }
    
    .rbc-time-content {
      border-color: var(--admin-border);
    }
    
    .rbc-timeslot-group {
      border-color: var(--admin-border);
    }
    
    .rbc-time-slot {
      color: var(--admin-text-secondary);
    }
  }
  
  /* Fix for month view header */
  .rbc-row-bg {
    .rbc-header {
      padding: 0.75rem 0.25rem;
      min-height: 50px;
    }
  }
`;

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// ===== MAIN COMPONENT =====
export default function AdminCalendar() {
  const navigate = useNavigate();
  const [allBookings, setAllBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("month");
  const [date, setDate] = useState(new Date());

  // Filter states with applied/pending separation
  const [roomFilter, setRoomFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [appliedRoomFilter, setAppliedRoomFilter] = useState("");
  const [appliedStatusFilter, setAppliedStatusFilter] = useState("");
  const [hasFilters, setHasFilters] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Ref to track if in the middle of a view change workaround
  const isRefreshingView = useRef(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data: bookingsData, error } = await supabase
        .from("bookings")
        .select(`
          booking_date,
          status,
          cancel_token,
          name,
          email,
          department,
          purpose,
          rooms ( name, location ),
          time_slots ( start_time, end_time, label )
        `)
        .order("booking_date", { ascending: true });

      if (!error && bookingsData) {
        setAllBookings(bookingsData);
        // Initially set filtered bookings to all
        setFilteredBookings(bookingsData);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const applyFilters = () => {
    const filtered = allBookings.filter((b) => {
      const matchesRoom = appliedRoomFilter ? b.rooms?.name === appliedRoomFilter : true;
      const matchesStatus = appliedStatusFilter ? b.status === appliedStatusFilter : true;
      return matchesRoom && matchesStatus;
    });

    setFilteredBookings(filtered);
    setHasFilters(appliedRoomFilter !== "" || appliedStatusFilter !== "");
  };

  // Apply filters when component mounts or when applied filters change
  useEffect(() => {
    applyFilters();
  }, [allBookings, appliedRoomFilter, appliedStatusFilter]);

  // Convert filtered bookings to calendar events — group slots by cancel_token
  useEffect(() => {
    const groups = {};

    filteredBookings.forEach((b) => {
      const key = b.cancel_token;
      const slotStart = b.time_slots?.start_time || "00:00";
      const slotEnd   = b.time_slots?.end_time   || "00:30";

      if (!groups[key]) {
        groups[key] = {
          ...b,
          earliestStart: slotStart,
          latestEnd:     slotEnd,
        };
      } else {
        if (slotStart < groups[key].earliestStart) groups[key].earliestStart = slotStart;
        if (slotEnd   > groups[key].latestEnd)     groups[key].latestEnd     = slotEnd;
      }
    });

    const eventsData = Object.values(groups).map((b) => {
      const startDate = new Date(`${b.booking_date}T${b.earliestStart}`);
      const endDate   = new Date(`${b.booking_date}T${b.latestEnd}`);

      return {
        id: b.cancel_token,
        title: `${b.rooms?.name || 'Unknown Room'} - ${b.name}`,
        start: startDate,
        end: endDate,
        status: b.status,
        cancelToken: b.cancel_token,
        roomName: b.rooms?.name,
        roomLocation: b.rooms?.location,
        bookerName: b.name,
        bookerEmail: b.email,
        department: b.department,
        purpose: b.purpose,
        slotLabel: `${b.earliestStart.slice(0, 5)} - ${b.latestEnd.slice(0, 5)}`,
        bookingDate: b.booking_date,
        bookingDateObj: new Date(b.booking_date),
      };
    });

    setEvents(eventsData);
  }, [filteredBookings]);

  const handleApplyFilters = () => {
    setAppliedRoomFilter(roomFilter);
    setAppliedStatusFilter(statusFilter);
    
    // Force calendar refresh by temporarily changing view
    forceCalendarRefresh();
  };

  const handleClearFilters = () => {
    setRoomFilter("");
    setStatusFilter("");
    setAppliedRoomFilter("");
    setAppliedStatusFilter("");
    
    // Force calendar refresh by temporarily changing view
    forceCalendarRefresh();
  };

  const handleRefreshData = () => {
    fetchBookings();
    handleClearFilters();
  };

  const forceCalendarRefresh = () => {
    if (isRefreshingView.current) return;
    
    isRefreshingView.current = true;
    
    // Temporarily change view to force re-render
    const currentView = view;
    const tempView = currentView === "month" ? "week" : "month";
    
    // Change to temp view
    setView(tempView);
    
    // Change back to original view after a short delay
    setTimeout(() => {
      setView(currentView);
      isRefreshingView.current = false;
    }, 50);
  };

  const getViewStatistics = useMemo(() => {
    let startDate, endDate;
    
    if (view === "month") {
      startDate = startOfMonth(date);
      endDate = endOfMonth(date);
    } else if (view === "week") {
      startDate = startOfWeek(date, { weekStartsOn: 0 });
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6);
      endDate = endOfDay(endDate);
    } else { // day view
      startDate = startOfDay(date);
      endDate = endOfDay(date);
    }
    
    // Filter events within the current view range
    const viewEvents = events.filter(event => {
      const eventDate = event.bookingDateObj;
      return isWithinInterval(eventDate, { start: startDate, end: endDate });
    });
    
    // Calculate counts
    return {
      pending: viewEvents.filter(e => e.status === "pending").length,
      approved: viewEvents.filter(e => e.status === "approved").length,
      rejected: viewEvents.filter(e => e.status === "rejected").length,
      cancelled: viewEvents.filter(e => e.status === "cancelled").length,
      total: viewEvents.length,
      viewRange: { startDate, endDate }
    };
  }, [events, view, date]);

  const eventStyleGetter = (event) => {
    let backgroundColor = "#f59e0b"; // pending
    let borderColor = "#f59e0b";
    
    if (event.status === "approved") {
      backgroundColor = "#22c55e";
      borderColor = "#16a34a";
    } else if (event.status === "rejected") {
      backgroundColor = "#ef4444";
      borderColor = "#dc2626";
    } else if (event.status === "cancelled") {
      backgroundColor = "#6b7280";
      borderColor = "#4b5563";
    }

    return {
      style: {
        backgroundColor,
        border: `1px solid ${borderColor}`,
        color: "white",
        borderRadius: "4px",
        padding: "2px 4px",
        fontSize: "0.75rem",
        opacity: 0.9,
      },
    };
  };

  const handleSelectEvent = (event) => {
    setSelectedBooking(event);
    setModalOpen(true);
  };

  // Get list of all room names for filter dropdown
  const roomNames = Array.from(
    new Set(allBookings.map((b) => b.rooms?.name).filter(Boolean))
  ).sort();

  // Navigation functions
  const navigateToPrevious = () => {
    const newDate = new Date(date);
    if (view === "month") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setDate(newDate);
  };

  const navigateToToday = () => {
    setDate(new Date());
  };

  const navigateToNext = () => {
    const newDate = new Date(date);
    if (view === "month") {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setDate(newDate);
  };

  const formatDateDisplay = () => {
    if (view === "month") {
      return format(date, "MMMM yyyy");
    } else if (view === "week") {
      const start = startOfWeek(date, { weekStartsOn: 0 });
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return `${format(start, "MMM d")} - ${format(end, "MMM d, yyyy")}`;
    } else {
      return format(date, "EEEE, MMMM d, yyyy");
    }
  };

  const formatViewRange = () => {
    const { startDate, endDate } = getViewStatistics.viewRange;
    
    if (view === "month") {
      return `${format(startDate, "MMM yyyy")}`;
    } else if (view === "week") {
      return `${format(startDate, "MMM d")} - ${format(endDate, "MMM d")}`;
    } else {
      return `${format(startDate, "MMM d, yyyy")}`;
    }
  };

  // Check if filters have been changed but not applied
  const filtersChanged = roomFilter !== appliedRoomFilter || statusFilter !== appliedStatusFilter;

  const handleViewChange = (newView) => {
    if (isRefreshingView.current) return;
    setView(newView);
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate("/admin")}>
          <ArrowLeft size={16} />
          Back to Dashboard
        </BackButton>
        <Title>
          <CalendarIcon size={24} />
          Calendar Overview
        </Title>
        <Subtitle>
          Visualize all bookings across rooms and dates
        </Subtitle>
      </Header>

      <FiltersCard>
        <FilterHeader>
          <FilterTitle>
            <Filter size={18} />
            Calendar Filters
          </FilterTitle>
          
          <ViewToggle>
            <ViewButton
              active={view === "month"}
              onClick={() => handleViewChange("month")}
            >
              <Grid size={14} />
              Month
            </ViewButton>
            <ViewButton
              active={view === "week"}
              onClick={() => handleViewChange("week")}
            >
              <List size={14} />
              Week
            </ViewButton>
            <ViewButton
              active={view === "day"}
              onClick={() => handleViewChange("day")}
            >
              <CalendarIcon size={14} />
              Day
            </ViewButton>
          </ViewToggle>
        </FilterHeader>

        <FilterRow>
          <FilterGroup>
            <FilterLabel>
              <Building size={14} />
              Room Filter
            </FilterLabel>
            <Select
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
            >
              <option value="">All Rooms</option>
              {roomNames.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <AlertCircle size={14} />
              Status Filter
            </FilterLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </FilterGroup>
        </FilterRow>

        <FilterActions>
          <ApplyButton
            onClick={handleApplyFilters}
            disabled={!filtersChanged}
          >
            <Check size={16} />
            Apply Filters
          </ApplyButton>
          
          <ClearButton
            onClick={handleClearFilters}
            disabled={!hasFilters && !filtersChanged}
          >
            <XCircle size={16} />
            Clear Filters
          </ClearButton>
          
          <RefreshButton onClick={handleRefreshData}>
            <RotateCcw size={16} />
            Refresh Data
          </RefreshButton>
        </FilterActions>
      </FiltersCard>

      <StatsBar>
        <StatItem>
          <StatColor color="#f59e0b" />
          Pending: {getViewStatistics.pending}
        </StatItem>
        <StatItem>
          <StatColor color="#22c55e" />
          Approved: {getViewStatistics.approved}
        </StatItem>
        <StatItem>
          <StatColor color="#ef4444" />
          Rejected: {getViewStatistics.rejected}
        </StatItem>
        <StatItem>
          <StatColor color="#6b7280" />
          Cancelled: {getViewStatistics.cancelled}
        </StatItem>
        <StatItem style={{ marginLeft: 'auto', fontWeight: '600' }}>
          {view === "month" ? "Month" : view === "week" ? "Week" : "Day"}: {formatViewRange()}
        </StatItem>
        <StatItem style={{ fontWeight: '600' }}>
          Total: {getViewStatistics.total}
        </StatItem>
      </StatsBar>

      {loading ? (
        <LoadingContainer>
          <LoadingSpinner />
          <div style={{ color: 'var(--admin-text-secondary)' }}>
            Loading calendar data...
          </div>
        </LoadingContainer>
      ) : events.length === 0 ? (
        <EmptyState>
          <CalendarIcon size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
          <div style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--admin-text)' }}>
            No bookings found
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>
            {hasFilters ? 'Try adjusting your filters or clear them to see all bookings' : 'No bookings scheduled yet'}
          </div>
        </EmptyState>
      ) : (
        <>
          <DateNavigation>
            <DateButton onClick={navigateToPrevious}>
              <ChevronLeft size={20} />
            </DateButton>
            <DateButton onClick={navigateToToday}>
              Today
            </DateButton>
            <DateDisplay>
              {formatDateDisplay()}
            </DateDisplay>
            <DateButton onClick={navigateToNext}>
              <ChevronRight size={20} />
            </DateButton>
          </DateNavigation>

          <CalendarContainer>
            <CalendarStyles>
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: 600 }}
                eventPropGetter={eventStyleGetter}
                onSelectEvent={handleSelectEvent}
                view={view}
                onView={handleViewChange}
                date={date}
                onNavigate={setDate}
                views={["month", "week", "day"]}
                popup
                showMultiDayTimes
                step={60}
                timeslots={1}
                min={new Date(0, 0, 0, 8, 0, 0)} // 8 AM
                max={new Date(0, 0, 0, 20, 0, 0)} // 8 PM
              />
            </CalendarStyles>
          </CalendarContainer>
        </>
      )}

      {/* Modal */}
      {modalOpen && selectedBooking && (
        <ModalOverlay onClick={() => setModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                <Eye size={20} />
                Booking Details
              </ModalTitle>
              <CloseButton onClick={() => setModalOpen(false)}>
                <XCircle size={20} />
              </CloseButton>
            </ModalHeader>

            <BookingDetails>
              <DetailRow>
                <DetailIcon color="rgba(34, 197, 94, 0.1)" iconColor="#22c55e">
                  <Building size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Room</DetailLabel>
                  <DetailValue>{selectedBooking.roomName}</DetailValue>
                  {selectedBooking.roomLocation && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      {selectedBooking.roomLocation}
                    </div>
                  )}
                </DetailContent>
              </DetailRow>

              <DetailRow>
                <DetailIcon color="rgba(59, 130, 246, 0.1)" iconColor="#3b82f6">
                  <Clock size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Time & Date</DetailLabel>
                  <DetailValue>
                    {format(selectedBooking.start, "h:mm a")} - {format(selectedBooking.end, "h:mm a")}
                  </DetailValue>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                    {format(selectedBooking.start, "EEEE, MMMM d, yyyy")}
                  </div>
                </DetailContent>
              </DetailRow>

              <DetailRow>
                <DetailIcon color="rgba(245, 158, 11, 0.1)" iconColor="#f59e0b">
                  <AlertCircle size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Status</DetailLabel>
                  <DetailValue style={{
                    color: selectedBooking.status === 'approved' ? '#22c55e' :
                           selectedBooking.status === 'pending' ? '#f59e0b' :
                           selectedBooking.status === 'rejected' ? '#ef4444' : '#6b7280',
                    fontWeight: '600'
                  }}>
                    {selectedBooking.status.toUpperCase()}
                  </DetailValue>
                </DetailContent>
              </DetailRow>

              <DetailRow>
                <DetailIcon color="rgba(46, 125, 50, 0.1)" iconColor="#2e7d32">
                  <User size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Booker Information</DetailLabel>
                  <DetailValue>{selectedBooking.bookerName}</DetailValue>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                    {selectedBooking.bookerEmail}
                  </div>
                  {selectedBooking.department && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      {selectedBooking.department}
                    </div>
                  )}
                  {selectedBooking.purpose && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      Purpose: <span style={{ fontWeight: '500', color: 'var(--admin-text)' }}>{selectedBooking.purpose}</span>
                    </div>
                  )}
                </DetailContent>
              </DetailRow>

              <DetailRow>
                <DetailIcon color="rgba(148, 163, 184, 0.1)" iconColor="#94a3b8">
                  <Hash size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Booking Reference</DetailLabel>
                  <DetailValue style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    {selectedBooking.cancelToken}
                  </DetailValue>
                </DetailContent>
              </DetailRow>
            </BookingDetails>

            <ModalActions>
              {selectedBooking.status === "pending" ? (
                <ManageButton
                  onClick={() => {
                    navigate(`/admin/bookings?cancel_token=${selectedBooking.cancelToken}`);
                    setModalOpen(false);
                  }}
                >
                  <CheckCircle size={16} />
                  Manage Booking
                </ManageButton>
              ) : (
                <CloseModalButton onClick={() => setModalOpen(false)}>
                  Close Details
                </CloseModalButton>
              )}
            </ModalActions>
          </ModalContent>
        </ModalOverlay>
      )}

      <style jsx="true">{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
}