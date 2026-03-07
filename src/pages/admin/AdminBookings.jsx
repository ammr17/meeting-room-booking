import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import {
  ArrowLeft,
  Filter,
  Search,
  Calendar,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  User,
  Mail,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  Eye,
  FileText,
  Hash,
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
  margin-bottom: 2rem;
  border: 1px solid var(--admin-border);
`;

const FilterHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
`;

const FilterTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--admin-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FilterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1rem;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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
  padding: 0.75rem 1rem;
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

const Input = styled.input`
  padding: 0.75rem 1rem;
  background: rgba(233, 233, 233, 0.5);
  border: 1.5px solid var(--admin-border);
  border-radius: 8px;
  font-size: 0.875rem;
  color: var(--admin-text);
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: var(--admin-primary);
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
  
  &::placeholder {
    color: var(--admin-text-secondary);
  }
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(233, 233, 233, 0.5);
  border: 1.5px solid var(--admin-border);
  border-radius: 8px;
  
  &:focus-within {
    border-color: var(--admin-primary);
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
`;

const SearchInput = styled.input`
  flex: 1;
  background: none;
  border: none;
  color: var(--admin-text);
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
`;

const SortButton = styled.button`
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
    border-color: var(--admin-primary);
    color: var(--admin-primary);
  }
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
    border-color: var(--admin-primary);
    color: var(--admin-primary);
  }
`;

const ClearButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  border-radius: 8px;
  color: #ef4444;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #ef4444;
    color: white;
  }
`;

const BookingsContainer = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  border: 1px solid var(--admin-border);
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 1000px;
`;

const TableHeader = styled.thead`
  background: rgba(236, 236, 236, 0.5);
  border-bottom: 1px solid var(--admin-border);
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: left;
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid var(--admin-border);
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(46, 125, 50, 0.05);
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const TableCell = styled.td`
  padding: 1rem;
  color: var(--admin-text);
  font-size: 0.875rem;
  vertical-align: top;
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const UserName = styled.div`
  font-weight: 500;
  color: var(--admin-text);
`;

const UserEmail = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => {
    switch(props.status) {
      case 'approved': return 'rgba(34, 197, 94, 0.1)';
      case 'rejected': return 'rgba(239, 68, 68, 0.1)';
      case 'pending': return 'rgba(245, 158, 11, 0.1)';
      case 'cancelled': return 'rgba(148, 163, 184, 0.1)';
      default: return 'rgba(148, 163, 184, 0.1)';
    }
  }};
  color: ${props => {
    switch(props.status) {
      case 'approved': return '#22c55e';
      case 'rejected': return '#ef4444';
      case 'pending': return '#f59e0b';
      case 'cancelled': return '#94a3b8';
      default: return '#94a3b8';
    }
  }};
  border: 1px solid ${props => {
    switch(props.status) {
      case 'approved': return 'rgba(34, 197, 94, 0.3)';
      case 'rejected': return 'rgba(239, 68, 68, 0.3)';
      case 'pending': return 'rgba(245, 158, 11, 0.3)';
      case 'cancelled': return 'rgba(148, 163, 184, 0.3)';
      default: return 'rgba(148, 163, 184, 0.3)';
    }
  }};
`;

const TimeInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const TimeRange = styled.div`
  font-weight: 500;
  color: var(--admin-text);
`;

const SlotDetails = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
`;

const ActionButtonsCell = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ApproveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid #22c55e;
  border-radius: 6px;
  color: #22c55e;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #22c55e;
    color: white;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const RejectButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  border-radius: 6px;
  color: #ef4444;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #ef4444;
    color: white;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ViewButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid #3b82f6;
  border-radius: 6px;
  color: #3b82f6;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #3b82f6;
    color: white;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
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

const BookingCount = styled.div`
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
  padding: 1rem;
  background: rgba(214, 212, 212, 0.5);
  border-bottom: 1px solid var(--admin-border);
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

const ConfirmModalContent = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 2rem;
  width: 100%;
  max-width: 450px;
  border: 1px solid var(--admin-border);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
`;

const ConfirmModalHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const ConfirmModalIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: ${props => props.type === 'approve' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
  color: ${props => props.type === 'approve' ? '#22c55e' : '#ef4444'};
`;

const ConfirmModalTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--admin-text);
  flex: 1;
`;

const ConfirmModalText = styled.p`
  color: var(--admin-text-secondary);
  margin-bottom: 1.5rem;
  line-height: 1.5;
`;

const ConfirmBookingInfo = styled.div`
  background: rgba(207, 207, 207, 0.2);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  border-left: 4px solid var(--admin-primary);
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.span`
  color: var(--admin-text-secondary);
`;

const InfoValue = styled.span`
  color: var(--admin-text);
  font-weight: 500;
`;

const ConfirmModalActions = styled.div`
  display: flex;
  gap: 1rem;
`;

const ConfirmButton = styled.button`
  flex: 1;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const ConfirmApproveButton = styled(ConfirmButton)`
  background: #22c55e;
  color: white;
  
  &:hover:not(:disabled) {
    background: #16a34a;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ConfirmRejectButton = styled(ConfirmButton)`
  background: #ef4444;
  color: white;
  
  &:hover:not(:disabled) {
    background: #dc2626;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CancelButton = styled(ConfirmButton)`
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid #94a3b8;
  color: #94a3b8;
  
  &:hover {
    background: #94a3b8;
    color: white;
  }
`;

// Helper: group multiple slots into single booking entry
const groupBookings = (rows) => {
  const grouped = {};

  rows.forEach((row) => {
    const key = `${row.cancel_token}-${row.booking_date}-${row.rooms?.name}`;
    if (!grouped[key]) {
      grouped[key] = {
        cancelToken: row.cancel_token,
        bookingDate: row.booking_date,
        roomName: row.rooms?.name,
        name: row.name,
        email: row.email,
        department: row.department,
        staffNumber: row.staff_number,
        purpose: row.purpose,
        status: row.status,
        createdAt: row.created_at,
        slots: [],
      };
    }
    if (row.time_slots) grouped[key].slots.push(row.time_slots);
  });

  return Object.values(grouped).map((b) => {
    const sorted = b.slots.sort((a, b) => a.start_time.localeCompare(b.start_time));
    return {
      ...b,
      startTime: sorted[0]?.start_time,
      endTime: sorted[sorted.length - 1]?.end_time,
      detailedSlots: sorted.map((s) => s.label).join(", "),
    };
  });
};

const formatDate = (dateString) => {
  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// ===== MAIN COMPONENT =====
export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [cancelSearch, setCancelSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(false);
  const [rooms, setRooms] = useState([]);

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionType, setActionType] = useState(""); // 'approve' or 'reject'

  // Initialize from URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("cancel_token");
    if (token) setCancelSearch(token);
  }, [location.search]);

  // Fetch bookings and rooms
  useEffect(() => {
    fetchBookings();
  }, []);

  // Apply filters whenever bookings or filters change
  useEffect(() => {
    applyFilters();
  }, [bookings, statusFilter, roomFilter, dateFilter, cancelSearch, sortAsc]);

  const fetchBookings = async () => {
    setLoading(true);

    try {
      // Get all rooms for room filter
      const { data: roomsData } = await supabase.from("rooms").select("id, name").order("name");

      const { data } = await supabase
        .from("bookings")
        .select(`
          booking_date,
          created_at,
          status,
          name,
          email,
          department,
          staff_number,
          purpose,
          cancel_token,
          rooms ( name ),
          time_slots ( label, start_time, end_time )
        `)
        .order("created_at", { ascending: true });

      if (data) setBookings(groupBookings(data));
      if (roomsData) setRooms(roomsData);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }

    setLoading(false);
  };

  const applyFilters = () => {
    let result = [...bookings];

    if (statusFilter !== "all") result = result.filter((b) => b.status === statusFilter);
    if (roomFilter !== "all") result = result.filter((b) => b.roomName === roomFilter);
    if (dateFilter) result = result.filter((b) => b.bookingDate === dateFilter);
    if (cancelSearch) {
      result = result.filter((b) =>
        b.cancelToken.toLowerCase().includes(cancelSearch.toLowerCase())
      );
    }

    // Sort by created_at
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.bookingDate);
      const dateB = new Date(b.createdAt || b.bookingDate);
      
      return sortAsc
        ? dateA - dateB  // Oldest first
        : dateB - dateA; // Newest first (default)
    });


    setFiltered(result);
  };

  const updateBookingStatus = async (cancelToken, newStatus) => {
    setUpdating(cancelToken);

    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: newStatus })
        .eq("cancel_token", cancelToken);

      if (!error) {
        setBookings((prev) =>
          prev.map((b) => (b.cancelToken === cancelToken ? { ...b, status: newStatus } : b))
        );

        setConfirmModalOpen(false);

        try {
          await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ emailType: newStatus, cancelToken }),
          });
        } catch (err) {
          console.error("Failed to send email:", err);
        }
      }
    } catch (error) {
      console.error("Error updating booking:", error);
    }

    setUpdating(null);
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setRoomFilter("all");
    setDateFilter("");
    setCancelSearch("");
  };

  const handleActionClick = (booking, type) => {
    setSelectedBooking(booking);
    setActionType(type);
    setConfirmModalOpen(true);
  };

  const handleViewClick = (booking) => {
    setSelectedBooking(booking);
    setViewModalOpen(true);
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate("/admin")}>
          <ArrowLeft size={16} />
          Back to Dashboard
        </BackButton>
        <Title>
          <FileText size={24} />
          Manage Bookings
        </Title>
        <Subtitle>
          Review, approve, or reject meeting room booking requests
        </Subtitle>
      </Header>

      <FiltersCard>
        <FilterHeader>
          <FilterTitle>
            <Filter size={18} />
            Filters & Search
          </FilterTitle>
        </FilterHeader>

        <FilterGrid>
          <FilterGroup>
            <FilterLabel>
              <AlertCircle size={14} />
              Status
            </FilterLabel>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <Building size={14} />
              Room
            </FilterLabel>
            <Select value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
              <option value="all">All Rooms</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </Select>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <Calendar size={14} />
              Booking Date
            </FilterLabel>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </FilterGroup>
        </FilterGrid>

        <FilterGroup>
          <FilterLabel>
            <Search size={14} />
            Search by Booking Reference
          </FilterLabel>
          <SearchContainer>
            <Search size={16} color="var(--admin-text-secondary)" />
            <SearchInput
              type="text"
              placeholder="Enter booking reference..."
              value={cancelSearch}
              onChange={(e) => setCancelSearch(e.target.value)}
            />
          </SearchContainer>
        </FilterGroup>

        <ActionButtons>
          <SortButton onClick={() => setSortAsc(!sortAsc)}>
            {sortAsc ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            Sort by Date Created {sortAsc ? "Oldest First" : "Newest First"}
          </SortButton>
          
          <RefreshButton onClick={fetchBookings}>
            <RefreshCw size={14} />
            Refresh
          </RefreshButton>
          
          <ClearButton onClick={clearFilters}>
            Clear Filters
          </ClearButton>
        </ActionButtons>
      </FiltersCard>

      {loading ? (
        <LoadingContainer>
          <LoadingSpinner />
          <div style={{ color: 'var(--admin-text-secondary)' }}>
            Loading bookings...
          </div>
        </LoadingContainer>
      ) : (
        <BookingsContainer>
          <BookingCount>
            Showing {filtered.length} of {bookings.length} bookings
            {statusFilter !== 'all' && ` • Filtered by: ${statusFilter}`}
          </BookingCount>
          
          <div style={{ overflowX: 'auto' }}>
            <Table>
              <TableHeader>
                <tr>
                  <TableHeaderCell>Booking Date</TableHeaderCell>
                  <TableHeaderCell>Room</TableHeaderCell>
                  <TableHeaderCell>Time Slot</TableHeaderCell>
                  <TableHeaderCell>User Details</TableHeaderCell>
                  <TableHeaderCell>Department</TableHeaderCell>
                  <TableHeaderCell>Purpose</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Actions</TableHeaderCell>
                </tr>
              </TableHeader>
              
              <tbody>
                {filtered.map((b) => (
                  <TableRow key={b.cancelToken}>
                    <TableCell>
                      <div style={{ fontWeight: '500' }}>{formatDate(b.bookingDate)}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)' }}>
                        {b.bookingDate}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div style={{ fontWeight: '500', color: 'var(--admin-text)' }}>
                        {b.roomName}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <TimeInfo>
                        <TimeRange>
                          {b.startTime?.slice(0, 5)} – {b.endTime?.slice(0, 5)}
                        </TimeRange>
                        {/* <SlotDetails>
                          {b.detailedSlots}
                        </SlotDetails> */}
                      </TimeInfo>
                    </TableCell>
                    
                    <TableCell>
                      <UserInfo>
                        <UserName>
                          <User size={12} style={{ marginRight: '4px' }} />
                          {b.name}
                        </UserName>
                        <UserEmail>
                          <Mail size={12} style={{ marginRight: '4px' }} />
                          {b.email}
                        </UserEmail>
                      </UserInfo>
                    </TableCell>
                    
                    <TableCell>
                      {b.department}
                    </TableCell>
                    
                    <TableCell>
                      <div style={{ fontSize: '0.875rem', color: 'var(--admin-text)' }}>
                        {b.purpose || <span style={{ color: 'var(--admin-text-secondary)', fontStyle: 'italic' }}>—</span>}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <StatusBadge status={b.status}>
                        {b.status === 'approved' && <CheckCircle size={12} />}
                        {b.status === 'rejected' && <XCircle size={12} />}
                        {b.status === 'pending' && <Clock size={12} />}
                        {b.status === 'cancelled' && <AlertCircle size={12} />}
                        {b.status.toUpperCase()}
                      </StatusBadge>
                    </TableCell>
                    
                    <TableCell>
                      <ActionButtonsCell>
                        {b.status === "pending" ? (
                          <>
                            <ApproveButton
                              onClick={() => handleActionClick(b, "approve")}
                              disabled={updating === b.cancelToken}
                            >
                              <CheckCircle size={12} />
                              Approve
                            </ApproveButton>
                            
                            <RejectButton
                              onClick={() => handleActionClick(b, "reject")}
                              disabled={updating === b.cancelToken}
                            >
                              <XCircle size={12} />
                              Reject
                            </RejectButton>
                          </>
                        ) : (
                          <ViewButton onClick={() => handleViewClick(b)}>
                            <Eye size={12} />
                            View
                          </ViewButton>
                        )}
                      </ActionButtonsCell>
                      <div style={{ fontSize: '0.65rem', color: 'var(--admin-text-secondary)', marginTop: '0.5rem', fontFamily: 'monospace', wordBreak: 'break-all', lineHeight: '1.4', maxWidth: '160px' }}>
                        Ref: {b.cancelToken.substring(0, 18)}<br/>{b.cancelToken.substring(18)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan="8">
                      <EmptyState>
                        <AlertCircle size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                        <div style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--admin-text)' }}>
                          No bookings found
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>
                          Try adjusting your filters or search terms
                        </div>
                      </EmptyState>
                    </TableCell>
                  </TableRow>
                )}
              </tbody>
            </Table>
          </div>
        </BookingsContainer>
      )}

      {/* View Details Modal */}
      {viewModalOpen && selectedBooking && (
        <ModalOverlay onClick={() => setViewModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                <Eye size={20} />
                Booking Details
              </ModalTitle>
              <CloseButton onClick={() => setViewModalOpen(false)}>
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
                </DetailContent>
              </DetailRow>

              <DetailRow>
                <DetailIcon color="rgba(59, 130, 246, 0.1)" iconColor="#3b82f6">
                  <Clock size={16} />
                </DetailIcon>
                <DetailContent>
                  <DetailLabel>Time & Date</DetailLabel>
                  <DetailValue>
                    {selectedBooking.startTime?.slice(0, 5)} - {selectedBooking.endTime?.slice(0, 5)}
                  </DetailValue>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                    {formatDate(selectedBooking.bookingDate)} ({selectedBooking.bookingDate})
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                    Slots: {selectedBooking.detailedSlots}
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
                  <DetailValue>{selectedBooking.name}</DetailValue>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                    {selectedBooking.email}
                  </div>
                  {selectedBooking.department && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      Department: {selectedBooking.department}
                    </div>
                  )}
                  {selectedBooking.staffNumber && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      Staff/Student No: {selectedBooking.staffNumber}
                    </div>
                  )}
                  {selectedBooking.purpose && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.25rem' }}>
                      Purpose: {selectedBooking.purpose}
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
                    setViewModalOpen(false);
                    handleActionClick(selectedBooking, "approve");
                  }}
                >
                  <CheckCircle size={16} />
                  Manage Booking
                </ManageButton>
              ) : (
                <CloseModalButton onClick={() => setViewModalOpen(false)}>
                  Close Details
                </CloseModalButton>
              )}
            </ModalActions>
          </ModalContent>
        </ModalOverlay>
      )}

      {/* Confirmation Modal for Approve/Reject */}
      {confirmModalOpen && selectedBooking && (
        <ModalOverlay onClick={() => setConfirmModalOpen(false)}>
          <ConfirmModalContent onClick={(e) => e.stopPropagation()}>
            <ConfirmModalHeader>
              <ConfirmModalIcon type={actionType}>
                {actionType === 'approve' ? (
                  <CheckCircle size={24} />
                ) : (
                  <XCircle size={24} />
                )}
              </ConfirmModalIcon>
              <ConfirmModalTitle>
                {actionType === 'approve' ? 'Approve Booking' : 'Reject Booking'}
              </ConfirmModalTitle>
            </ConfirmModalHeader>

            <ConfirmModalText>
              Are you sure you want to {actionType} this booking request?
              This action will notify the user via email.
            </ConfirmModalText>

            <ConfirmBookingInfo>
              <InfoRow>
                <InfoLabel>Room:</InfoLabel>
                <InfoValue>{selectedBooking.roomName}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Date:</InfoLabel>
                <InfoValue>{selectedBooking.bookingDate}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Time:</InfoLabel>
                <InfoValue>{selectedBooking.startTime?.slice(0, 5)} - {selectedBooking.endTime?.slice(0, 5)}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Booker:</InfoLabel>
                <InfoValue>{selectedBooking.name}</InfoValue>
              </InfoRow>
              {selectedBooking.purpose && (
                <InfoRow>
                  <InfoLabel>Purpose:</InfoLabel>
                  <InfoValue>{selectedBooking.purpose}</InfoValue>
                </InfoRow>
              )}
            </ConfirmBookingInfo>

            <ConfirmModalActions>
              <CancelButton onClick={() => setConfirmModalOpen(false)}>
                Cancel
              </CancelButton>
              {actionType === 'approve' ? (
                <ConfirmApproveButton
                  onClick={() => updateBookingStatus(selectedBooking.cancelToken, "approved")}
                  disabled={updating === selectedBooking.cancelToken}
                >
                  {updating === selectedBooking.cancelToken ? (
                    <>
                      <LoadingSpinner style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      Approve Booking
                    </>
                  )}
                </ConfirmApproveButton>
              ) : (
                <ConfirmRejectButton
                  onClick={() => updateBookingStatus(selectedBooking.cancelToken, "rejected")}
                  disabled={updating === selectedBooking.cancelToken}
                >
                  {updating === selectedBooking.cancelToken ? (
                    <>
                      <LoadingSpinner style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Reject Booking
                    </>
                  )}
                </ConfirmRejectButton>
              )}
            </ConfirmModalActions>
          </ConfirmModalContent>
        </ModalOverlay>
      )}
    </Container>
  );
}