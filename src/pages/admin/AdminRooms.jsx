import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  ArrowLeft,
  Plus,
  Building,
  Users,
  MapPin,
  Check,
  X,
  Edit2,
  Save,
  Power,
  PowerOff,
  Loader2,
  AlertCircle,
  Grid,
  RefreshCw,
  Upload,
  Image as ImageIcon,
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

const ActionBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--admin-card);
  border-radius: 12px;
  border: 1px solid var(--admin-border);
`;

const StatsCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid var(--admin-border);
  text-align: center;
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

const AddRoomButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--admin-primary);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #1b5e20;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: rgba(46, 125, 50, 0.1);
  border: 1px solid var(--admin-primary);
  border-radius: 8px;
  color: var(--admin-primary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: var(--admin-primary);
    color: white;
  }
`;

const AddRoomForm = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid var(--admin-border);
  border-left: 4px solid var(--admin-primary);
`;

const FormTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--admin-text);
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FormLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--admin-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const RequiredStar = styled.span`
  color: #ef4444;
  margin-left: 2px;
`;

const FormInput = styled.input`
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

const ImageUploadContainer = styled.div`
  grid-column: 1 / -1;
`;

const ImageUploadArea = styled.div`
  border: 2px dashed var(--admin-border);
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(233, 233, 233, 0.3);
  
  &:hover {
    border-color: var(--admin-primary);
    background: rgba(46, 125, 50, 0.05);
  }
  
  &.has-image {
    border-style: solid;
    border-color: var(--admin-primary);
  }
`;

const UploadIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(46, 125, 50, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: var(--admin-primary);
`;

const UploadText = styled.div`
  color: var(--admin-text);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const UploadSubtext = styled.div`
  color: var(--admin-text-secondary);
  font-size: 0.75rem;
`;

const ImagePreview = styled.div`
  margin-top: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(233, 233, 233, 0.3);
  padding: 1rem;
  border-radius: 8px;
`;

const PreviewImage = styled.img`
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--admin-border);
`;

const PreviewInfo = styled.div`
  flex: 1;
`;

const PreviewName = styled.div`
  font-size: 0.875rem;
  color: var(--admin-text);
  margin-bottom: 0.25rem;
`;

const PreviewSize = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
`;

const RemoveImageButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  border-radius: 6px;
  color: #ef4444;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #ef4444;
    color: white;
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
`;

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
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
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  border-radius: 8px;
  color: #ef4444;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #ef4444;
    color: white;
  }
`;

const RoomsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const RoomCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.isActive ? 'var(--admin-border)' : 'rgba(239, 68, 68, 0.3)'};
  border-left: 4px solid ${props => props.isActive ? 'var(--admin-primary)' : '#ef4444'};
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    border-color: ${props => props.isActive ? 'var(--admin-primary)' : '#ef4444'};
  }
`;

const RoomHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const RoomName = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--admin-text);
  margin-bottom: 0.25rem;
`;

const RoomStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => props.isActive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
  color: ${props => props.isActive ? '#22c55e' : '#ef4444'};
  border: 1px solid ${props => props.isActive ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
`;

const RoomDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--admin-text);
`;

const FacilitiesContainer = styled.div`
  margin-top: 0.5rem;
`;

const FacilitiesLabel = styled.div`
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FacilitiesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
`;

const FacilityTag = styled.span`
  background: rgba(46, 125, 50, 0.1);
  color: var(--admin-primary);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  border: 1px solid rgba(46, 125, 50, 0.2);
`;

const CardActions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
`;

const EditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid #3b82f6;
  border-radius: 6px;
  color: #3b82f6;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  
  &:hover {
    background: #3b82f6;
    color: white;
  }
`;

const ToggleButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  background: ${props => props.isActive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)'};
  border: 1px solid ${props => props.isActive ? '#ef4444' : '#22c55e'};
  border-radius: 6px;
  color: ${props => props.isActive ? '#ef4444' : '#22c55e'};
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  
  &:hover {
    background: ${props => props.isActive ? '#ef4444' : '#22c55e'};
    color: white;
  }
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

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--admin-text-secondary);
`;

