import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  MapPin,
  Check,
  X,
  AlertCircle,
  Building,
  ChevronLeft
} from "lucide-react";

// ===== STYLED COMPONENTS =====
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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
  border: none;
  color: #666;
  font-size: 0.875rem;
  cursor: pointer;
  margin-bottom: 1rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f5f5f5;
    color: #1a3c34;
  }
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const RoomInfoCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  border: 1px solid #e8f5e9;
`;

const RoomHeader = styled.div`
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const RoomImage = styled.div`
  width: 300px;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  @media (max-width: 768px) {
    width: 100%;
    height: 250px;
  }
`;

const NoImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  background: #f9f9f9;
  
  svg {
    margin-bottom: 0.5rem;
    opacity: 0.5;
  }
`;

const RoomDetails = styled.div`
  flex: 1;
`;

const RoomName = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 1rem;
`;

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #666;
  font-size: 0.875rem;
`;

const FacilitiesContainer = styled.div`
  margin-top: 1rem;
`;

const FacilitiesLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.5rem;
`;

const FacilitiesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const FacilityTag = styled.span`
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.375rem 0.875rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  border: 1px solid #c8e6c9;
`;

const DateSelectorCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

const DateLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #1a3c34;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`;

const DateInput = styled.input`
  padding: 0.75rem 1rem;
  border: 1.5px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  padding-left: 2.75rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Cline x1='16' y1='2' x2='16' y2='6'%3E%3C/line%3E%3Cline x1='8' y1='2' x2='8' y2='6'%3E%3C/line%3E%3Cline x1='3' y1='10' x2='21' y2='10'%3E%3C/line%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 1rem center;
  
  &:focus {
    outline: none;
    border-color: #2e7d32;
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
`;

const AvailabilityCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

const CardTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const GridContainer = styled.div`
  overflow-x: auto;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 0;
`;

const TableHeader = styled.thead`
  background: #1a3c34;
  color: white;
`;

const TableHeaderCell = styled.th`
  padding: 0.4rem 0.2rem;
  text-align: center;
  font-weight: 500;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  white-space: nowrap;
  
  &:first-child {
    text-align: left;
    padding-left: 1rem;
  }
  
  &:last-child {
    border-right: none;
  }
`;

const TableRow = styled.tr`
  border-bottom: 1px solid #eee;
`;

const RoomNameCell = styled.td`
  padding: 0.75rem 1rem;
  min-width: 120px;
  width: 120px;
  font-weight: 600;
  color: #1a3c34;
  font-size: 1.125rem;
  background: #f9f9f9;
  border-right: 1px solid #eee;
`;

const TimeSlotCell = styled.td`
  padding: 0;
  width: 44px;
  height: 44px;
  cursor: ${props => props.clickable ? 'pointer' : 'not-allowed'};
  transition: all 0.2s ease;
  position: relative;
  border-right: 1px solid #e0e0e0;
  background: ${props => {
    if (props.blocked) return '#ffcdd2';
    if (props.selected) return '#ffecb3';
    if (props.past) return '#eeeeee';
    return '#c8e6c9';
  }};
  opacity: ${props => props.past ? 0.6 : 1};
  
  &:last-child {
    border-right: none;
  }
  
  &:hover {
    transform: ${props => props.clickable ? 'scale(1.05)' : 'none'};
    box-shadow: ${props => props.clickable ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'};
    z-index: ${props => props.clickable ? 2 : 1};
    background: ${props => {
      if (props.clickable) {
        if (props.blocked) return '#ffcdd2';
        if (props.selected) return '#ffd54f';
        return '#a5d6a7';
      }
      return '';
    }};
  }
`;

const SlotContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 0.75rem;
  color: ${props => {
    if (props.blocked) return '#c62828';
    if (props.selected) return '#ff8f00';
    if (props.past) return '#9e9e9e';
    return '#1b5e20';
  }};
`;

const LegendContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin: 0.5rem 0;
  flex-wrap: wrap;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LegendColor = styled.div`
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: ${props => props.color};
`;

const LegendText = styled.span`
  font-size: 0.75rem;
  color: #555;
  font-weight: 400;
