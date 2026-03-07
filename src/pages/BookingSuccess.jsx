import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  Users, 
  User, 
  Mail, 
  Building, 
  Home,
  Shield,
  AlertCircle
} from "lucide-react";

// ===== STYLED COMPONENTS =====
const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  text-align: center;
`;

const SuccessHeader = styled.div`
  margin-bottom: 2rem;
`;

const SuccessIcon = styled.div`
  width: 80px;
  height: 80px;
  background: #e8f5e9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: #2e7d32;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
`;

const SuccessCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8f5e9;
  text-align: left;
`;

const RoomSection = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #eee;
  
  @media (max-width: 640px) {
    flex-direction: column;
  }
`;

const RoomImage = styled.div`
  width: 200px;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  @media (max-width: 640px) {
    width: 100%;
    height: 180px;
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
  font-size: 0.875rem;
  
  svg {
    margin-bottom: 0.5rem;
    opacity: 0.5;
  }
`;

const RoomInfo = styled.div`
  flex: 1;
`;

const RoomName = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const RoomCapacity = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  margin-bottom: 1rem;
  font-size: 0.875rem;
`;

const FacilitiesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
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

const BookingDetailsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const DetailCard = styled.div`
  padding: 1.25rem;
  background: #f8fdf8;
  border-radius: 12px;
  border: 1px solid #e8f5e9;
  text-align: left;
`;

const DetailLabel = styled.div`
  font-size: 0.75rem;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DetailValue = styled.div`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.25rem;
`;

const DetailSubtext = styled.div`
  font-size: 0.875rem;
  color: #888;
  margin-top: 0.5rem;
`;

const UserInfoSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const UserInfoCard = styled.div`
  padding: 1.25rem;
  background: #f8fdf8;
  border-radius: 12px;
  border: 1px solid #e8f5e9;
  text-align: left;
`;

const StatusCard = styled.div`
  background: linear-gradient(135deg, #e8f5e9, #d1e5d1);
  border-radius: 12px;
  padding: 1.5rem;
  margin: 2rem 0;
  text-align: center;
  border: 1px solid #a5d6a7;
`;

const StatusTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const StatusText = styled.p`
  color: #2e7d32;
  font-weight: 500;
  margin-bottom: 0.5rem;
  line-height: 1.5;
`;

const ActionButton = styled.button`
  padding: 1rem 2.5rem;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  background: #1a3c34;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin: 0 auto;
  
  &:hover {
    background: #2e7d32;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }
`;

const ErrorContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// ===== MAIN COMPONENT =====
export default function BookingSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.room || !state.date || !state.slots) {
    return (
      <Container>
        <ErrorContainer>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '0.5rem',
            color: '#d32f2f',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={24} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>No Booking Data Found</h2>
          </div>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            Please make a booking first to view this page.
          </p>
          <ActionButton onClick={() => navigate("/")}>
            <Home size={18} />
            Back to Booking System
          </ActionButton>
        </ErrorContainer>
      </Container>
    );
  }

  const { room, date, slots, name, email, department, staffNumber, purpose, cancelToken, combinedLabel, detailedSlots, needsApproval } = state;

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

  const timeLabel = combinedLabel || `${startTime} - ${endTime}`;
  const slotsList = detailedSlots || slots.map((s) => s.label).join(", ");
  const isAutoApproved = needsApproval === false || needsApproval === "false";

  return (
    <Container>
      <SuccessHeader>
        <SuccessIcon>
          <CheckCircle size={48} />
        </SuccessIcon>
        <Title>Booking Submitted Successfully!</Title>
        <Subtitle>Your meeting room booking request has been received</Subtitle>
        <p style={{ color: '#666', fontSize: '0.875rem' }}>
          Booking Reference: {cancelToken ? cancelToken.toUpperCase() : 'N/A'}
        </p>
      </SuccessHeader>

      <SuccessCard>
        <RoomSection>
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
                <span>No Image Available</span>
              </NoImage>
            )}
          </RoomImage>
          
          <RoomInfo>
            <RoomName>{room.name}</RoomName>
            <RoomCapacity>
              <Users size={16} />
              {room.capacity} person capacity
            </RoomCapacity>
            
            {room.facilities && room.facilities.length > 0 && (
              <>
                <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>
                  Facilities:
                </div>
                <FacilitiesList>
                  {room.facilities.map((f) => (
                    <FacilityTag key={f}>{f.toUpperCase()}</FacilityTag>
                  ))}
                </FacilitiesList>
              </>
            )}
          </RoomInfo>
        </RoomSection>

        <BookingDetailsGrid>
          <DetailCard>
            <DetailLabel>
              <Calendar size={14} />
              Date
            </DetailLabel>
            <DetailValue>{formatDate(date)}</DetailValue>
          </DetailCard>

          <DetailCard>
            <DetailLabel>
              <Clock size={14} />
              Time Slot
            </DetailLabel>
            <DetailValue>{timeLabel}</DetailValue>
            <DetailSubtext>{slotsList}</DetailSubtext>
          </DetailCard>

          <DetailCard>
            <DetailLabel>
              <Clock size={14} />
              Duration
            </DetailLabel>
            <DetailValue>
              {slots.length * 30} min{slots.length > 1 ? 's' : ''}
            </DetailValue>
          </DetailCard>
        </BookingDetailsGrid>

        <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '1rem' }}>
          Booker Information:
        </div>

        <UserInfoSection>
          <UserInfoCard>
            <DetailLabel>
              <Building size={14} />
              Purpose
            </DetailLabel>
            <DetailValue style={{ fontSize: '1rem' }}>{purpose || 'N/A'}</DetailValue>
          </UserInfoCard>

          <UserInfoCard>
            <DetailLabel>
              <User size={14} />
              Staff / Student ID
            </DetailLabel>
            <DetailValue style={{ fontSize: '1rem' }}>{staffNumber || 'N/A'}</DetailValue>
          </UserInfoCard>

          <UserInfoCard>
            <DetailLabel>
              <User size={14} />
              Name
            </DetailLabel>
            <DetailValue style={{ fontSize: '1rem' }}>{name}</DetailValue>
          </UserInfoCard>

          <UserInfoCard>
            <DetailLabel>
              <Mail size={14} />
              Email
            </DetailLabel>
            <DetailValue style={{ fontSize: '1rem' }}>{email}</DetailValue>
          </UserInfoCard>

          <UserInfoCard>
            <DetailLabel>
              <Building size={14} />
              Department
            </DetailLabel>
            <DetailValue style={{ fontSize: '1rem' }}>{department || 'N/A'}</DetailValue>
          </UserInfoCard>
        </UserInfoSection>
      </SuccessCard>

      <StatusCard>
        <StatusTitle>
          <Shield size={20} />
          Booking Status
        </StatusTitle>
        {isAutoApproved ? (
          <>
            <StatusText>
              Your booking is <strong>confirmed and approved</strong>!
            </StatusText>
            <StatusText>
              It has been added to the <strong>SMMTC Shared Calendar</strong>. You may refer to the shared calendar portal to view all bookings.
            </StatusText>
            <StatusText style={{ fontSize: '0.875rem', marginTop: '1rem' }}>
              A confirmation email has been sent to <strong>{email}</strong>.
            </StatusText>
          </>
        ) : (
          <>
            <StatusText>
              Your booking is now <strong>pending approval</strong> from the facility administrator.
            </StatusText>
            <StatusText>
              The administrator will review and approve/reject your booking within <strong>5 working days</strong>.
            </StatusText>
            <StatusText style={{ fontSize: '0.875rem', marginTop: '1rem' }}>
              You will receive an email notification once your booking status is updated.
            </StatusText>
          </>
        )}
      </StatusCard>

      <div style={{ marginTop: '2rem' }}>
        <ActionButton onClick={() => navigate("/")}>
          <Home size={18} />
          Back to Booking System
        </ActionButton>
        <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '1rem' }}>
          Need to make another booking? Return to the main page.
        </p>
      </div>

      {cancelToken && (
        <div style={{ 
          fontSize: '0.75rem', 
          color: '#888', 
          marginTop: '2rem', 
          paddingTop: '1rem',
          borderTop: '1px solid #eee'
        }}>
          <strong>Booking Reference:</strong> {cancelToken.toUpperCase()}
          <div style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>
            Keep this reference for any inquiries about your booking.
          </div>
        </div>
      )}
    </Container>
  );
}