const EditForm = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--admin-border);
  border-left: 4px solid #3b82f6;
`;

const EditActions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const SaveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  background: var(--admin-primary);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #1b5e20;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CancelEditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid #94a3b8;
  border-radius: 6px;
  color: #94a3b8;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #94a3b8;
    color: white;
  }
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

const ModalBody = styled.div`
  margin-bottom: 1.5rem;
`;

const ModalText = styled.p`
  color: var(--admin-text);
  line-height: 1.5;
  margin-bottom: 1rem;
`;

const ModalRoomInfo = styled.div`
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

const ModalActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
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
  background: var(--admin-primary);
  color: white;
  
  &:hover:not(:disabled) {
    background: #1b5e20;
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

const ModalCancelButton = styled(ConfirmButton)`
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid #94a3b8;
  color: #94a3b8;
  
  &:hover {
    background: #94a3b8;
    color: white;
  }
`;

// ===== MAIN COMPONENT =====
export default function AdminRooms() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterActive, setFilterActive] = useState("all");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Add Room modal
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: "",
    capacity: "",
    location: "",
    facilities: "",
    is_active: true,
    needs_approval: true,
  });

  // Edit room
  const [editingId, setEditingId] = useState(null);
  const [editRoom, setEditRoom] = useState({});
  const [saving, setSaving] = useState(false);

  // Modal states
  const [toggleModalOpen, setToggleModalOpen] = useState(false);
  const [confirmAddModalOpen, setConfirmAddModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [toggleAction, setToggleAction] = useState(""); // 'activate' or 'deactivate'
  const [addingRoom, setAddingRoom] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    const { data } = await supabase.from("rooms").select("*").order("name");
    if (data) setRooms(data);
    setLoading(false);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  // Upload Room Image to Storage
  const uploadRoomImage = async (file) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error } = await supabase.storage
      .from("room-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("room-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const validateRoomForm = () => {
    if (!newRoom.name || !newRoom.capacity || !newRoom.location) {
      alert("Please fill in all required fields.");
      return false;
    }
    if (isNaN(newRoom.capacity) || parseInt(newRoom.capacity) <= 0) {
      alert("Please enter a valid capacity number greater than 0.");
      return false;
    }
    return true;
  };

  const handleAddRoomClick = () => {
    if (validateRoomForm()) {
      setConfirmAddModalOpen(true);
    }
  };

  const handleAddRoom = async () => {
    setAddingRoom(true);
    setConfirmAddModalOpen(false);

    let imageURL = null;

    if (imageFile) {
      try {
        imageURL = await uploadRoomImage(imageFile);
      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Failed to upload image. Please try again.");
        setAddingRoom(false);
        return;
      }
    }

    try {
      const { error } = await supabase.from("rooms").insert([
        {
          name: newRoom.name,
          capacity: parseInt(newRoom.capacity),
          location: newRoom.location,
          facilities: newRoom.facilities
            ? newRoom.facilities.split(",").map((f) => f.trim().toLowerCase()).filter(f => f)
            : [],
          is_active: newRoom.is_active,
          needs_approval: newRoom.needs_approval,
          image_url: imageURL,
        },
      ]);

      if (!error) {
    setNewRoom({ name: "", capacity: "", location: "", facilities: "", is_active: true, needs_approval: true });
        setImageFile(null);
        setImagePreview(null);
        setShowAddForm(false);
        fetchRooms();
      } else {
        alert("Failed to add room: " + error.message);
      }
    } catch (error) {
      console.error("Error adding room:", error);
      alert("Failed to add room. Please try again.");
    } finally {
      setAddingRoom(false);
    }
  };

  const handleUpdateRoom = async (id) => {
    if (!editRoom.name || !editRoom.capacity || !editRoom.location) {
      alert("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase
        .from("rooms")
        .update({
          name: editRoom.name,
          capacity: parseInt(editRoom.capacity),
          location: editRoom.location,
          facilities: editRoom.facilities
            ? editRoom.facilities.split(",").map((f) => f.trim().toLowerCase()).filter(f => f)
            : [],
          is_active: editRoom.is_active,
          needs_approval: editRoom.needs_approval,
        })
        .eq("id", id);

      if (!error) {
        setEditingId(null);
        fetchRooms();
      } else {
        alert("Failed to update room: " + error.message);
      }
    } catch (error) {
      console.error("Error updating room:", error);
      alert("Failed to update room. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleClick = (room) => {
    setSelectedRoom(room);
    setToggleAction(room.is_active ? "deactivate" : "activate");
    setToggleModalOpen(true);
  };

  const toggleActive = async () => {
    try {
      await supabase
        .from("rooms")
        .update({ is_active: !selectedRoom.is_active })
        .eq("id", selectedRoom.id);
      
      fetchRooms();
      setToggleModalOpen(false);
    } catch (error) {
      console.error("Error toggling room status:", error);
      alert("Failed to update room status. Please try again.");
      setToggleModalOpen(false);
    }
  };

  const filteredRooms = rooms.filter(room => {
    if (filterActive === "all") return true;
    if (filterActive === "active") return room.is_active;
    if (filterActive === "inactive") return !room.is_active;
    return true;
  });

  const activeRooms = rooms.filter(r => r.is_active).length;
  const inactiveRooms = rooms.filter(r => !r.is_active).length;
  const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);

  const resetAddForm = () => {
    setNewRoom({ name: "", capacity: "", location: "", facilities: "", is_active: true });
    setImageFile(null);
    setImagePreview(null);
    setShowAddForm(false);
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <LoadingSpinner />
          <div style={{ color: 'var(--admin-text-secondary)' }}>
            Loading rooms...
          </div>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate("/admin")}>
          <ArrowLeft size={16} />
          Back to Dashboard
        </BackButton>
        <Title>
          <Building size={24} />
          Manage Rooms
        </Title>
        <Subtitle>
          Add, edit, or deactivate meeting rooms in the system
        </Subtitle>
      </Header>

      <StatsCards>
        <StatCard>
          <StatValue>{rooms.length}</StatValue>
          <StatLabel>Total Rooms</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{activeRooms}</StatValue>
          <StatLabel>Active Rooms</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{inactiveRooms}</StatValue>
          <StatLabel>Inactive Rooms</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{totalCapacity}</StatValue>
          <StatLabel>Total Capacity</StatLabel>
        </StatCard>
      </StatsCards>

      <ActionBar>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(233, 233, 233, 0.5)',
              border: '1px solid var(--admin-border)',
              borderRadius: '8px',
              color: 'var(--admin-text)',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Rooms</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <div style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>
            Showing {filteredRooms.length} rooms
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <RefreshButton onClick={fetchRooms}>
            <RefreshCw size={16} />
            Refresh
          </RefreshButton>
          <AddRoomButton onClick={() => setShowAddForm(true)}>
            <Plus size={16} />
            Add New Room
          </AddRoomButton>
        </div>
      </ActionBar>

      {showAddForm && (
        <AddRoomForm>
          <FormTitle>
            <Plus size={18} />
            Add New Meeting Room
          </FormTitle>
          
          <FormGrid>
            <FormGroup>
              <FormLabel>
                <Building size={14} />
                Room Name <RequiredStar>*</RequiredStar>
              </FormLabel>
              <FormInput
                type="text"
                placeholder="e.g., Conference Room A"
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>
                <Users size={14} />
                Capacity <RequiredStar>*</RequiredStar>
              </FormLabel>
              <FormInput
                type="number"
                min="1"
                placeholder="e.g., 10"
                value={newRoom.capacity}
                onChange={(e) => setNewRoom({ ...newRoom, capacity: e.target.value })}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>
                <MapPin size={14} />
                Location <RequiredStar>*</RequiredStar>
              </FormLabel>
              <FormInput
                type="text"
                placeholder="e.g., Block A, Level 3"
                value={newRoom.location}
                onChange={(e) => setNewRoom({ ...newRoom, location: e.target.value })}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>
                <Grid size={14} />
                Facilities (Optional)
              </FormLabel>
              <FormInput
                type="text"
                placeholder="e.g., projector, whiteboard"
                value={newRoom.facilities}
                onChange={(e) => setNewRoom({ ...newRoom, facilities: e.target.value })}
              />
            </FormGroup>

            <ImageUploadContainer>
              <FormLabel>
                <ImageIcon size={14} />
                Room Image (Optional)
              </FormLabel>
              <input
                type="file"
                id="room-image"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <ImageUploadArea
                className={imageFile ? 'has-image' : ''}
                onClick={() => document.getElementById('room-image').click()}
              >
                {!imageFile ? (
                  <>
                    <UploadIcon>
                      <Upload size={24} />
                    </UploadIcon>
                    <UploadText>Click to upload room image</UploadText>
                    <UploadSubtext>JPG, PNG up to 5MB</UploadSubtext>
                  </>
                ) : (
                  <>
                    <UploadIcon>
                      <ImageIcon size={24} />
                    </UploadIcon>
                    <UploadText>Click to change image</UploadText>
                    <UploadSubtext>Current: {imageFile.name}</UploadSubtext>
                  </>
                )}
              </ImageUploadArea>
              
              {imageFile && (
                <ImagePreview>
                  <PreviewImage src={imagePreview} alt="Preview" />
                  <PreviewInfo>
                    <PreviewName>{imageFile.name}</PreviewName>
                    <PreviewSize>{(imageFile.size / 1024 / 1024).toFixed(2)} MB</PreviewSize>
                  </PreviewInfo>
                  <RemoveImageButton onClick={removeImage}>
                    <X size={14} />
                    Remove
                  </RemoveImageButton>
                </ImagePreview>
              )}
            </ImageUploadContainer>
          </FormGrid>

          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="is_active"
              checked={newRoom.is_active}
              onChange={(e) => setNewRoom({ ...newRoom, is_active: e.target.checked })}
            />
            <FormLabel htmlFor="is_active" style={{ marginBottom: 0 }}>
              Active for booking
            </FormLabel>
          </CheckboxGroup>

          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              id="needs_approval"
              checked={newRoom.needs_approval}
              onChange={(e) => setNewRoom({ ...newRoom, needs_approval: e.target.checked })}
            />
            <FormLabel htmlFor="needs_approval" style={{ marginBottom: 0 }}>
              Requires admin approval
            </FormLabel>
          </CheckboxGroup>

          <FormActions>
            <SubmitButton onClick={handleAddRoomClick} disabled={addingRoom}>
              {addingRoom ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Add Room
                </>
              )}
            </SubmitButton>
            <CancelButton onClick={resetAddForm}>
              <X size={16} />
              Cancel
            </CancelButton>
          </FormActions>
        </AddRoomForm>
      )}

      {filteredRooms.length === 0 ? (
        <EmptyState>
          <AlertCircle size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
          <div style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--admin-text)' }}>
            No rooms found
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>
            {filterActive !== 'all' ? 'Try changing your filter' : 'Add a new room to get started'}
          </div>
        </EmptyState>
      ) : (
        <RoomsGrid>
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} isActive={room.is_active}>
              {editingId === room.id ? (
                <EditForm>
                  <FormGrid>
                    <FormGroup>
                      <FormLabel>Room Name</FormLabel>
                      <FormInput
                        type="text"
                        value={editRoom.name}
                        onChange={(e) => setEditRoom({ ...editRoom, name: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Capacity</FormLabel>
                      <FormInput
                        type="number"
                        value={editRoom.capacity}
                        onChange={(e) => setEditRoom({ ...editRoom, capacity: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Location</FormLabel>
                      <FormInput
                        type="text"
                        value={editRoom.location}
                        onChange={(e) => setEditRoom({ ...editRoom, location: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Facilities</FormLabel>
                      <FormInput
                        type="text"
                        value={editRoom.facilities}
                        onChange={(e) => setEditRoom({ ...editRoom, facilities: e.target.value })}
                        placeholder="comma separated"
                      />
                    </FormGroup>
                  </FormGrid>
                  
                  <CheckboxGroup>
                    <Checkbox
                      type="checkbox"
                      checked={editRoom.is_active}
                      onChange={(e) => setEditRoom({ ...editRoom, is_active: e.target.checked })}
                    />
                    <FormLabel style={{ marginBottom: 0 }}>
                      Active for booking
                    </FormLabel>
                  </CheckboxGroup>

                  <CheckboxGroup style={{ marginTop: '0.5rem' }}>
                    <Checkbox
                      type="checkbox"
                      checked={editRoom.needs_approval ?? true}
                      onChange={(e) => setEditRoom({ ...editRoom, needs_approval: e.target.checked })}
                    />
                    <FormLabel style={{ marginBottom: 0 }}>
                      Requires admin approval
                    </FormLabel>
                  </CheckboxGroup>

                  <EditActions>
                    <SaveButton onClick={() => handleUpdateRoom(room.id)} disabled={saving}>
                      {saving ? <Loader2 size={14} className="spin" /> : <Save size={14} />}
                      {saving ? 'Saving...' : 'Save Changes'}
                    </SaveButton>
                    <CancelEditButton onClick={() => setEditingId(null)}>
                      <X size={14} />
                      Cancel
                    </CancelEditButton>
                  </EditActions>
                </EditForm>
              ) : (
                <>
                  <RoomHeader>
                    <div>
                      <RoomName>{room.name}</RoomName>
                      <RoomStatus isActive={room.is_active}>
                        {room.is_active ? (
                          <>
                            <Check size={12} />
                            Active
                          </>
                        ) : (
                          <>
                            <X size={12} />
                            Inactive
                          </>
                        )}
                      </RoomStatus>
                      {room.needs_approval && (
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginTop: '4px',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.7rem',
                          fontWeight: '500',
                          background: 'rgba(245,158,11,0.1)',
                          color: '#f59e0b',
                          border: '1px solid rgba(245,158,11,0.3)',
                        }}>
                          Approval Required
                        </div>
                      )}
                    </div>
                  </RoomHeader>

                  <RoomDetails>
                    <DetailItem>
                      <Users size={14} />
                      {room.capacity} person capacity
                    </DetailItem>
                    <DetailItem>
                      <MapPin size={14} />
                      {room.location}
                    </DetailItem>
                    {room.image_url && (
                      <DetailItem>
                        <ImageIcon size={14} />
                        Has image
                      </DetailItem>
                    )}
                  </RoomDetails>

                  {room.facilities && room.facilities.length > 0 && (
                    <FacilitiesContainer>
                      <FacilitiesLabel>Facilities</FacilitiesLabel>
                      <FacilitiesList>
                        {room.facilities.map((facility, index) => (
                          <FacilityTag key={index}>
                            {facility}
                          </FacilityTag>
                        ))}
                      </FacilitiesList>
                    </FacilitiesContainer>
                  )}

                  <CardActions>
                    <EditButton onClick={() => {
                      setEditingId(room.id);
                      setEditRoom({
                        name: room.name,
                        capacity: room.capacity,
                        location: room.location,
                        facilities: room.facilities?.join(", "),
                        is_active: room.is_active,
                        needs_approval: room.needs_approval ?? true,
                      });
                    }}>
                      <Edit2 size={14} />
                      Edit
                    </EditButton>
                    
                    <ToggleButton
                      isActive={room.is_active}
                      onClick={() => handleToggleClick(room)}
                    >
                      {room.is_active ? (
                        <>
                          <PowerOff size={14} />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <Power size={14} />
                          Activate
                        </>
                      )}
                    </ToggleButton>
                  </CardActions>
                </>
              )}
            </RoomCard>
          ))}
        </RoomsGrid>
      )}

      {/* Toggle Active/Inactive Modal */}
      {toggleModalOpen && selectedRoom && (
        <ModalOverlay onClick={() => setToggleModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                {toggleAction === 'activate' ? (
                  <>
                    <Power size={20} />
                    Activate Room
                  </>
                ) : (
                  <>
                    <PowerOff size={20} />
                    Deactivate Room
                  </>
                )}
              </ModalTitle>
              <CloseButton onClick={() => setToggleModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>

            <ModalBody>
              <ModalText>
                {toggleAction === 'activate' 
                  ? `Are you sure you want to activate "${selectedRoom.name}"? This room will appear in public booking.`
                  : `Are you sure you want to deactivate "${selectedRoom.name}"? Deactivated rooms won't appear in public booking.`
                }
              </ModalText>
              
              <ModalRoomInfo>
                <InfoRow>
                  <InfoLabel>Room Name:</InfoLabel>
                  <InfoValue>{selectedRoom.name}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Capacity:</InfoLabel>
                  <InfoValue>{selectedRoom.capacity} people</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Location:</InfoLabel>
                  <InfoValue>{selectedRoom.location}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Current Status:</InfoLabel>
                  <InfoValue style={{
                    color: selectedRoom.is_active ? '#22c55e' : '#ef4444',
                    fontWeight: '600'
                  }}>
                    {selectedRoom.is_active ? 'Active' : 'Inactive'}
                  </InfoValue>
                </InfoRow>
              </ModalRoomInfo>
            </ModalBody>

            <ModalActions>
              <ModalCancelButton onClick={() => setToggleModalOpen(false)}>
                Cancel
              </ModalCancelButton>
              {toggleAction === 'activate' ? (
                <ConfirmApproveButton onClick={toggleActive}>
                  <Power size={16} />
                  Activate Room
                </ConfirmApproveButton>
              ) : (
                <ConfirmRejectButton onClick={toggleActive}>
                  <PowerOff size={16} />
                  Deactivate Room
                </ConfirmRejectButton>
              )}
            </ModalActions>
          </ModalContent>
        </ModalOverlay>
      )}

      {/* Confirm Add Room Modal */}
      {confirmAddModalOpen && (
        <ModalOverlay onClick={() => setConfirmAddModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                <Plus size={20} />
                Add New Room
              </ModalTitle>
              <CloseButton onClick={() => setConfirmAddModalOpen(false)}>
                <X size={20} />
              </CloseButton>
            </ModalHeader>

            <ModalBody>
              <ModalText>
                Please review the room details before adding it to the system.
              </ModalText>
              
              <ModalRoomInfo>
                <InfoRow>
                  <InfoLabel>Room Name:</InfoLabel>
                  <InfoValue>{newRoom.name}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Capacity:</InfoLabel>
                  <InfoValue>{newRoom.capacity} people</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Location:</InfoLabel>
                  <InfoValue>{newRoom.location}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Facilities:</InfoLabel>
                  <InfoValue>{newRoom.facilities || 'None'}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Image:</InfoLabel>
                  <InfoValue>{imageFile ? 'Yes' : 'No'}</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Status:</InfoLabel>
                  <InfoValue style={{
                    color: newRoom.is_active ? '#22c55e' : '#ef4444',
                    fontWeight: '600'
                  }}>
                    {newRoom.is_active ? 'Active' : 'Inactive'}
                  </InfoValue>
                </InfoRow>
              </ModalRoomInfo>
            </ModalBody>

            <ModalActions>
              <ModalCancelButton onClick={() => setConfirmAddModalOpen(false)}>
                Cancel
              </ModalCancelButton>
              <ConfirmApproveButton onClick={handleAddRoom} disabled={addingRoom}>
                {addingRoom ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Add Room
                  </>
                )}
              </ConfirmApproveButton>
            </ModalActions>
          </ModalContent>
        </ModalOverlay>
      )}

      <style jsx="true">{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </Container>
  );
}