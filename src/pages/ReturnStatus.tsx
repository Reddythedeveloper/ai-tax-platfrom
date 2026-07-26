import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getReturnsByClient, getClients, getTasksByReturn, getUserName, getReturns } from '../data/mockDb';
import StatusStepper from '../components/StatusStepper';
import BlockedBanner from '../components/BlockedBanner';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import { getStatusLabel } from '../data/statusLabels';
import { isClientRole } from '../data/schema';

export default function ReturnStatus() {
  const { id: returnId } = useParams<{ id: string }>();
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();

  const data = useMemo(() => {
    // For mock purposes, find the return across all clients
    const clients = getClients();
    let currentReturn = null;
    for (const c of clients) {
      const returns = getReturnsByClient(c.id);
      const found = returns.find(r => r.id === returnId);
      if (found) {
        currentReturn = found;
        break;
      }
    }

    if (!currentReturn) return null;

    const tasks = getTasksByReturn(currentReturn.id);
    return { currentReturn, tasks };
  }, [returnId]);

  if (!currentUser || !data) return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Return not found.</div>;

  const { currentReturn, tasks } = data;
  const isBlocked = currentReturn.status === 'blocked';
  
  // Find blocker info (simplistic mock: find first overdue/actionable task)
  const blockingTask = tasks.find(t => t.status !== 'done' && isClientRole(t.ownerRole)) || tasks[0];
  const blockerOwner = blockingTask ? getUserName(blockingTask.ownerUserId) : 'Unknown';

  const completedTasks = tasks.filter(t => t.status === 'done');
  const upcomingTasks = tasks.filter(t => t.status !== 'done').slice(0, 2);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <ContextualBackLink />
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0', fontSize: '1.75rem', fontWeight: 700 }}>
          {currentReturn.taxYear} Tax Return
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', margin: 0 }}>
          Status: <strong style={{ color: 'var(--text-primary)' }}>{getStatusLabel(currentReturn.status, activeRole || 'preparer')}</strong>
        </p>
      </header>

      {isBlocked && blockingTask && (
        <BlockedBanner
          blockerName={blockingTask.title}
          ownerName={blockerOwner}
          actionText="Review Blocker & Docs →"
          onAction={() => navigate(`/returns/${currentReturn.id}/review${blockingTask.linkedDocumentId ? `?doc=${blockingTask.linkedDocumentId}` : ''}`)}
        />
      )}

      <div style={{ marginBottom: '3rem' }}>
        <StatusStepper currentStatus={currentReturn.status} activeRole={activeRole || 'preparer'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        {/* Left Column: What's already happened */}
        <div>
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>
            What's already happened
          </h2>
          {completedTasks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No completed milestones yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {completedTasks.map(task => (
                <div key={task.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</div>
                  <div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{task.title}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Completed</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: What happens next */}
        <div>
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>
            What happens next
          </h2>
          {upcomingTasks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Nothing pending right now.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upcomingTasks.map((task, idx) => (
                <div key={task.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: 600
                  }}>
                    {idx + 1}
                  </div>
                  <div
                    onClick={() => navigate(`/returns/${currentReturn.id}/review${task.linkedDocumentId ? `?doc=${task.linkedDocumentId}` : ''}`)}
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '1rem',
                      flex: 1,
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                  >
                    <div style={{ color: 'var(--text-primary)', fontWeight: 500, marginBottom: '0.25rem' }}>{task.title}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      Owner: {task.ownerRole.charAt(0).toUpperCase() + task.ownerRole.slice(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: '3rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
        <RelatedObjectsPanel objectId={currentReturn.id} />
      </div>
    </div>
  );
}
