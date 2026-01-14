import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Lock, Mail, Shield, Building } from "lucide-react";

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
//   margin: 0;
//   padding: 0;
//   width: 100%;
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

const LoginContainer = styled.div`
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  width: 100%;
`;

const LoginCard = styled.div`
  background: var(--admin-card);
  border-radius: 16px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--admin-border);
  box-sizing: border-box; /* Fix: Include padding in width calculation */
`;

const LoginHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
`;

const LogoIcon = styled.div`
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--admin-primary), #1b5e20);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #000000, #2e333a); // for dark mode #f1f5f9, #94a3b8
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const Subtitle = styled.p`
  color: var(--admin-text-secondary);
  font-size: 0.875rem;
  margin-bottom: 2rem;
  line-height: 1.5;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const InputLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--admin-text-secondary);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InputContainer = styled.div`
  position: relative;
  width: 100%;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--admin-text-secondary);
  z-index: 1;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.875rem 1rem 0.875rem 3rem;
  background: rgba(233, 233, 233, 0.5); // for dark mode rgba(15, 23, 42, 0.5)
  border: 1.5px solid var(--admin-border);
  border-radius: 8px;
  font-size: 0.875rem;
  color: var(--admin-text);
  transition: all 0.2s ease;
  box-sizing: border-box; /* Fix: Include padding in width */
  
  &:focus {
    outline: none;
    border-color: var(--admin-primary);
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
  }
  
  &::placeholder {
    color: var(--admin-text-secondary);
  }
`;

const LoginButton = styled.button`
  width: 100%;
  padding: 1rem;
  background: ${props => props.disabled ? '#334155' : 'var(--admin-primary)'};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1rem;
  box-sizing: border-box; /* Fix: Include padding in width */
  
  &:hover:not(:disabled) {
    background: #1b5e20;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;

const ErrorMessage = styled.div`
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid var(--admin-danger);
  color: var(--admin-danger);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-sizing: border-box; /* Fix: Include padding in width */
`;

const LoadingSpinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--admin-border);
  font-size: 0.75rem;
  color: var(--admin-text-secondary);
  box-sizing: border-box; /* Fix: Include padding in width */
`;

// Global style to remove default margins
const GlobalStyle = styled.div`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  body {
    margin: 0;
    padding: 0;
  }
`;

// ===== MAIN COMPONENT =====
export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message || "Invalid credentials");
      setLoading(false);
    } else {
      navigate("/admin");
    }
  };

  return (
    <>
      <GlobalStyle />
      <AdminTheme>
        <LoginContainer>
          <LoginCard>
            <LoginHeader>
              <Logo>
                <LogoIcon>
                  <Shield size={24} />
                </LogoIcon>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'black' }}>
                    UUM
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    Meeting System
                  </div>
                </div>
              </Logo>
              <Title>Admin Portal</Title>
              <Subtitle>
                Secure access to manage meeting room bookings and facilities
              </Subtitle>
            </LoginHeader>

            {error && (
              <ErrorMessage>
                <Lock size={14} />
                {error}
              </ErrorMessage>
            )}

            <form onSubmit={handleLogin}>
              <FormGroup>
                <InputLabel>
                  <Mail size={14} />
                  Email
                </InputLabel>
                <InputContainer>
                  <InputIcon>
                    <Mail size={18} />
                  </InputIcon>
                  <Input
                    type="email"
                    placeholder="admin@uum.edu.my"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    disabled={loading}
                  />
                </InputContainer>
              </FormGroup>

              <FormGroup>
                <InputLabel>
                  <Lock size={14} />
                  Password
                </InputLabel>
                <InputContainer>
                  <InputIcon>
                    <Lock size={18} />
                  </InputIcon>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    disabled={loading}
                  />
                </InputContainer>
              </FormGroup>

              <LoginButton
                type="submit"
                disabled={loading || !email || !password}
              >
                {loading ? (
                  <>
                    <LoadingSpinner />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Shield size={18} />
                    Sign In to Admin Portal
                  </>
                )}
              </LoginButton>
            </form>

            <Footer>
              <Building size={12} />
              <div style={{ marginTop: '0.5rem' }}>
                Universiti Utara Malaysia • Restricted Access
              </div>
              <div style={{ fontSize: '0.7rem', opacity: 0.6, marginTop: '0.25rem' }}>
                For authorized personnel only
              </div>
            </Footer>
          </LoginCard>
        </LoginContainer>
      </AdminTheme>
    </>
  );
}