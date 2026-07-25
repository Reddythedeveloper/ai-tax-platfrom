import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { AccountSwitcherModal } from './AccountSwitcherModal';
import { DualRoleBanner } from './DualRoleBanner';
import GlobalSearchBar from './GlobalSearchBar';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { currentUser, activeRole } = useSession();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const getNavItems = () => {
    switch (activeRole) {
      case 'taxpayer':
        return [
          { icon: '🏠', label: 'Home', path: '/' },
          { icon: '📄', label: 'Documents', path: '/documents' },
          { icon: '✉️', label: 'Messages', path: '/messages' },
          { icon: '✅', label: 'Tasks', path: '/tasks' },
        ];
      case 'preparer':
        return [
          { icon: '📊', label: 'Dashboard', path: '/' },
          { icon: '📑', label: 'Client Returns', path: '/returns' },
          { icon: '👥', label: 'Clients', path: '/clients' },
          { icon: '✉️', label: 'Messages', path: '/messages' },
        ];
      case 'reviewer':
        return [
          { icon: '📋', label: 'Review Queue', path: '/' },
          { icon: '🚩', label: 'Flagged Items', path: '/flagged' },
          { icon: '✉️', label: 'Messages', path: '/messages' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    const roles: Record<string, string> = {
      'preparer': 'Preparer',
      'taxpayer': 'Client',
      'reviewer': 'Reviewer'
    };
    return roles[role] || role;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <header style={{
        height: '56px',
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        zIndex: 10,
        flexShrink: 0
      }}>
        <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
          Tax<span style={{ color: 'var(--accent)' }}>Flow</span>
        </div>
        
        {/* Challenge 09b Stage 2: Global Search Bar */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', margin: '0 2rem' }}>
          <GlobalSearchBar />
        </div>

        {currentUser && (
          <button 
            onClick={() => setIsSwitcherOpen(true)}
            className="focus-ring transition-all"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{currentUser.name}</span>
              <span style={{ 
                fontSize: '11px', 
                color: 'var(--accent)', 
                backgroundColor: 'var(--accent-subtle)',
                padding: '2px 6px',
                borderRadius: '4px',
                marginTop: '2px'
              }}>
                {getRoleBadge(activeRole)}
              </span>
            </div>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-secondary)'
            }}>
              {getInitials(currentUser.name)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>▼</span>
          </button>
        )}
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside style={{
          width: '240px',
          backgroundColor: 'var(--bg)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 0',
          flexShrink: 0
        }}>
          <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item, idx) => (
              <NavLink 
                key={idx}
                to={item.path}
                className="transition-all"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '14px'
                })}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
          
          <div style={{ 
            padding: '16px 24px', 
            fontSize: '12px', 
            color: 'var(--text-muted)',
            borderTop: '1px solid var(--border)'
          }}>
            Tax Platform v0.1
          </div>
        </aside>

        {/* Main Content */}
        <main style={{ 
          flex: 1, 
          overflowY: 'auto', 
          backgroundColor: 'var(--bg)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <DualRoleBanner onSwitchClick={() => setIsSwitcherOpen(true)} />
          <div style={{ padding: '32px', flex: 1 }}>
            {children}
          </div>
        </main>
      </div>

      <AccountSwitcherModal 
        isOpen={isSwitcherOpen} 
        onClose={() => setIsSwitcherOpen(false)} 
      />
    </div>
  );
};
