import React from 'react';
import type { Message, User } from '../data/schema';

interface Props {
  messages: Message[];
  users: User[];
  activeRole: string;
}

export default function OpenRequestsPanel({ messages, users, activeRole }: Props) {
  // Apply the visibility filter for OpenRequests as well
  let visibleMessages = messages;
  if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
    visibleMessages = messages.filter(m => m.visibility === 'client_visible');
  }

  const openRequests = visibleMessages.filter(m => m.requiresAction);

  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <h3 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1rem', fontWeight: 600 }}>
        Open Requests ({openRequests.length})
      </h3>

      {openRequests.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No open requests.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {openRequests.map(req => {
            const owner = users.find(u => u.id === req.ownerOfNextAction);
            return (
              <div key={req.id} style={{
                padding: '1rem',
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                borderLeft: '3px solid var(--warning)',
                borderRadius: '6px',
                cursor: 'pointer'
              }}>
                <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                  {req.content.substring(0, 60)}...
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Waiting on:</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>{owner?.name || req.ownerOfNextAction}</span>
                  <span style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: 'var(--text-muted)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.65rem',
                    textTransform: 'uppercase'
                  }}>
                    {owner?.activeRole || 'Unknown'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
