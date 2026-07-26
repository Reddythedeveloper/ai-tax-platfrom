import React, { useState, useEffect } from 'react';
import { useSession } from '../contexts/SessionContext';

interface DualRoleBannerProps {
  onSwitchClick: () => void;
}

import { isClientRole } from '../data/schema';

export const DualRoleBanner: React.FC<DualRoleBannerProps> = ({ onSwitchClick }) => {
  const { currentUser, activeRole } = useSession();
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    setIsDismissed(false);
  }, [activeRole]);

  if (!currentUser) return null;

  const hasPreparerAndClient = currentUser.roles.includes('preparer') && currentUser.roles.some((r: string) => isClientRole(r));
  
  if (!hasPreparerAndClient || !isClientRole(activeRole || '') || isDismissed) {
    return null;
  }

  return (
    <div style={{
      backgroundColor: 'var(--accent-subtle)',
      borderBottom: '1px solid rgba(99, 102, 241, 0.2)',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-hover)' }}>
        <span style={{ fontSize: '18px' }}>🔄</span>
        <span style={{ fontSize: '14px', fontWeight: 500 }}>
          You're viewing your personal return as a client.
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onSwitchClick}
          className="focus-ring"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--accent)',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '4px',
            transition: 'color 0.2s ease'
          }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--accent-hover)'}
          onMouseOut={e => e.currentTarget.style.color = 'var(--accent)'}
        >
          Switch to Preparer view →
        </button>
        <button
          onClick={() => setIsDismissed(true)}
          className="focus-ring"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
            borderRadius: '4px',
            transition: 'color 0.2s ease'
          }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text-primary)'}
          onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}
          title="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
