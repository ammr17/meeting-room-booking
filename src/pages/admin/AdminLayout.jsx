import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Outlet, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Loader2, Shield } from "lucide-react";

// ===== STYLED COMPONENTS =====
// // DARK MODE
// const AdminTheme = styled.div`
//   --admin-bg: #0f172a;
//   --admin-card: #1e293b;
//   --admin-text: #f1f5f9;
//   --admin-text-secondary: #94a3b8;
//   --admin-border: #334155;
//   --admin-primary: #2e7d32;
//   --admin-primary-light: rgba(46, 125, 50, 0.1);
//   --admin-success: #22c55e;
//   --admin-warning: #f59e0b;
//   --admin-danger: #ef4444;
  
//   min-height: 100vh;
//   background: var(--admin-bg);
//   color: var(--admin-text);
//   font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
// `;
// LIGHT MODE
const AdminTheme = styled.div`
  --admin-bg: #f8fafc;           /* Light background */
  --admin-card: #ffffff;         /* White cards */
  --admin-text: #1e293b;         /* Dark text */
  --admin-text-secondary: #64748b; /* Medium gray text */
  --admin-border: #e2e8f0;       /* Light border */
  --admin-primary: #2e7d32;      /* Keep your green */
  --admin-primary-light: rgba(46, 125, 50, 0.1);
  --admin-success: #22c55e;
  --admin-warning: #f59e0b;
  --admin-danger: #ef4444;
  
  min-height: 100vh;
  background: var(--admin-bg);
  color: var(--admin-text);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 1.5rem;
`;

const LoadingSpinner = styled.div`
  width: 48px;
  height: 48px;
  border: 3px solid rgba(46, 125, 50, 0.1);
  border-top-color: var(--admin-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const LoadingText = styled.div`
  font-size: 0.875rem;
  color: var(--admin-text-secondary);
  text-align: center;
  max-width: 300px;
  line-height: 1.5;
`;

const LoadingCard = styled.div`
  background: var(--admin-card);
  border-radius: 12px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  border: 1px solid var(--admin-border);
`;

// ===== MAIN COMPONENT =====
export default function AdminLayout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkAdmin = async () => {
      try {
        // 1️⃣ Get session FIRST (important)
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session || !session.user) {
          if (mounted) {
            setLoading(false);
            navigate("/admin/login", { replace: true });
          }
          return;
        }

        // 2️⃣ Check admin table
        const { data: admin, error } = await supabase
          .from("admins")
          .select("id")
          .eq("user_id", session.user.id)
          .single();

        if (error || !admin) {
          await supabase.auth.signOut();
          if (mounted) {
            setLoading(false);
            navigate("/admin/login", { replace: true });
          }
          return;
        }

        // 3️⃣ Success
        if (mounted) {
          setIsAdmin(true);
          setLoading(false);
        }
      } catch (err) {
        console.error("Admin auth check failed:", err);
        if (mounted) {
          setLoading(false);
          navigate("/admin/login", { replace: true });
        }
      }
    };

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Show loading state
  if (loading) {
    return (
      <AdminTheme>
        <LoadingContainer>
          <LoadingCard>
            <LoadingSpinner />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={16} />
              <LoadingText>
                Verifying admin credentials...
              </LoadingText>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)' }}>
              Please wait while we verify your access
            </div>
          </LoadingCard>
        </LoadingContainer>
      </AdminTheme>
    );
  }

  // Extra safety
  if (!isAdmin) {
    return null;
  }

  return (
    <AdminTheme>
      <Outlet />
    </AdminTheme>
  );
}