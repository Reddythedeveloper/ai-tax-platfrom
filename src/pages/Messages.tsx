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
import { isClientRole } from '../data/schema';

export default function Messages() {
  const { currentUser, activeRole } = useSession();
  const [searchParams] = useSearchParams();
  const highlightThreadId = searchParams.get('highlight') || searchParams.get('thread');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [targetRecipientId, setTargetRecipientId] = useState<string | undefined>(undefined);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const allUsers = useMemo(() => getUsers(), []);

  const data = useMemo(() => {
    if (!currentUser) return null;

    let allMessages: ReturnType<typeof getMessages> = [];

    if (isClientRole(activeRole || '')) {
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

  // Stage 1 Local Search
  const { query, setQuery, filteredItems: searchedMessages } = useLocalSearch(
    data ? data.messages : [],
    ['content', 'returnId', 'threadId']
  );

  // Group searched messages by return/anchor object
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

  // Collapsible state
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
  }, [highlightThreadId]);

  const handleOpenNewMessageForRecipient = (recId?: string) => {
    setTargetRecipientId(recId);
    setIsNewModalOpen(true);
  };

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading messages...</div>;
  }

  const pageTitle = isClientRole(activeRole || '') ? 'Messages with Tax Preparer' : 'Client & Staff Communications';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <PersistentContextHeader title="Client & Staff Communications" status="Messages" />

      <div style={{ padding: '0 1.25rem' }}>
        <ContextualBackLink />
      </div>

      {/* Internal Staff Directory Strip */}
      <div style={{
        margin: '0 1.25rem 1rem 1.25rem',
        padding: '12px 16px',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1rem' }}>💬</span>
          <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Internal Staff & Reviewers Directory:
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {currentUser.id !== 'user-2' && (
            <button
              onClick={() => handleOpenNewMessageForRecipient('user-2')}
              style={{
                backgroundColor: '#f3e8ff',
                color: '#6b21a8',
                border: '1px solid #c084fc',
                padding: '6px 14px',
                borderRadius: '16px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Send message to Michael Rodriguez (Senior Reviewer)"
            >
              <span>👤</span>
              <span>Michael Rodriguez (Senior Reviewer)</span>
              <span style={{ fontSize: '0.72rem', color: '#7e22ce' }}>→</span>
            </button>
          )}

          {currentUser.id !== 'user-1' && (
            <button
              onClick={() => handleOpenNewMessageForRecipient('user-1')}
              style={{
                backgroundColor: 'var(--accent-subtle)',
                color: 'var(--accent)',
                border: '1px solid var(--accent)',
                padding: '6px 14px',
                borderRadius: '16px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Send message to Sarah Chen (CPA Preparer)"
            >
              <span>👤</span>
              <span>Sarah Chen (CPA Preparer)</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>→</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', flex: 1, minHeight: 0, padding: '0 1.25rem 1.25rem 1.25rem' }}>
        
        {/* Messages Column */}
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              {pageTitle} ({searchedMessages.length})
            </h2>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="🔍 Search chats..."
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
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.85rem'
              }} onClick={() => handleOpenNewMessageForRecipient(undefined)}>
                + New Message
              </button>
            </div>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
            {groupedMessages.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem' }}>No messages found matching query.</div>
            ) : (
              groupedMessages.map(group => {
                const isCollapsed = collapsedGroups[group.returnId] !== false;

                return (
                  <div key={group.returnId} style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    marginBottom: '1.25rem',
                    overflow: 'visible',
                    boxShadow: 'var(--shadow-sm)'
                  }}>
                    {/* Collapsible Group Header */}
                    <div 
                      onClick={() => toggleGroup(group.returnId)}
                      style={{
                        padding: '0.75rem 1.25rem',
                        backgroundColor: 'var(--surface-elevated)',
                        borderBottom: isCollapsed ? 'none' : '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {isCollapsed ? '▶' : '▼'}
                        </span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '0.95rem' }}>
                          {group.title}
                        </span>
                        <span style={{ 
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text-secondary)',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          border: '1px solid var(--border)'
                        }}>
                          {group.messages.length}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {isCollapsed ? 'Click to expand' : 'Click to collapse'}
                      </span>
                    </div>

                    {/* Messages in Group */}
                    {!isCollapsed && (
                      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {group.messages.map(msg => (
                          <div key={msg.id} id={`thread-${msg.threadId}`}>
                            <MessageThread 
                              message={msg}
                              onReplySent={() => setRefreshCounter(c => c + 1)}
                            />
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

        {/* Sidebar Column: Open Requests */}
        <div style={{ overflowY: 'auto' }}>
          <OpenRequestsPanel
            messages={data.messages}
            users={allUsers}
            activeRole={activeRole || ''}
          />
        </div>

      </div>

      {/* New Message Modal with Recipient Pre-selection */}
      <NewMessageModal
        isOpen={isNewModalOpen}
        initialRecipientId={targetRecipientId}
        onClose={() => {
          setIsNewModalOpen(false);
          setTargetRecipientId(undefined);
        }}
        onMessageSent={() => setRefreshCounter(c => c + 1)}
      />
    </div>
  );
}
