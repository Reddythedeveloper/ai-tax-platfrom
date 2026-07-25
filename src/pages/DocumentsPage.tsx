import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByPreparer, getReturnsByClient, getClients, getDocumentsByClient, getClientNameByClientId } from '../data/mockDb';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import PersistentContextHeader from '../components/PersistentContextHeader';
import { useLocalSearch } from '../hooks/useLocalSearch';
import type { DataState } from '../data/schema';

// Helper to determine document interaction state
function getDocDataState(docType: string): DataState {
  if (docType === 'Placeholder' || docType.includes('Missing')) return 'requires_approval';
  if (docType === 'W-2' || docType === '1099-INT' || docType === '1099-DIV') return 'ai_generated';
  return 'locked';
}

export default function DocumentsPage() {
  const { currentUser, activeRole } = useSession();
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const highlightDocId = searchParams.get('doc') || searchParams.get('highlight') || paramId;

  const allDocsWithClient = useMemo(() => {
    if (!currentUser) return [];

    let returns: ReturnType<typeof getReturnsByPreparer> = [];

    if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
      const clients = getClients();
      const client = clients.find(c => c.userId === currentUser.id);
      if (client) returns = getReturnsByClient(client.id);
    } else {
      returns = getReturnsByPreparer(currentUser.id);
    }

    const docList: { id: string; name: string; type: string; uploadedAt: string; returnYear: number; clientId: string; clientName: string }[] = [];
    const clientMap = new Map<string, string>();

    for (const ret of returns) {
      if (!clientMap.has(ret.clientId)) {
        clientMap.set(ret.clientId, getClientNameByClientId(ret.clientId));
      }
      const cName = clientMap.get(ret.clientId)!;
      const docs = getDocumentsByClient(ret.clientId);

      for (const doc of docs) {
        const docReturn = returns.find(r => r.id === doc.returnId);
        if (docReturn && !docList.some(d => d.id === doc.id)) {
          docList.push({
            id: doc.id,
            name: doc.name,
            type: doc.type,
            uploadedAt: doc.uploadedAt,
            returnYear: docReturn.taxYear,
            clientId: ret.clientId,
            clientName: cName,
          });
        }
      }
    }

    return docList;
  }, [currentUser, activeRole]);

  // Stage 1 Local Search (Ch09b)
  const { query, setQuery, filteredItems: searchedDocs } = useLocalSearch(
    allDocsWithClient,
    ['name', 'type', 'clientName', 'returnYear']
  );

  useEffect(() => {
    if (highlightDocId && allDocsWithClient.length > 0) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`doc-${highlightDocId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.style.border = '2px solid var(--accent)';
          el.style.backgroundColor = 'rgba(168, 85, 247, 0.08)';
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [highlightDocId, allDocsWithClient]);

  // Group filtered docs by client
  const groupedDocs = useMemo(() => {
    const map = new Map<string, { clientId: string; clientName: string; documents: typeof searchedDocs }>();
    for (const doc of searchedDocs) {
      if (!map.has(doc.clientId)) {
        map.set(doc.clientId, { clientId: doc.clientId, clientName: doc.clientName, documents: [] });
      }
      map.get(doc.clientId)!.documents.push(doc);
    }
    return Array.from(map.values());
  }, [searchedDocs]);

  // Progressive Disclosure: Collapsible Client Groups (Ch09a)
  const [collapsedClients, setCollapsedClients] = useState<Record<string, boolean>>({});

  const toggleClientGroup = (clientId: string) => {
    setCollapsedClients(prev => ({ ...prev, [clientId]: !prev[clientId] }));
  };

  if (!currentUser) return null;

  const totalDocs = groupedDocs.reduce((sum, g) => sum + g.documents.length, 0);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      <PersistentContextHeader title="Document Repository" status="Active" />
      
      <div style={{ padding: '0 0.5rem' }}>
        <ContextualBackLink />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
              Documents
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              {totalDocs} documents across {groupedDocs.length} client{groupedDocs.length !== 1 ? 's' : ''}.
            </p>
          </div>

          {/* Stage 1 Search Bar (Ch09b) */}
          <div style={{ width: '300px' }}>
            <input
              type="text"
              placeholder="🔍 Search documents or client..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '8px 12px',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
              }}
            />
          </div>
        </div>

        {groupedDocs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No documents found matching query.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {groupedDocs.map((group) => {
              const isCollapsed = collapsedClients[group.clientId] || false;

              return (
                <div key={group.clientId} style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}>
                  {/* Collapsible Group Header (Ch09a) */}
                  <div
                    onClick={() => toggleClientGroup(group.clientId)}
                    style={{
                      padding: '1rem 1.5rem',
                      backgroundColor: 'var(--surface-elevated)',
                      borderBottom: isCollapsed ? 'none' : '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{isCollapsed ? '▶' : '▼'}</span>
                      <h3 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 600, fontSize: '1.1rem' }}>
                        {group.clientName}
                      </h3>
                      <span style={{ backgroundColor: 'var(--surface)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {group.documents.length}
                      </span>
                    </div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {isCollapsed ? 'Click to expand' : 'Click to collapse'}
                    </span>
                  </div>

                  {/* Document Rows */}
                  {!isCollapsed && (
                    <div style={{ padding: '0.5rem 0' }}>
                      {group.documents.map((doc, dIdx) => {
                        const dataState = getDocDataState(doc.type);

                        return (
                          <React.Fragment key={doc.id}>
                            <div
                              id={`doc-${doc.id}`}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '0.75rem 1.5rem',
                                borderBottom: dIdx < group.documents.length - 1 ? '1px solid var(--border)' : 'none',
                              }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div>
                                  <div style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 500 }}>
                                    {doc.name}
                                  </div>
                                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    {doc.type} · {doc.returnYear} Return
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                {/* Challenge 08 Interaction State Token */}
                                <InteractionStateToken state={dataState} />

                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', minWidth: '80px', textAlign: 'right' }}>
                                  {new Date(doc.uploadedAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <RelatedObjectsPanel objectId={doc.id} />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

