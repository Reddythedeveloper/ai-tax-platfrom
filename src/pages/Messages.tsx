import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getMessagesByReturn, getClients, getReturnsByClient, getReturnsByPreparer, getMessages } from '../data/mockDb';
import { seedUsers } from '../data/seed';
import MessageThread from '../components/MessageThread';
import OpenRequestsPanel from '../components/OpenRequestsPanel';

export default function Messages() {
  const { currentUser, activeRole } = useSession();

  const data = useMemo(() => {
    if (!currentUser) return null;

    let allMessages: ReturnType<typeof getMessages> = [];

    if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
      // Client: get messages from their own returns only
      const clients = getClients();
      const client = clients.find(c => c.userId === currentUser.id);
      if (client) {
        const returns = getReturnsByClient(client.id);
        for (const ret of returns) {
          allMessages.push(...getMessagesByReturn(ret.id));
        }
      }
      // Filter: clients can only see client_visible messages
      allMessages = allMessages.filter(m => m.visibility === 'client_visible');
    } else {
      // Staff: get messages from all returns assigned to them
      const myReturns = getReturnsByPreparer(currentUser.id);
      if (myReturns.length > 0) {
        for (const ret of myReturns) {
          allMessages.push(...getMessagesByReturn(ret.id));
        }
      } else {
        // Fallback: show all messages for reviewers or other staff
        allMessages = getMessages();
      }
    }

    // Sort descending by createdAt (the actual schema field)
    allMessages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { messages: allMessages };
  }, [currentUser, activeRole]);

  if (!currentUser || !data) return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', height: 'calc(100vh - 150px)' }}>
      {/* Main Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>Messages</h2>
          <button style={{
            backgroundColor: 'var(--accent)',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: 'pointer'
          }} onClick={() => alert('New Message: You must select a Document or Task to anchor this thread. Freestanding messages are not allowed.')}>
            + New Message
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
          {data.messages.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem' }}>No messages found.</div>
          ) : (
            data.messages.map(msg => <MessageThread key={msg.id} message={msg} />)
          )}
        </div>
      </div>

      {/* Sidebar: Open Requests */}
      <div style={{ overflowY: 'auto' }}>
        <OpenRequestsPanel messages={data.messages} users={seedUsers} activeRole={activeRole || 'taxpayer'} />
      </div>
    </div>
  );
}
