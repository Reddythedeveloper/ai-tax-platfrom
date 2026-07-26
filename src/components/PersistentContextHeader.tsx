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
      case 'filed': return { bg: '#dcfce7', text: '#15803d', border: '#16a34a', label: 'Filed' };
      case 'in_preparation': return { bg: '#e0e7ff', text: '#3730a3', border: '#6366f1', label: 'In Preparation' };
      case 'pending_review': return { bg: '#f3e8ff', text: '#6b21a8', border: '#9333ea', label: 'Pending Review' };
      case 'pending_client_action': return { bg: '#fef3c7', text: '#92400e', border: '#d97706', label: 'Action Needed' };
      case 'blocked': return { bg: '#fee2e2', text: '#b91c1c', border: '#dc2626', label: 'Blocked' };
      default: return { bg: '#f1f5f9', text: '#334155', border: '#cbd5e1', label: st || 'Active' };
    }
  };

  const statusBadge = getStatusColor(status);

  return (
    <div style={{
      position: 'sticky',
      top: 0,
      zIndex: 10,
      backgroundColor: 'var(--surface-elevated)',
      borderBottom: '1px solid var(--border)',
      padding: '0.6rem 1.25rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: 'var(--shadow-sm)',
      marginBottom: '1rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {title || clientName || 'Tax Return'}
        </span>
        {taxYear && (
          <span style={{
            backgroundColor: 'var(--surface)',
            color: 'var(--text-primary)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 700,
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
          border: `1px solid ${statusBadge.border}`,
          padding: '3px 10px',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.03em',
        }}>
          {statusBadge.label}
        </span>
      )}
    </div>
  );
}
