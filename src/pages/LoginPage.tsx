import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getUsers } from '../data/mockDb';

const roleLabels: Record<string, string> = {
  'preparer': 'Tax Preparer',
  'reviewer': 'Supervisory Reviewer',
  'business_owner': 'Business Owner',
  'salaried_employee': 'Salaried Employee',
  'trader': 'Trader / Investor'
};

const roleIcons: Record<string, string> = {
  'preparer': '📋',
  'reviewer': '🔍',
  'business_owner': '💼',
  'salaried_employee': '👔',
  'trader': '📈'
};

const roleDescriptions: Record<string, string> = {
  'user-1': 'Tax Preparer & Salaried Employee — Manage client returns, review AI confidence flags & respond to messages',
  'user-2': 'New Client — Financial document checklist (P&L, Balance Sheet, GST) & popup file uploader',
  'user-3': 'Returning Client — W-2 wage status, 1099-INT, deductions & interactive questionnaire flow',
  'user-4': 'Returning Client — Broker P&L statements, Form 8949 capital gains lot confirmation & trading checklist',
  'user-5': 'Senior Reviewer — Flagged review queue, preparer workload grouping & supervisory sign-off'
};

export const LoginPage: React.FC = () => {
  const { switchUser } = useSession();
  const navigate = useNavigate();
  const users = getUsers();

  const handleSelectUser = (userId: string) => {
    switchUser(userId);
    navigate('/');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <div style={{
        maxWidth: '840px',
        width: '100%',
        margin: '0 auto',
        textAlign: 'center'
      }}>
        {/* Brand Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 800, 
            color: 'var(--text-primary)',
            letterSpacing: '-1px',
            marginBottom: '8px'
          }}>
            Tax<span style={{ color: 'var(--accent)' }}>AI</span>-Platform
          </div>
          <h1 style={{
            fontSize: '22px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 8px 0'
          }}>
            AI-Powered Tax Preparation & Review Platform
          </h1>
          <p style={{
            fontSize: '14px',
            color: 'var(--text-muted)',
            margin: 0
          }}>
            Select a role profile below to sign in — Instant access without real credentials
          </p>
        </div>

        {/* User Role Selection Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          textAlign: 'left'
        }}>
          {users.map((user) => {
            const primaryRole = user.activeRole;
            const icon = roleIcons[primaryRole] || '👤';
            const label = roleLabels[primaryRole] || primaryRole;
            const description = roleDescriptions[user.id] || `${user.name} persona account`;

            return (
              <div
                key={user.id}
                onClick={() => handleSelectUser(user.id)}
                className="focus-ring transition-all"
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '20px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--surface-elevated)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      fontSize: '14px'
                    }}>
                      {getInitials(user.name)}
                    </div>
                    <span style={{
                      backgroundColor: 'var(--accent-subtle)',
                      color: 'var(--accent)',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span>{icon}</span>
                      <span>{label}</span>
                    </span>
                  </div>

                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    margin: '0 0 6px 0'
                  }}>
                    {user.name}
                  </h3>
                  <p style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    margin: 0,
                    lineHeight: 1.4
                  }}>
                    {description}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '12px',
                  marginTop: '4px'
                }}>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    Sign In →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
