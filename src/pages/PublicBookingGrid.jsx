import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Calendar, Users, Filter, Check, AlertCircle, X } from "lucide-react";

// ===== STYLED COMPONENTS =====
const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 1rem;
`;

const FiltersContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
`;

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: flex-end;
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
  color: #1a3c34;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Input = styled.input`
  padding: 0.75rem 1rem;
  border: 1.5px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #2e7d32;
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
`;

const DateInput = styled(Input)`
  padding-left: 2.75rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Cline x1='16' y1='2' x2='16' y2='6'%3E%3C/line%3E%3Cline x1='8' y1='2' x2='8' y2='6'%3E%3C/line%3E%3Cline x1='3' y1='10' x2='21' y2='10'%3E%3C/line%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 1rem center;
`;

const FacilitiesContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  align-items: center;
`;

const FacilityChip = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: ${props => props.checked ? '#e8f5e9' : '#f5f5f5'};
  border: 2px solid ${props => props.checked ? '#2e7d32' : '#e0e0e0'};
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  color: #333;
  user-select: none;
  
  &:hover {
    background: #e8f5e9;
    border-color: ${props => props.checked ? '#1b5e20' : '#81c784'};
    transform: translateY(-1px);
  }
  
  input {
    display: none;
  }
`;

const GridContainer = styled.div`
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e0e0e0;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 0;
`;

const TableHeader = styled.thead`
  background: #1a3c34;
  color: white;
  position: sticky;
  top: 0;
  z-index: 10;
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
    border-right: none;
  }
  
  &:last-child {
    border-right: none;
  }
`;

const TableRow = styled.tr`
  border-bottom: 1px solid #eee;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:hover {
    background: #f9f9f9;
  }
`;

const RoomCell = styled.td`
  padding: 0.75rem 1rem;
  min-width: 140px;
  width: 140px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${props => props.isHovered ? '#f0f9f0' : 'white'};
  border-right: 1px solid #eee;
  
  &:hover {
    background: #f0f9f0;
  }
`;

const RoomName = styled.div`
  font-weight: 600;
  color: #1a3c34;
  font-size: 1.125rem;
  margin-bottom: 0.25rem;
`;

const RoomDetails = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
`;

const RoomCapacity = styled.span`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #666;
  font-size: 0.875rem;
`;

const FacilitiesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const FacilityTag = styled.span`
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  border: 1px solid #c8e6c9;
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
    if (props.disabled || props.past) return '#eeeeee'; 
    return '#c8e6c9'; 
  }};
  opacity: ${props => (props.disabled || props.past) ? 0.7 : 1};
  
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
    if (props.disabled || props.past) return '#9e9e9e';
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

const BookButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  min-width: 300px;
`;

const BookButton = styled.button`
  padding: 1rem 2.5rem;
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
  white-space: nowrap;
  
  &:hover:not(:disabled) {
    background: #2e7d32;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;

const LoadingMessage = styled.div`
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

