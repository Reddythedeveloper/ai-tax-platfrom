import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByPreparer, getClients, getClientNameByClientId, getUserById } from '../data/mockDb';
import { getStatusLabel } from '../data/statusLabels';
import { useNavigate } from 'react-router-dom';

export default function ClientsPage() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();

  const clientData = useMemo(() => {
    if (!currentUser) return [];

    // Get all returns assigned to this preparer
    const myReturns = getReturnsByPreparer(currentUser.id);
    
    // Group returns by clientId and resolve to names
    const clientMap = new Map<string, { clientId: string; clientName: string; returns: typeof myReturns }>();
    
    for (const ret of myReturns) {
      if (!clientMap.has(ret.clientId)) {
        clientMap.set(ret.clientId, {
          clientId: ret.clientId,
          clientName: getClientNameByClientId(ret.clientId),
          returns: [],
        });
      }
      clientMap.get(ret.clientId)!.returns.push(ret);
    }

    return Array.from(clientMap.values());
  }, [currentUser]);

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
        Clients
      </h1>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 2rem 0' }}>
        {clientData.length} clients with active returns assigned to you.
      </p>

      {clientData.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No clients found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {clientData.map(cd => (
            <div key={cd.clientId} style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '1.25rem 1.5rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 600, fontSize: '1.1rem' }}>
                  {cd.clientName}
                </h3>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {cd.returns.length} return{cd.returns.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {cd.returns.map(ret => (
                  <div
                    key={ret.id}
                    onClick={() => navigate(`/returns/${ret.id}/review`)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      backgroundColor: 'var(--surface-elevated)',
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {ret.taxYear} Tax Return
                    </span>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      color: ret.status === 'filed' ? 'var(--success)' : ret.status === 'blocked' ? 'var(--danger)' : 'var(--text-secondary)',
                    }}>
                      {getStatusLabel(ret.status, activeRole || 'preparer')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
