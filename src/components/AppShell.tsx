import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { AccountSwitcherModal } from './AccountSwitcherModal';
import { DualRoleBanner } from './DualRoleBanner';
import GlobalSearchBar from './GlobalSearchBar';
import AIAssistantDrawer from './AIAssistantDrawer';
import OnboardClientModal from './OnboardClientModal';
import { isClientRole } from '../data/schema';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { currentUser, activeRole, logout } = useSession();
  const navigate = useNavigate();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);

  const notifRef = useRef<HTMLDivElement>(null);

  // Auto-close notifications dropdown on click outside anywhere on the page
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    if (isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationsOpen]);

  if (!currentUser) {
    return <>{children}</>;
  }

  // Handler for Confirmed Reset
  const handleConfirmReset = () => {
    try {
      const savedUser = currentUser.id;
      const savedRole = activeRole;

      sessionStorage.clear();
      localStorage.clear();

      sessionStorage.setItem('taxflow_session_user_id', savedUser);
      sessionStorage.setItem('taxflow_session_role', savedRole);
    } catch (e) {
      console.warn('Storage reset error', e);
    }

    setIsResetModalOpen(false);
    window.location.reload();
  };

  // Material You Monochrome Navigation Icons
  const getNavItems = () => {
    if (isClientRole(activeRole || '')) {
      return [
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, label: 'Home', path: '/' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>, label: 'Documents', path: '/documents' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>, label: 'Chats', path: '/messages' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>, label: 'Tasks', path: '/tasks' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, label: 'Support & Help', path: '/support' },
      ];
    }
    if (activeRole === 'reviewer') {
      return [
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>, label: 'Review Queue', path: '/' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>, label: 'Flagged Items', path: '/flagged' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>, label: 'Chats with Clients', path: '/messages' },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, label: 'Support Center', path: '/support' },
      ];
    }
    return [
      { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>, label: 'Dashboard', path: '/' },
      { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"/><polyline points="14 2 14 8 20 8"/><path d="M2 15h10"/><path d="m9 18 3-3-3-3"/></svg>, label: 'Client Returns', path: '/returns' },
      { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 1 0 7.75"/></svg>, label: 'Clients', path: '/clients' },
      { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>, label: 'Chats with Clients', path: '/messages' },
      { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, label: 'Support Center', path: '/support' },
    ];
  };

  const navItems = getNavItems();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    const roles: Record<string, string> = {
      'preparer': 'Preparer',
      'reviewer': 'Reviewer',
      'business_owner': 'Business Owner',
      'salaried_employee': 'Salaried Employee',
      'trader': 'Trader'
    };
    return roles[role] || role;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Top Header Toolbar with High Z-Index so dropdowns float cleanly above sticky page headers */}
      <header style={{
        height: '56px',
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'relative',
        zIndex: 1000,
        flexShrink: 0
      }}>
        {/* Brand Logo */}
        <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
          Tax<span style={{ color: 'var(--accent)' }}>AI</span>-Platform
        </div>
        
        {/* Right Action Icons Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          
          {/* 1. Global Search Icon Button */}
          <button
            onClick={() => {
              setIsNotificationsOpen(false);
              setIsSearchOpen(true);
            }}
            className="focus-ring transition-all"
            title="Global Search (Ctrl+K)"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>

          {/* 2. Support & Help Center Icon Button */}
          <NavLink
            to="/support"
            onClick={() => setIsNotificationsOpen(false)}
            className="focus-ring transition-all"
            title="Help & Support Center"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </NavLink>

          {/* 3. Activity Notifications Icon */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setIsNotificationsOpen(prev => !prev)}
              className="focus-ring transition-all"
              title="Notifications"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: isNotificationsOpen ? 'var(--accent-subtle)' : 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isNotificationsOpen ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)'
                }} />
              )}
            </button>

            {/* Notifications Interactive Dropdown Modal */}
            {isNotificationsOpen && (
              <div style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '320px',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.2)',
                padding: '16px',
                zIndex: 10000,
                textAlign: 'left'
              }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>🔔 Activity Notifications</span>
                  {unreadCount > 0 ? (
                    <button
                      onClick={() => {
                        setUnreadCount(0);
                        setIsNotificationsOpen(false);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Mark all as read
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>All caught up</span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  
                  {/* Interactive Notification 1 -> Document Extraction */}
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      setUnreadCount(prev => Math.max(0, prev - 1));
                      navigate('/documents');
                    }}
                    className="transition-all"
                    style={{
                      padding: '10px 12px',
                      backgroundColor: 'var(--surface-elevated)',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      cursor: 'pointer'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface)';
                      e.currentTarget.style.borderColor = 'var(--accent)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.82rem' }}>W-2 Form Auto-Extracted</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700 }}>Open Doc →</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                      Acme Corp wages reconciled with 98% confidence.
                    </div>
                  </div>

                  {/* Interactive Notification 2 -> Senior Sign-Off */}
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      setUnreadCount(prev => Math.max(0, prev - 1));
                      navigate('/returns/ret-1/review');
                    }}
                    className="transition-all"
                    style={{
                      padding: '10px 12px',
                      backgroundColor: 'var(--surface-elevated)',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      cursor: 'pointer'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface)';
                      e.currentTarget.style.borderColor = 'var(--accent)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.82rem' }}>Senior Review Completed</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700 }}>View Return →</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                      Daniel Kim signed off on Schedule C calculations.
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* 4. Reset Session Storage Icon Button */}
          <button
            onClick={() => {
              setIsNotificationsOpen(false);
              setIsResetModalOpen(true);
            }}
            className="focus-ring transition-all"
            title="Reset Session Storage & Clear State"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--danger)',
              cursor: 'pointer'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = 'var(--danger)';
              e.currentTarget.style.backgroundColor = 'var(--danger-bg)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M2.5 22v-6h6"/>
              <path d="M21.5 8A10 10 0 0 0 3.95 6.05L2.5 7.5M21.5 16.5l-1.45 1.45A10 10 0 0 1 2.5 16"/>
            </svg>
          </button>

          {/* 5. RIGHT MOST User Profile & Account Switcher */}
          {currentUser && (
            <button 
              onClick={() => {
                setIsNotificationsOpen(false);
                setIsSwitcherOpen(true);
              }}
              className="focus-ring transition-all"
              title="Account Switcher & Profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '20px',
                color: 'var(--text-primary)'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{currentUser.name}</span>
                <span style={{ 
                  fontSize: '11px', 
                  color: 'var(--text-secondary)', 
                  backgroundColor: 'var(--surface-elevated)',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  marginTop: '1px'
                }}>
                  {getRoleBadge(activeRole)}
                </span>
              </div>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--surface)'
              }}>
                {getInitials(currentUser.name)}
              </div>
            </button>
          )}

        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar Navigation */}
        <aside style={{
          width: '240px',
          backgroundColor: 'var(--surface)',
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
                onClick={() => setIsNotificationsOpen(false)}
                className="transition-all"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 16px',
                  borderRadius: '20px',
                  textDecoration: 'none',
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'transparent',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '14px'
                })}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}

            {/* Staff Onboard New Client Sidebar Action */}
            {!isClientRole(activeRole || '') && (
              <button
                onClick={() => setIsOnboardModalOpen(true)}
                className="transition-all"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 16px',
                  borderRadius: '20px',
                  border: '1px dashed var(--accent)',
                  width: '100%',
                  color: 'var(--accent)',
                  backgroundColor: 'transparent',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginTop: '8px'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-subtle)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title="Onboard or Add a New Tax Client"
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <line x1="19" x2="19" y1="8" y2="14"/>
                    <line x1="16" x2="22" y1="11" y2="11"/>
                  </svg>
                </span>
                <span>+ Onboard Client</span>
              </button>
            )}
          </nav>
          
          <div style={{ 
            padding: '16px 24px', 
            fontSize: '11px', 
            color: 'var(--text-muted)',
            borderTop: '1px solid var(--border)'
          }}>
            TaxAI Platform v0.1
          </div>
        </aside>

        {/* Main Workspace Area */}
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

      {/* Account Switcher Modal */}
      <AccountSwitcherModal 
        isOpen={isSwitcherOpen} 
        onClose={() => setIsSwitcherOpen(false)} 
      />

      {/* Reset Storage Confirmation Popup Modal */}
      {isResetModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, right: 0, bottom: 0, left: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(3px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onClick={() => setIsResetModalOpen(false)}
        >
          <div style={{
            width: '420px',
            maxWidth: '90vw',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: 'var(--shadow-lg)'
          }}
          onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', marginBottom: '12px' }}>
              <span style={{ fontSize: '1.4rem' }}>⚠️</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Confirm Data State Reset</h3>
            </div>
            
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 20px 0' }}>
              Are you sure you want to reset all LocalStorage and SessionStorage data? All local edits, uploaded files, and task completions will revert to initial seed values. <strong>Your current login session will remain active.</strong>
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setIsResetModalOpen(false)}
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmReset}
                style={{
                  backgroundColor: 'var(--danger)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Reset Data & Stay Logged In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Overlay */}
      <GlobalSearchBar
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Floating Deep AI Copilot Drawer */}
      <AIAssistantDrawer />

      {/* Onboard New Client Modal */}
      <OnboardClientModal
        isOpen={isOnboardModalOpen}
        onClose={() => setIsOnboardModalOpen(false)}
      />
    </div>
  );
};