// ===== MAIN COMPONENT =====
export default function PublicBookingGrid() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [rooms, setRooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [filterPax, setFilterPax] = useState("");
  const [allFacilities, setAllFacilities] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [hoveredRoom, setHoveredRoom] = useState(null);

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

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const clearSelection = () => {
    setSelectedRoomId(null);
    setSelectedSlots([]);
    setError("");
  };

  const handleFacilityClick = (facility) => {
    if (selectedFacilities.includes(facility)) {
      setSelectedFacilities(selectedFacilities.filter((sf) => sf !== facility));
    } else {
      setSelectedFacilities([...selectedFacilities, facility]);
    }
  };

  return (
    <Container>
      <Header>
        <Title>Meeting Room Booking</Title>
        <Subtitle>SMMTC - Universiti Utara Malaysia (UUM)</Subtitle>
      </Header>

      <FiltersContainer>
        <FilterRow>
          <FilterGroup>
            <FilterLabel>
              <Calendar size={16} />
              Date
            </FilterLabel>
            <DateInput
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <Users size={16} />
              Minimum Capacity
            </FilterLabel>
            <Input
              type="number"
              min="1"
              value={filterPax}
              onChange={(e) => setFilterPax(e.target.value)}
              placeholder="e.g.: 10"
            />
          </FilterGroup>
        </FilterRow>

        {allFacilities.length > 0 && (
          <FacilitiesContainer>
            <FilterLabel style={{ marginBottom: 0 }}>
              <Filter size={16} />
              Filter by Facilities:
            </FilterLabel>
            {allFacilities.map((f) => (
              <FacilityChip
                key={f}
                checked={selectedFacilities.includes(f)}
                onClick={() => handleFacilityClick(f)}
              >
                {selectedFacilities.includes(f) && <Check size={14} />}
                {f.toUpperCase()}
              </FacilityChip>
            ))}
          </FacilitiesContainer>
        )}
      </FiltersContainer>

      {loading ? (
        <LoadingMessage>
          <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}></div>
          Loading availability for {formatDate(date)}...
        </LoadingMessage>
      ) : (
        <>
          <div style={{ marginBottom: '1rem', color: '#666' }}>
            Showing availability for <strong>{formatDate(date)}</strong>
          </div>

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
              <LegendText>Disabled/Past Date</LegendText>
            </LegendItem>
          </LegendContainer>

          <GridContainer>
            <Table>
              <TableHeader>
                <tr>
                  <TableHeaderCell>Meeting Rooms</TableHeaderCell>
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
                {rooms
                  .filter((room) => {
                    const paxOk = filterPax ? room.capacity >= parseInt(filterPax) : true;
                    const facilityOk =
                      selectedFacilities.length === 0 ||
                      selectedFacilities.every((sf) =>
                        room.facilities?.includes(sf)
                      );
                    return paxOk && facilityOk;
                  })
                  .map((room) => {
                    const isPastDate = new Date(date) < new Date(new Date().toISOString().split("T")[0]);
                    
                    return (
                      <TableRow key={room.id}>
                        <RoomCell
                          onClick={() => navigate("/room-booking", { state: { roomId: room.id } })}
                          onMouseEnter={() => setHoveredRoom(room.id)}
                          onMouseLeave={() => setHoveredRoom(null)}
                          isHovered={hoveredRoom === room.id}
                        >
                          <RoomName>{room.name + " "}
                            {room.needs_approval && (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                fontSize: '0.75rem',
                                padding: '1px 5px',
                                borderRadius: '8px',
                                background: 'rgba(245,158,11,0.12)',
                                color: '#b45309',
                                border: '1px solid rgba(245,158,11,0.35)',
                                title: 'Approval Required',
                              }}>
                                Approval
                              </span>
                            )}
                          </RoomName>
                          <RoomDetails>
                            <RoomCapacity>
                              <Users size={14} />
                              {room.capacity} pax
                            </RoomCapacity>
                          </RoomDetails>
                          {room.facilities && room.facilities.length > 0 && (
                            <FacilitiesList>
                              {room.facilities.map((f) => (
                                <FacilityTag key={f}>{f.toUpperCase()}</FacilityTag>
                              ))}
                            </FacilitiesList>
                          )}
                        </RoomCell>

                        {timeSlots.map((slot) => {
                          const blocked = !room.is_active || isBlocked(room.id, slot.id);
                          const isSelected = selectedRoomId === room.id && selectedSlots.some((s) => s.id === slot.id);
                          const isOtherRoomDisabled = selectedRoomId && selectedRoomId !== room.id;
                          const clickable = !blocked && !isOtherRoomDisabled && !isPastDate;

                          return (
                            <TimeSlotCell
                              key={slot.id}
                              blocked={blocked}
                              selected={isSelected}
                              disabled={isOtherRoomDisabled}
                              past={isPastDate}
                              clickable={clickable}
                              onClick={() => clickable && handleSlotClick(room.id, slot)}
                            >
                              <SlotContent
                                blocked={blocked}
                                selected={isSelected}
                                disabled={isOtherRoomDisabled || isPastDate}
                              >
                                {blocked ? <X size={12} /> : isSelected ? <Check size={12} /> : ""}
                              </SlotContent>
                            </TimeSlotCell>
                          );
                        })}
                      </TableRow>
                    );
                  })}
              </tbody>
            </Table>
          </GridContainer>

          <ActionBar>
            <ErrorContainer>
              {error && (
                <ErrorMessage>
                  <AlertCircle size={16} />
                  {error}
                </ErrorMessage>
              )}
              
              {selectedRoomId && selectedSlots.length > 0 && (
                <SelectedInfo>
                  <span>
                    Selected: {rooms.find(r => r.id === selectedRoomId)?.name} • {selectedSlots.length} time slot{selectedSlots.length > 1 ? 's' : ''}
                  </span>
                  <ClearSelection onClick={clearSelection}>
                    Clear selection
                  </ClearSelection>
                </SelectedInfo>
              )}
            </ErrorContainer>

            <BookButtonContainer>
              <BookButton
                disabled={!selectedRoomId || selectedSlots.length === 0}
                onClick={handleBook}
              >
                <Check size={18} />
                {selectedSlots.length === 0
                  ? "Select Time Slots to Book"
                  : `Book Room (${selectedSlots.length} slot${selectedSlots.length > 1 ? 's' : ''})`}
              </BookButton>
            </BookButtonContainer>
          </ActionBar>
        </>
      )}
    </Container>
  );
}