`;

const ActionBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  min-height: 80px;
`;

const ErrorContainer = styled.div`
  flex: 1;
  max-width: 60%;
`;

const ErrorMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #d32f2f;
  background: #ffebee;
  padding: 0.875rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  border: 1px solid #ffcdd2;
  max-width: fit-content;
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 1rem;
`;

const SecondaryButton = styled.button`
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 500;
  color: #666;
  background: white;
  border: 1.5px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover {
    background: #f5f5f5;
    border-color: #999;
  }
`;

const BookButton = styled.button`
  padding: 0.875rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  background: ${props => props.disabled ? '#bdbdbd' : '#1a3c34'};
  border: none;
  border-radius: 8px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  
  &:hover:not(:disabled) {
    background: #2e7d32;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }
`;

const LoadingContainer = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1rem;
`;

const SelectedInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #2e7d32;
  font-weight: 500;
`;

const ClearSelection = styled.button`
  background: none;
  border: none;
  color: #666;
  font-size: 0.75rem;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
  
  &:hover {
    color: #d32f2f;
  }
`;

const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// ===== MAIN COMPONENT =====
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

  const clearSelection = () => {
    setSelectedSlots([]);
    setError("");
  };

  if (loading || !room) {
    return (
      <Container>
        <LoadingContainer>
          <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>⏳</div>
          Loading room details...
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate("/")}>
          <ChevronLeft size={16} />
          Back to Main Page
        </BackButton>
        <Title>{room.name}</Title>
      </Header>

      <RoomInfoCard>
        <RoomHeader>
          <RoomImage>
            {room.image_url ? (
              <img 
                src={room.image_url} 
                alt={room.name}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; color: #999; background: #f9f9f9;">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                      </svg>
                      <span style="font-size: 0.75rem; margin-top: 0.5rem;">No Image Available</span>
                    </div>
                  `;
                }}
              />
            ) : (
              <NoImage>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
                <span style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>No Image Available</span>
              </NoImage>
            )}
          </RoomImage>
          
          <RoomDetails>
            <RoomName>{room.name}</RoomName>
            
            <DetailGrid>
              <DetailItem>
                <MapPin size={16} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#666' }}>Location</div>
                  <div style={{ fontWeight: '500', color: '#333' }}>{room.location || "Not specified"}</div>
                </div>
              </DetailItem>
              
              <DetailItem>
                <Users size={16} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#666' }}>Capacity</div>
                  <div style={{ fontWeight: '500', color: '#333' }}>{room.capacity} people</div>
                </div>
              </DetailItem>
              
              <DetailItem>
                <Building size={16} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#666' }}>Status</div>
                  <div style={{ 
                    fontWeight: '500', 
                    color: room.is_active ? '#2e7d32' : '#d32f2f'
                  }}>
                    {room.is_active ? "Active" : "Inactive"}
                  </div>
                </div>
              </DetailItem>

              <DetailItem>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#666' }}>Booking Type</div>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '4px',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    background: room.needs_approval ? 'rgba(245,158,11,0.12)' : 'rgba(34,197,94,0.12)',
                    color: room.needs_approval ? '#b45309' : '#15803d',
                    border: `1px solid ${room.needs_approval ? 'rgba(245,158,11,0.4)' : 'rgba(34,197,94,0.4)'}`,
                  }}>
                    {room.needs_approval ? 'Approval Required' : 'No Approval Required'}
                  </div>
                </div>
              </DetailItem>
            </DetailGrid>
            
            {room.facilities && room.facilities.length > 0 && (
              <FacilitiesContainer>
                <FacilitiesLabel>Facilities</FacilitiesLabel>
                <FacilitiesList>
                  {room.facilities.map((f) => (
                    <FacilityTag key={f}>{f.toUpperCase()}</FacilityTag>
                  ))}
                </FacilitiesList>
              </FacilitiesContainer>
            )}
          </RoomDetails>
        </RoomHeader>
      </RoomInfoCard>

      <DateSelectorCard>
        <DateLabel>
          <Calendar size={16} />
          Select Date
        </DateLabel>
        <DateInput
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <div style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
          Showing availability for <strong>{formatDate(date)}</strong>
          {isPastDate && (
            <span style={{ color: '#d32f2f', marginLeft: '0.5rem' }}>
              (Past date - selection disabled)
            </span>
          )}
        </div>
      </DateSelectorCard>

      <AvailabilityCard>
        <CardTitle>
          <Clock size={18} />
          Time Slot Availability
        </CardTitle>
        
        <LegendContainer>
          <LegendItem>
            <LegendColor color="#c8e6c9" />
            <LegendText>Available</LegendText>
          </LegendItem>
          <LegendItem>
            <LegendColor color="#ffecb3" />
            <LegendText>Selected</LegendText>
          </LegendItem>
          <LegendItem>
            <LegendColor color="#ffcdd2" />
            <LegendText>Booked/Unavailable</LegendText>
          </LegendItem>
          <LegendItem>
            <LegendColor color="#eeeeee" />
            <LegendText>Past Date</LegendText>
          </LegendItem>
        </LegendContainer>

        <GridContainer>
          <Table>
            <TableHeader>
              <tr>
                <TableHeaderCell>Room</TableHeaderCell>
                {timeSlots.map((slot) => (
                  <TableHeaderCell key={slot.id}>
                    <span style={{ display: 'block', lineHeight: '1.4' }}>{slot.label.split(' - ')[0]}</span>
                    <span style={{ display: 'block', lineHeight: '1.4' }}>-</span>
                    <span style={{ display: 'block', lineHeight: '1.4' }}>{slot.label.split(' - ')[1]}</span>
                  </TableHeaderCell>
                ))}
              </tr>
            </TableHeader>
            
            <tbody>
              <TableRow>
                <RoomNameCell>
                  {room.name}
                  <div style={{ fontSize: '0.75rem', color: '#666', fontWeight: 'normal', marginTop: '0.25rem' }}>
                    Click time slots to select
                  </div>
                </RoomNameCell>
                
                {timeSlots.map((slot) => {
                  const blocked = !room.is_active || isBlocked(slot.id);
                  const isSelected = selectedSlots.some((s) => s.id === slot.id);
                  const clickable = !blocked && !isPastDate;

                  return (
                    <TimeSlotCell
                      key={slot.id}
                      blocked={blocked}
                      selected={isSelected}
                      past={isPastDate}
                      clickable={clickable}
                      onClick={() => clickable && handleSlotClick(slot)}
                    >
                      <SlotContent
                        blocked={blocked}
                        selected={isSelected}
                        past={isPastDate}
                      >
                        {blocked ? <X size={12} /> : isSelected ? <Check size={12} /> : ""}
                      </SlotContent>
                    </TimeSlotCell>
                  );
                })}
              </TableRow>
            </tbody>
          </Table>
        </GridContainer>

      </AvailabilityCard>

      <ActionBar>
        <ErrorContainer>
          {error && (
            <ErrorMessage>
              <AlertCircle size={16} />
              {error}
            </ErrorMessage>
          )}
          
          {selectedSlots.length > 0 && (
            <SelectedInfo>
              <span>
                Selected: {selectedSlots.length} time slot{selectedSlots.length > 1 ? 's' : ''}
                {selectedSlots.length > 0 && ` (${selectedSlots.map(s => s.label).join(', ')})`}
              </span>
              <ClearSelection onClick={clearSelection}>
                Clear selection
              </ClearSelection>
            </SelectedInfo>
          )}
        </ErrorContainer>

        <ButtonContainer>
          <SecondaryButton onClick={() => navigate("/")}>
            <ArrowLeft size={18} />
            Back 
          </SecondaryButton>
          
          <BookButton
            disabled={selectedSlots.length === 0}
            onClick={handleBook}
          >
            <Check size={18} />
            {selectedSlots.length === 0
              ? "Select Time Slots"
              : `Book ${selectedSlots.length} Slot${selectedSlots.length > 1 ? 's' : ''}`}
          </BookButton>
        </ButtonContainer>
      </ActionBar>
    </Container>
  );
}