import React from 'react';

interface Props {
  blockerName: string;
  ownerName: string;
  actionText?: string;
  onAction?: () => void;
}

export default function BlockedBanner({ blockerName, ownerName, actionText, onAction }: Props) {
  return (
    <div style={{
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      borderLeft: '4px solid var(--danger)',
      borderRadius: '8px',
      padding: '1.25rem',
      marginBottom: '2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ fontSize: '1.5rem' }}>🛑</div>
        <div>
          <h3 style={{ color: 'var(--danger)', margin: '0 0 0.25rem 0', fontSize: '1rem', fontWeight: 600 }}>
            Return is Blocked
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
            Waiting on <strong>{blockerName}</strong> from <strong>{ownerName}</strong>.
          </p>
        </div>
      </div>
      {actionText && onAction && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAction();
          }}
          style={{
            backgroundColor: 'var(--danger)',
            color: '#ffffff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'opacity 0.15s ease',
          }}
          onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
          onMouseOut={e => e.currentTarget.style.opacity = '1'}
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
