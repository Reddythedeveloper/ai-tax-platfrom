import React from 'react';
import { getClientNameByClientId } from '../data/mockDb';

export interface PersistentContextHeaderProps {
  clientId?: string;
  taxYear?: number;
  status?: string;
  title?: string;
}

export default function PersistentContextHeader({
  clientId,
  taxYear,
  status,
  title,
}: PersistentContextHeaderProps) {
  const clientName = clientId ? getClientNameByClientId(clientId) : '';

  const getStatusColor = (st?: string) => {
    switch (st) {
      case 'filed': return { bg: 'rgba(34,197,94,0.2)', text: '#22c55e', label: 'Filed' };
      case 'in_preparation': return { bg: 'rgba(99,102,241,0.2)', text: '#818cf8', label: 'In Preparation' };
      case 'pending_review': return { bg: 'rgba(168,85,247,0.2)', text: '#a855f7', label: 'Pending Review' };
      case 'pending_client_action': return { bg: 'rgba(245,158,11,0.2)', text: '#f59e0b', label: 'Action Needed' };
      case 'blocked': return { bg: 'rgba(239,68,68,0.2)', text: '#ef4444', label: 'Blocked' };
      default: return { bg: 'rgba(107,114,128,0.2)', text: '#9ca3af', label: st || 'Active' };
    }
  };

  const statusBadge = getStatusColor(status);

  return (
    <div style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      backgroundColor: 'var(--surface-elevated)',
      borderBottom: '1px solid var(--border)',
      padding: '0.6rem 1.25rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      marginBottom: '1rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {title || clientName || 'Tax Return'}
        </span>
        {taxYear && (
          <span style={{
            backgroundColor: 'var(--surface)',
            color: 'var(--text-secondary)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: '1px solid var(--border)',
          }}>
            {taxYear} Return
          </span>
        )}
      </div>

      {status && (
        <span style={{
          backgroundColor: statusBadge.bg,
          color: statusBadge.text,
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.03em',
        }}>
          {statusBadge.label}
        </span>
      )}
    </div>
  );
}
