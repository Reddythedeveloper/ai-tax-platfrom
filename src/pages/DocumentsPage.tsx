import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByPreparer, getReturnsByClient, getClients, getDocumentsByClient, getClientNameByClientId } from '../data/mockDb';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';

export default function DocumentsPage() {
  const { currentUser, activeRole } = useSession();

  const groupedDocs = useMemo(() => {
    if (!currentUser) return [];

    let returns: ReturnType<typeof getReturnsByPreparer> = [];

    if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
      // Client view: only their own documents
      const clients = getClients();
      const client = clients.find(c => c.userId === currentUser.id);
      if (client) {
        returns = getReturnsByClient(client.id);
      }
    } else {
      // Staff view: all their assigned returns' documents
      returns = getReturnsByPreparer(currentUser.id);
    }

    // Group by client
    const clientMap = new Map<string, { clientName: string; documents: { id: string; name: string; type: string; uploadedAt: string; returnYear: number }[] }>();

    for (const ret of returns) {
      if (!clientMap.has(ret.clientId)) {
        const clientName = getClientNameByClientId(ret.clientId);
        clientMap.set(ret.clientId, { clientName, documents: [] });
        
        // Fetch all documents for this client once
        const docs = getDocumentsByClient(ret.clientId);
        
        for (const doc of docs) {
          // We still need the returnYear, so find the matching return from our list
          // Note: In a real app we'd likely denormalize returnYear or fetch it directly
          const docReturn = returns.find(r => r.id === doc.returnId);
          if (docReturn) {
            clientMap.get(ret.clientId)!.documents.push({
              id: doc.id,
              name: doc.name,
              type: doc.type,
              uploadedAt: doc.uploadedAt,
              returnYear: docReturn.taxYear,
            });
          }
        }
      }
    }

    return Array.from(clientMap.values());
  }, [currentUser, activeRole]);

  if (!currentUser) return null;

  const totalDocs = groupedDocs.reduce((sum, g) => sum + g.documents.length, 0);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <ContextualBackLink />
      <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
        Documents
      </h1>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 2rem 0' }}>
        {totalDocs} documents across {groupedDocs.length} client{groupedDocs.length !== 1 ? 's' : ''}.
      </p>

      {groupedDocs.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No documents found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {groupedDocs.map((group, idx) => (
            <div key={idx} style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              overflow: 'hidden',
            }}>
              <div style={{
                padding: '1rem 1.5rem',
                backgroundColor: 'var(--surface-elevated)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <h3 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 600, fontSize: '1.1rem' }}>
                  {group.clientName}
                </h3>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {group.documents.length} document{group.documents.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div style={{ padding: '0.5rem 0' }}>
                {group.documents.map((doc, dIdx) => (
                  <React.Fragment key={dIdx}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem 1.5rem',
                      borderBottom: dIdx < group.documents.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 500 }}>
                          {doc.name}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {doc.type} · {doc.returnYear} Return
                        </div>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <RelatedObjectsPanel objectId={doc.id} />
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
