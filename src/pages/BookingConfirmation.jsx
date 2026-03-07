import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { 
  ArrowLeft, 
  Check, 
  Calendar, 
  Clock, 
  Users, 
  User, 
  Mail, 
  Building, 
  AlertCircle,
  ShieldCheck,
  Image as ImageIcon
} from "lucide-react";

// ===== STYLED COMPONENTS =====
const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 1rem;
`;

const BookingSummaryCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  border: 1px solid #e8f5e9;
`;

const RoomHeader = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
`;

const RoomImage = styled.div`
  width: 180px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e0e0e0;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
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
  }
`;

const RoomInfo = styled.div`
  flex: 1;
`;

const RoomName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 0.5rem;
`;

const RoomDetails = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  color: #666;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

const BookingDetailsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
`;

const DetailCard = styled.div`
  padding: 1rem;
  background: #f8fdf8;
  border-radius: 8px;
  border: 1px solid #e8f5e9;
`;

const DetailLabel = styled.div`
  font-size: 0.75rem;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DetailValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #1a3c34;
`;

const FormSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

const FormTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Input = styled.input`
  width: 95%;
  padding: 0.875rem 1rem;
  border: 1.5px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #2e7d32;
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
  
  &::placeholder {
    color: #999;
  }
`;

const TermsCard = styled.div`
  background: #f8fdf8;
  border: 1.5px solid #e8f5e9;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
`;

const TermsTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1a3c34;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const TermsList = styled.ol`
  margin: 0;
  padding-left: 1.5rem;
  color: #555;
  font-size: 0.875rem;
  line-height: 1.5;
  
  li {
    margin-bottom: 0.75rem;
  }
`;

const AgreementCheckbox = styled.div`
  margin-top: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1.5px solid ${props => props.checked ? '#2e7d32' : '#e0e0e0'};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #2e7d32;
    background: #f8fdf8;
  }
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #333;
  line-height: 1.5;
`;

const CustomCheckbox = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid ${props => props.checked ? '#2e7d32' : '#ddd'};
  border-radius: 4px;
  background: ${props => props.checked ? '#2e7d32' : 'white'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  transition: all 0.2s ease;
  
  svg {
    color: white;
    stroke-width: 3;
  }
`;

const ActionBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
`;

const BackButton = styled.button`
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

const ConfirmButton = styled.button`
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

const LoadingButton = styled.button`
  padding: 0.875rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  background: #2e7d32;
  border: none;
  border-radius: 8px;
  cursor: wait;
  opacity: 0.8;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;

const ErrorMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #d32f2f;
  background: #ffebee;
  padding: 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  border: 1px solid #ffcdd2;
  margin-bottom: 1rem;
`;

const RequiredStar = styled.span`
  color: #d32f2f;
  margin-left: 2px;
