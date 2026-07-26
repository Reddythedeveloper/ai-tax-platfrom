import React, { useState, useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByPreparer, getClients, getClientNameByClientId, getUserById } from '../data/mockDb';
import { getStatusLabel } from '../data/statusLabels';
import { useNavigate } from 'react-router-dom';
import { useLocalSearch } from '../hooks/useLocalSearch';
import { isClientRole } from '../data/schema';

import OnboardClientModal from '../components/OnboardClientModal';

export default function ClientsPage() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);

  // Guard check: Redirect client roles to '/' immediately
  React.useEffect(() => {
    if (isClientRole(activeRole || '')) {
      navigate('/', { replace: true });
    }
  }, [activeRole, navigate]);

  const clientData = useMemo(() => {
    if (!currentUser) return [];

    const myReturns = getReturnsByPreparer(currentUser.id);
    const clientsList = getClients();
    const clientMap = new Map<string, { clientId: string; clientName: string; clientRole: string; returns: typeof myReturns }>();
    
    for (const ret of myReturns) {
      if (!clientMap.has(ret.clientId)) {
        const clientRecord = clientsList.find(c => c.id === ret.clientId);
        const clientUser = clientRecord ? getUserById(clientRecord.userId) : null;
        const clientRole = clientUser ? clientUser.activeRole : 'salaried_employee';

        clientMap.set(ret.clientId, {
          clientId: ret.clientId,
          clientName: getClientNameByClientId(ret.clientId),
          clientRole,
          returns: [],
        });
      }
      clientMap.get(ret.clientId)!.returns.push(ret);
    }

    return Array.from(clientMap.values());
  }, [currentUser, refreshCounter]);

  // Local Search
  const { query, setQuery, filteredItems: searchedClients } = useLocalSearch(
    clientData,
    ['clientName', 'clientId', 'clientRole']
  );

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '1.8rem', margin: '0 0 0.4rem 0', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Client Management Hub
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
            {clientData.length} active client profiles assigned to your preparer workload.
          </p>
        </div>

        {/* Search Bar & Onboard Button */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="🔍 Search client name..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              width: '240px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '8px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
            }}
          />

          <button
            onClick={() => setIsOnboardModalOpen(true)}
            style={{
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap'
            }}
          >
            + Onboard New Client
          </button>
        </div>
      </div>

      {searchedClients.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No clients found matching search criteria.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {searchedClients.map(cd => (
            <div key={cd.clientId} style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                    {cd.clientName}
                  </h3>
                  <span style={{
                    backgroundColor: cd.clientRole === 'business_owner' ? 'rgba(147,51,234,0.1)' : cd.clientRole === 'trader' ? 'rgba(22,163,74,0.1)' : 'rgba(37,99,235,0.1)',
                    color: cd.clientRole === 'business_owner' ? '#7e22ce' : cd.clientRole === 'trader' ? '#16a34a' : '#2563eb',
                    border: '1px solid var(--border)',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    {cd.clientRole === 'business_owner' ? '💼 Business Owner' : cd.clientRole === 'trader' ? '📈 Trader' : '👔 Salaried Employee'}
                  </span>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  {cd.returns.length} active tax return{cd.returns.length !== 1 ? 's' : ''} on record.
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {cd.returns.map(ret => (
                    <div
                      key={ret.id}
                      onClick={() => navigate(`/returns/${ret.id}/review`)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        backgroundColor: 'var(--surface-elevated)',
                        border: '1px solid var(--border)',
                        transition: 'border-color 0.15s ease'
                      }}
                      onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                      onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                        {ret.taxYear} Tax Return
                      </span>
                      <span style={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: ret.status === 'filed' ? 'var(--success)' : ret.status === 'blocked' ? 'var(--danger)' : 'var(--text-secondary)',
                      }}>
                        {getStatusLabel(ret.status, activeRole || 'preparer')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Navigation Quick Actions */}
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                <button
                  onClick={() => navigate(`/documents?client=${cd.clientId}`)}
                  style={{
                    flex: 1,
                    backgroundColor: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    padding: '6px 10px',
                    borderRadius: '4px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  📄 View Documents
                </button>
                <button
                  onClick={() => navigate(`/returns/${cd.returns[0]?.id || ''}/review`)}
                  style={{
                    flex: 1,
                    backgroundColor: 'var(--accent)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: '4px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Open Workspace →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onboard New Client Modal */}
      <OnboardClientModal
        isOpen={isOnboardModalOpen}
        onClose={() => setIsOnboardModalOpen(false)}
        onClientAdded={() => setRefreshCounter((c: number) => c + 1)}
      />
    </div>
  );
}
