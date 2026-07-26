import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import type { Role } from '../data/schema';

interface AccountSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const roleLabels: Record<string, string> = {
  'preparer': 'Tax Preparer',
  'reviewer': 'Reviewer',
  'business_owner': 'Business Owner',
  'salaried_employee': 'Salaried Employee',
  'trader': 'Trader'
};

const roleIcons: Record<string, string> = {
  'preparer': '📋',
  'reviewer': '🔍',
  'business_owner': '💼',
  'salaried_employee': '👔',
  'trader': '📈'
};

export const AccountSwitcherModal: React.FC<AccountSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, activeRole, switchRole, switchUser, logout, availableUsers } = useSession();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShow(true);
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    } else {
      const timer = setTimeout(() => setShow(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen && !show) return null;

  const allowedRoles = ['preparer', 'reviewer', 'business_owner', 'salaried_employee', 'trader'];
  
  const otherUsers = availableUsers
    .filter((u: any) => u.id !== currentUser?.id)
    .map((u: any) => ({
      ...u,
      roles: u.roles.filter((r: string) => allowedRoles.includes(r))
    }))
    .filter((u: any) => u.roles.length > 0);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleSignOut = () => {
    logout();
    onClose();
    navigate('/login');
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        opacity: isOpen ? 1 : 0,
        transition: 'opacity 0.2s ease-in-out',
        backdropFilter: 'blur(2px)'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          width: '420px',
          maxWidth: '90%',
          backgroundColor: 'var(--surface-elevated)',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
          border: '1px solid var(--border)',
          overflow: 'hidden',
          transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(10px) scale(0.95)',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ 
          padding: '20px 24px', 
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Switch Account</h2>
          <button 
            onClick={onClose}
            className="focus-ring"
            style={{ 
              background: 'none', border: 'none', color: 'var(--text-muted)', 
              cursor: 'pointer', fontSize: '20px', padding: 0, borderRadius: '4px' 
            }}
          >
            ✕
          </button>
        </div>

        {currentUser && (
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                backgroundColor: 'var(--border)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontWeight: 600, color: 'var(--text-secondary)'
              }}>
                {getInitials(currentUser.name)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>Signed in</div>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out of Platform"
                className="focus-ring transition-all"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: 'var(--danger)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
              >
                <span>🚪</span> Sign Out
              </button>
            </div>
          </div>
        )}

        <div style={{ padding: '16px 8px' }}>
          <div style={{ padding: '0 16px 8px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Your Roles
          </div>
          {currentUser?.roles.filter((r: string) => allowedRoles.includes(r)).map((role: string) => (
            <button
              key={role}
              onClick={() => { switchRole(role as Role); onClose(); navigate('/'); }}
              className="focus-ring"
              style={{
                width: '100%',
                padding: '10px 16px',
                background: 'transparent',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                borderRadius: '8px',
                color: activeRole === role ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: activeRole === role ? 'var(--surface)' : 'transparent',
                textAlign: 'left'
              }}
              onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
              onMouseOut={e => e.currentTarget.style.backgroundColor = activeRole === role ? 'var(--surface)' : 'transparent'}
            >
              <span style={{ fontSize: '18px', width: '24px', textAlign: 'center' }}>
                {roleIcons[role] || '👤'}
              </span>
              <span style={{ flex: 1, fontSize: '14px', fontWeight: activeRole === role ? 600 : 500 }}>
                {roleLabels[role] || role}
              </span>
              {activeRole === role && (
                <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
              )}
            </button>
          ))}
        </div>

        {otherUsers.length > 0 && (
          <div style={{ padding: '16px 8px', borderTop: '1px solid var(--border)' }}>
            <div style={{ padding: '0 16px 8px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Other Accounts
            </div>
            {otherUsers.map((user: any) => (
              <button
                key={user.id}
                onClick={() => { switchUser(user.id); onClose(); navigate('/'); }}
                className="focus-ring"
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  textAlign: 'left'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  backgroundColor: 'var(--border)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)'
                }}>
                  {getInitials(user.name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>{user.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {user.roles.map((r: string) => roleLabels[r] || r).join(', ')}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
