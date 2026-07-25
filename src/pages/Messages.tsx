import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getMessagesByReturn, getClients, getReturnsByClient, getReturnsByPreparer, getMessages, getUsers, getClientNameByClientId, getReturnById } from '../data/mockDb';
import MessageThread from '../components/MessageThread';
import OpenRequestsPanel from '../components/OpenRequestsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import PersistentContextHeader from '../components/PersistentContextHeader';
import { useLocalSearch } from '../hooks/useLocalSearch';
import NewMessageModal from '../components/NewMessageModal';

export default function Messages() {
  const { currentUser, activeRole } = useSession();
  const [searchParams] = useSearchParams();
  const highlightThreadId = searchParams.get('thread');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const data = useMemo(() => {
    if (!currentUser) return null;

    let allMessages: ReturnType<typeof getMessages> = [];

    if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
      const clients = getClients();
      const client = clients.find(c => c.userId === currentUser.id);
      if (client) {
        const returns = getReturnsByClient(client.id);
        for (const ret of returns) {
          allMessages.push(...getMessagesByReturn(ret.id));
        }
      }
      allMessages = allMessages.filter(m => m.visibility === 'client_visible');
    } else {
      const myReturns = getReturnsByPreparer(currentUser.id);
      if (myReturns.length > 0) {
        for (const ret of myReturns) {
          allMessages.push(...getMessagesByReturn(ret.id));
        }
      } else {
        allMessages = getMessages();
      }
    }

    allMessages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { messages: allMessages };
  }, [currentUser, activeRole, refreshCounter]);

  // Stage 1 Local Search (Ch09b)
  const { query, setQuery, filteredItems: searchedMessages } = useLocalSearch(
    data ? data.messages : [],
    ['content', 'returnId', 'threadId']
  );

  // Group searched messages by return/anchor object (Ch09a)
  const groupedMessages = useMemo(() => {
    const map = new Map<string, { returnId: string; title: string; messages: typeof searchedMessages }>();
    for (const msg of searchedMessages) {
      if (!map.has(msg.returnId)) {
        const ret = getReturnById(msg.returnId);
        const cName = ret ? getClientNameByClientId(ret.clientId) : msg.returnId;
        const title = ret ? `${cName} (${ret.taxYear} Return)` : `Return ${msg.returnId}`;
        map.set(msg.returnId, { returnId: msg.returnId, title, messages: [] });
      }
      map.get(msg.returnId)!.messages.push(msg);
    }
    return Array.from(map.values());
  }, [searchedMessages]);

  // Collapsible state (Ch09a)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (retId: string) => {
    setCollapsedGroups(prev => ({ ...prev, [retId]: !prev[retId] }));
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (highlightThreadId) {
      setTimeout(() => {
        const threadEl = document.getElementById(`thread-${highlightThreadId}`);
        if (threadEl) threadEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    const savedScroll = sessionStorage.getItem('messagesScrollPos');
    if (savedScroll) {
      el.scrollTop = parseInt(savedScroll, 10);
    }

    const handleScroll = () => {
      sessionStorage.setItem('messagesScrollPos', el.scrollTop.toString());
    };
    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, [highlightThreadId, data]);

  if (!currentUser || !data) return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', overflow: 'hidden' }}>
      <PersistentContextHeader title="Messages Feed" status="Active" />

      <div style={{ padding: '0 1.25rem' }}>
        <ContextualBackLink />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', flex: 1, minHeight: 0, padding: '0 1.25rem 1.25rem 1.25rem' }}>
        {/* Main Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>
              Messages ({searchedMessages.length})
            </h2>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              {/* Stage 1 Search Bar (Ch09b) */}
              <input
                type="text"
                placeholder="🔍 Search messages..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  width: '240px',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  padding: '6px 10px',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                }}
              />

              <button style={{
                backgroundColor: 'var(--accent)',
                color: '#fff',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.85rem'
              }} onClick={() => setIsNewModalOpen(true)}>
                + New Message
              </button>
            </div>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
            {groupedMessages.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem' }}>No messages found matching query.</div>
            ) : (
              groupedMessages.map(group => {
                const isCollapsed = collapsedGroups[group.returnId] || false;

                return (
                  <div key={group.returnId} style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    marginBottom: '1.25rem',
                    overflow: 'hidden',
                  }}>
                    {/* Collapsible Group Header (Ch09a) */}
                    <div
                      onClick={() => toggleGroup(group.returnId)}
                      style={{
                        padding: '0.85rem 1.25rem',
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
                        <h3 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 600, fontSize: '1.05rem' }}>
                          {group.title}
                        </h3>
                        <span style={{ backgroundColor: 'var(--surface)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                          {group.messages.length}
                        </span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {isCollapsed ? 'Click to expand' : 'Click to collapse'}
                      </span>
                    </div>

                    {/* Messages in Group */}
                    {!isCollapsed && (
                      <div style={{ padding: '1rem' }}>
                        {group.messages.map(msg => (
                          <div key={msg.id} id={`thread-${msg.threadId}`}>
                            <MessageThread message={msg} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar: Open Requests */}
        <div style={{ overflowY: 'auto' }}>
          <OpenRequestsPanel messages={data.messages} users={getUsers()} activeRole={activeRole || 'taxpayer'} />
        </div>
      </div>

      <NewMessageModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onMessageSent={() => setRefreshCounter(c => c + 1)}
      />
    </div>
  );
}