`;

const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// ===== MAIN COMPONENT =====
export default function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get data passed via state from booking grid page
  const { room, date, selectedSlots } = location.state || {};

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [staffNumber, setStaffNumber] = useState("");
  const [purpose, setPurpose] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  if (!room || !date || !selectedSlots || selectedSlots.length === 0) {
    return (
      <Container style={{ textAlign: "center" }}>
        <ErrorMessage>
          <AlertCircle size={18} />
          No booking data found. Please select time slots first.
        </ErrorMessage>
        <BackButton onClick={() => navigate("/")} style={{ marginTop: "1rem" }}>
          <ArrowLeft size={18} />
          Back to Booking Grid
        </BackButton>
      </Container>
    );
  }

  // Sort selected slots by start_time
  const sortedSlots = [...selectedSlots].sort((a, b) =>
    a.start_time.localeCompare(b.start_time)
  );

  const combinedLabel = `${sortedSlots[0].start_time.slice(0, 5)} - ${
    sortedSlots[sortedSlots.length - 1].end_time.slice(0, 5)
  }`;

  const detailedSlots = sortedSlots.map((s) => s.label).join(", ");

  const handleBook = async () => {
    if (!purpose || !staffNumber || !name || !email) {
        alert("Please fill in all required fields.");
        return;
    }

    if (!agreed) {
      alert("You must agree to the Terms & Conditions to proceed.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-booking`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            room_id: room.id,
            date,
            slot_ids: sortedSlots.map((s) => s.id),
            name,
            email,
            department,
            staff_number: staffNumber,
            purpose,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        const cancelToken = data.cancelToken;
        const needsApproval = data.needsApproval;

        // emailType differs: auto-approved rooms fire "submitted" which triggers confirmed email + ICS to admin
        // approval-needed rooms fire "submitted" which triggers pending email only
        try {
          await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              emailType: "submitted",
              cancelToken,
            }),
          });
        } catch (err) {
          console.error("Failed to send booking email:", err);
        }
        
        navigate("/success", {
          state: {
            room,
            date,
            slots: sortedSlots,
            combinedLabel,
            detailedSlots,
            name,
            email,
            department,
            staffNumber,
            purpose,
            cancelToken: data.cancelToken,
            needsApproval,
          },
        });
      } else {
        alert("Booking failed: " + (data.error || "Unknown error. Please try again."));
      }
    } catch (err) {
      console.error(err);
      alert("Booking failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Header>
        <Title>Confirm Your Booking</Title>
        <Subtitle>Review your booking details and provide your information</Subtitle>
      </Header>

      <BookingSummaryCard>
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
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                      </svg>
                      <span style="font-size: 0.75rem; margin-top: 0.5rem;">No Image</span>
                    </div>
                  `;
                }}
              />
            ) : (
              <NoImage>
                <ImageIcon size={24} />
                <span style={{ fontSize: '0.75rem' }}>No Image Available</span>
              </NoImage>
            )}
          </RoomImage>
          
          <RoomInfo>
            <RoomName>{room.name}</RoomName>
            <RoomDetails>
              <DetailItem>
                <Users size={14} />
                {room.capacity} pax capacity
              </DetailItem>
            </RoomDetails>
            
            {room.facilities && room.facilities.length > 0 && (
              <FacilitiesList>
                {room.facilities.map((f) => (
                  <FacilityTag key={f}>{f.toUpperCase()}</FacilityTag>
                ))}
              </FacilitiesList>
            )}
          </RoomInfo>
        </RoomHeader>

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
            <DetailValue>{combinedLabel}</DetailValue>
            <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.25rem' }}>
              {detailedSlots}
            </div>
          </DetailCard>

          <DetailCard>
            <DetailLabel>
              <Clock size={14} />
              Duration
            </DetailLabel>
            <DetailValue>
              {selectedSlots.length * 30} min{selectedSlots.length > 1 ? 's' : ''}
            </DetailValue>
          </DetailCard>
        </BookingDetailsGrid>
      </BookingSummaryCard>

      <FormSection>
        <FormTitle>
          <User size={18} />
          Your Information
        </FormTitle>

        <FormGroup>
          <Label>
            <Building size={14} />
            Purpose of Booking <RequiredStar>*</RequiredStar>
          </Label>
          <Input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g. Paper Review"
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <User size={14} />
            Staff ID <RequiredStar>*</RequiredStar>
          </Label>
          <Input
            type="text"
            value={staffNumber}
            onChange={(e) => setStaffNumber(e.target.value)}
            placeholder="e.g., 901234"
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <User size={14} />
            Full Name <RequiredStar>*</RequiredStar>
          </Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ali bin Abu"
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <Mail size={14} />
            Email <RequiredStar>*</RequiredStar>
          </Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. ali@uum.edu.my"
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <Building size={14} />
            Department/Unit
            <span style={{ fontSize: '0.75rem', color: '#888', marginLeft: '4px', fontWeight: 'normal' }}>(Optional)</span>
          </Label>
          <Input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Multimedia"
          />
        </FormGroup>
      </FormSection>

      <TermsCard>
        <TermsTitle>
          <ShieldCheck size={18} />
          Terms & Conditions
        </TermsTitle>
        
        <TermsList>
          <li>
            Users should use the facilities & equipment with care. No facilities or
            equipment are to be removed from the designated rooms.
          </li>
          <li>Users are subjected to the UUM Rules & Regulations.</li>
          <li>
            Users must make sure the rooms are clean and not to leave any rubbish in
            the rooms.
          </li>
          <li>
            Booking confirmation is subject to availability and approval by the 
            facility management.
          </li>
          <li>
            Cancellations must be made at least 2 hours before the scheduled time.
          </li>
        </TermsList>

        <AgreementCheckbox 
          checked={agreed}
          onClick={() => setAgreed(!agreed)}
        >
          <CheckboxLabel>
            <CustomCheckbox checked={agreed}>
              {agreed && <Check size={14} />}
            </CustomCheckbox>
            <div>
              <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                I agree to the Terms & Conditions
              </div>
              <div style={{ color: '#666', fontSize: '0.75rem' }}>
                By confirming, I acknowledge that I have read and accepted all terms above,
                and confirm that I am a UUM staff member or student.
              </div>
            </div>
          </CheckboxLabel>
        </AgreementCheckbox>
      </TermsCard>

      <ActionBar>
        <BackButton onClick={() => navigate("/")}>
          <ArrowLeft size={18} />
          Back
        </BackButton>

        {loading ? (
          <LoadingButton disabled>
            <div className="spinner" style={{
              width: '16px',
              height: '16px',
              border: '2px solid rgba(255,255,255,0.3)',
              borderTopColor: 'white',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            Processing...
          </LoadingButton>
        ) : (
          <ConfirmButton
            disabled={!agreed || loading}
            onClick={handleBook}
          >
            <Check size={18} />
            Confirm Booking
          </ConfirmButton>
        )}
      </ActionBar>

      <style jsx="true">{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
}