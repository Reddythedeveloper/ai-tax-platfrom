import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByPreparer, getClientNameByClientId, getReturnsByClient, getClients } from '../data/mockDb';
import { getStatusLabel } from '../data/statusLabels';
import { useNavigate } from 'react-router-dom';

export default function ReturnsPage() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();

  const returns = useMemo(() => {
    if (!currentUser) return [];
    return getReturnsByPreparer(currentUser.id);
  }, [currentUser]);

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
        Client Returns
      </h1>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 2rem 0' }}>
        {returns.length} returns assigned to you.
      </p>

      {returns.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No returns assigned to you.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {returns.map(ret => {
            const clientName = getClientNameByClientId(ret.clientId);
            return (
              <div
                key={ret.id}
                onClick={() => navigate(`/returns/${ret.id}/review`)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '1rem 1.5rem',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
              >
                <div>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>
                    {clientName} — {ret.taxYear}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {getStatusLabel(ret.status, activeRole || 'preparer')}
                  </div>
                </div>
                <div style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  padding: '6px 12px',
                  color: 'var(--accent)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}>
                  Open →
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
