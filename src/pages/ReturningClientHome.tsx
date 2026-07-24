import { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getClients, getReturnsByClient, getTasksByReturn, getDocumentsByReturn, getMessagesByReturn } from '../data/mockDb';

function ReturnStatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, { bg: string; text: string; label: string }> = {
    not_started: { bg: 'rgba(107,114,128,0.2)', text: '#9ca3af', label: 'Not Started' },
    gathering_docs: { bg: 'rgba(245,158,11,0.2)', text: '#f59e0b', label: 'Gathering Documents' },
    in_preparation: { bg: 'rgba(99,102,241,0.2)', text: '#818cf8', label: 'In Preparation' },
    pending_review: { bg: 'rgba(168,85,247,0.2)', text: '#a855f7', label: 'Pending Review' },
    pending_client_action: { bg: 'rgba(245,158,11,0.2)', text: '#f59e0b', label: 'Action Needed' },
    filed: { bg: 'rgba(34,197,94,0.2)', text: '#22c55e', label: 'Filed' },
    blocked: { bg: 'rgba(239,68,68,0.2)', text: '#ef4444', label: 'Blocked' },
  };

  const s = statusMap[status] || { bg: '#374151', text: '#9ca3af', label: status };

  return (
    <span style={{
      backgroundColor: s.bg,
      color: s.text,
      padding: '6px 12px',
      borderRadius: '4px',
      fontSize: '0.9rem',
      fontWeight: 600,
    }}>
      {s.label}
    </span>
  );
}

export default function ReturningClientHome() {
  const { currentUser } = useSession();

  const data = useMemo(() => {
    if (!currentUser) return null;
    const clients = getClients();
    const client = clients.find(c => c.userId === currentUser.id);
    if (!client) return null;

    const returns = getReturnsByClient(client.id);
    const currentReturn = returns[0];
    if (!currentReturn) return null;

    const tasks = getTasksByReturn(currentReturn.id);
    const documents = getDocumentsByReturn(currentReturn.id);
    const messages = getMessagesByReturn(currentReturn.id);

    return { client, currentReturn, tasks, documents, messages };
  }, [currentUser]);

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading...</div>;
  }

  const { currentReturn, tasks, documents, messages } = data;
  const actionMessages = messages.filter(m => m.requiresAction && m.ownerOfNextAction === currentUser.id);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 700 }}>
          Welcome back, {currentUser.name}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', margin: 0 }}>
          Here is the status of your {currentReturn.taxYear} tax return.
        </p>
      </header>

      {/* Permissions Statement */}
      <div style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Your access</h3>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
          You can view your return and upload documents; edits require preparer approval.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'start' }}>
        <div>
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '2rem',
            marginBottom: '2rem'
          }}>
            <h2 style={{ color: 'var(--text-secondary)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
              Current Return Status
            </h2>
            <div style={{ marginBottom: '1.5rem' }}>
              <ReturnStatusBadge status={currentReturn.status} />
            </div>
            <p style={{ color: 'var(--text-muted)' }}>
              Your preparer is currently working on your return. You will be notified if any further action is required.
            </p>
          </div>

          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 600 }}>
              Recent Activity
            </h3>
            <div style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1.5rem'
            }}>
              {documents.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {documents.slice(0, 3).map(doc => (
                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>📄</span>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>Uploaded {doc.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(doc.uploadedAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No recent activity.</p>
              )}
            </div>
          </div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Documents Link */}
          <div style={{
            backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <span>📄</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Documents</span>
              </div>
              <span style={{ backgroundColor: 'var(--surface-elevated)', color: 'var(--text-primary)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                {documents.length}
              </span>
            </div>
          </div>

          {/* Messages Link */}
          <div style={{
            backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <span>✉️</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Messages</span>
              </div>
              {actionMessages.length > 0 ? (
                <span style={{ backgroundColor: 'rgba(245,158,11,0.2)', color: 'var(--warning)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                  {actionMessages.length} action needed
                </span>
              ) : (
                <span style={{ backgroundColor: 'var(--surface-elevated)', color: 'var(--text-primary)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                  {messages.length}
                </span>
              )}
            </div>
          </div>

          {/* Tasks Link */}
          <div style={{
            backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <span>✅</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Tasks</span>
              </div>
              <span style={{ backgroundColor: 'var(--surface-elevated)', color: 'var(--text-primary)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                {tasks.filter(t => t.status !== 'done').length} remaining
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
