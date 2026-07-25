import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getClients, getTasksByClient } from '../data/mockDb';
import { getUrgency, urgencyOrder, urgencyLabel, urgencyColor } from '../utils/urgency';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';

const statusOrder: Record<string, number> = {
  open: 0,
  in_progress: 1,
  blocked: 2,
  done: 3,
};

function statusDotColor(status: string): string {
  switch (status) {
    case 'open': return 'var(--accent)';
    case 'in_progress': return 'var(--warning)';
    case 'blocked': return 'var(--text-muted)';
    case 'done': return 'var(--success)';
    default: return 'var(--text-muted)';
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TasksPage() {
  const { currentUser } = useSession();

  const data = useMemo(() => {
    if (!currentUser) return null;
    const clients = getClients();
    const client = clients.find(c => c.userId === currentUser.id);
    if (!client) return null;

    const allTasks = getTasksByClient(client.id);

    // Sort tasks by urgency (computed from dueDate), then by status
    const sortedTasks = [...allTasks].sort((a, b) => {
      const aUrg = urgencyOrder[getUrgency(a.dueDate)];
      const bUrg = urgencyOrder[getUrgency(b.dueDate)];
      if (aUrg !== bUrg) return aUrg - bUrg;
      const aStat = statusOrder[a.status] ?? 4;
      const bStat = statusOrder[b.status] ?? 4;
      return aStat - bStat;
    });

    return { client, tasks: sortedTasks };
  }, [currentUser]);

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading...</div>;
  }

  const { tasks } = data;
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const totalTasksCount = tasks.length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <ContextualBackLink />
      <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
        Tasks
      </h1>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 2rem 0' }}>
        {totalTasksCount} total tasks ({completedTasksCount} complete)
      </p>

      {/* Progress Bar */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>Overall Progress</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{progressPercent}%</span>
        </div>
        <div style={{ height: '8px', backgroundColor: 'var(--surface-elevated)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPercent}%`, backgroundColor: 'var(--success)', transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {tasks.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No tasks found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tasks.map(task => {
            const urg = getUrgency(task.dueDate);
            return (
              <div
                key={task.id}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  opacity: task.status === 'done' ? 0.6 : 1,
                }}
              >
                <div style={{
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: statusDotColor(task.status),
                    marginTop: '6px',
                    flexShrink: 0,
                  }} />

                  <div style={{ flex: 1 }}>
                    <div style={{
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '1.1rem',
                      marginBottom: '0.25rem',
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    }}>
                      {task.title}
                    </div>
                    <span style={{ color: urgencyColor(urg), fontSize: '0.85rem', fontWeight: 500 }}>
                      Due: {formatDate(task.dueDate)} · {urgencyLabel(urg)}
                    </span>
                  </div>

                  {task.ownerRole !== 'taxpayer' && (
                    <span style={{
                      backgroundColor: 'var(--surface-elevated)',
                      color: 'var(--text-muted)',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      textTransform: 'capitalize',
                      fontWeight: 500,
                    }}>
                      {task.ownerRole}
                    </span>
                  )}

                  <span style={{
                    backgroundColor: statusDotColor(task.status),
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                  }}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                
                {/* Contextual Relationships */}
                <RelatedObjectsPanel objectId={task.id} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
