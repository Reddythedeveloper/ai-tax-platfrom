import { useMemo, useState } from 'react';
import { useSession } from '../contexts/SessionContext';
import {
  getClients,
  getReturnsByClient,
  getTasksByReturn,
  getDocumentsByReturn,
  getMessagesByReturn
} from '../data/mockDb';
import type { Task } from '../data/schema';

/**
 * NewClientHome — Ch03 "Where to Start"
 * Task-list-first homepage for clients with onboardingStatus "new".
 * First item is visually emphasized as "Start here".
 * No modal, no walkthrough, no forced tutorial — clarity from layout alone.
 *
 * SIMULATED: All data from shared mock layer.
 */

type Urgency = 'overdue' | 'today' | 'this_week' | 'next_week' | 'later';

function getUrgency(dueDate: string): Urgency {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate);
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());

  const diffMs = dueDay.getTime() - today.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 7) return 'this_week';
  if (diffDays <= 14) return 'next_week';
  return 'later';
}

const urgencyOrder: Record<Urgency, number> = {
  overdue: 0,
  today: 1,
  this_week: 2,
  next_week: 3,
  later: 4,
};

const statusOrder: Record<string, number> = {
  open: 0,
  in_progress: 1,
  blocked: 2,
  done: 3,
};

function urgencyLabel(u: Urgency): string {
  switch (u) {
    case 'overdue': return 'Overdue';
    case 'today': return 'Due Today';
    case 'this_week': return 'Due This Week';
    case 'next_week': return 'Due Next Week';
    case 'later': return 'Upcoming';
  }
}

function urgencyColor(u: Urgency): string {
  switch (u) {
    case 'overdue': return 'var(--danger)';
    case 'today': return 'var(--warning)';
    case 'this_week': return 'var(--warning)';
    default: return 'var(--text-muted)';
  }
}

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
      padding: '4px 10px',
      borderRadius: '4px',
      fontSize: '0.8rem',
      fontWeight: 600,
    }}>
      {s.label}
    </span>
  );
}

export default function NewClientHome() {
  const { currentUser } = useSession();

  const data = useMemo(() => {
    if (!currentUser) return null;
    const clients = getClients();
    const client = clients.find(c => c.userId === currentUser.id);
    if (!client) return null;

    const returns = getReturnsByClient(client.id);
    const currentReturn = returns[0];
    if (!currentReturn) return null;

    const allTasks = getTasksByReturn(currentReturn.id);
    const documents = getDocumentsByReturn(currentReturn.id);
    const messages = getMessagesByReturn(currentReturn.id);

    // Sort tasks by urgency (computed from dueDate), then by status
    const sortedTasks = [...allTasks].sort((a, b) => {
      const aUrg = urgencyOrder[getUrgency(a.dueDate)];
      const bUrg = urgencyOrder[getUrgency(b.dueDate)];
      if (aUrg !== bUrg) return aUrg - bUrg;
      const aStat = statusOrder[a.status] ?? 4;
      const bStat = statusOrder[b.status] ?? 4;
      return aStat - bStat;
    });

    return { client, currentReturn, tasks: sortedTasks, documents, messages };
  }, [currentUser]);

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading...</div>;
  }

  const { currentReturn, tasks, documents, messages } = data;
  const heroTask: Task | undefined = tasks[0];
  const remainingTasks = tasks.slice(1);
  const actionMessages = messages.filter(m => m.requiresAction && m.ownerOfNextAction === currentUser.id);

  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const totalTasksCount = tasks.length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Welcome header */}
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{
          color: 'var(--text-primary)',
          fontSize: '1.75rem',
          margin: '0 0 0.5rem 0',
          fontWeight: 700,
          letterSpacing: '-0.5px'
        }}>
          Welcome, {currentUser.name}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>
          Let's get your {currentReturn.taxYear} tax return started. Here's what we need from you.
        </p>
      </header>

      {/* Permissions Statement */}
      <div style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Your access</h3>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
          You can view your return and upload documents; edits require preparer approval.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '2rem', alignItems: 'start' }}>
        {/* Main column — tasks */}
        <div>
          {/* Progress Bar */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>Onboarding Progress</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{completedTasksCount} of {totalTasksCount} items complete</span>
            </div>
            <div style={{ height: '8px', backgroundColor: 'var(--surface-elevated)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progressPercent}%`, backgroundColor: 'var(--success)', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* Hero "Start here" card */}
          {heroTask && (() => {
            const urg = getUrgency(heroTask.dueDate);
            return (
              <div
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  borderLeft: '4px solid var(--accent)',
                  borderRadius: '10px',
                  padding: '1.75rem',
                  marginBottom: '2rem',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
                onMouseOver={e => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,102,241,0.15)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{
                    color: 'var(--accent)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}>
                    ⭐ START HERE
                  </span>
                  {urg === 'overdue' && (
                    <span style={{
                      backgroundColor: 'var(--danger-subtle)',
                      color: 'var(--danger)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                    }}>
                      Overdue
                    </span>
                  )}
                </div>

                <h2 style={{
                  color: 'var(--text-primary)',
                  fontSize: '1.3rem',
                  margin: '0 0 0.5rem 0',
                  fontWeight: 600,
                }}>
                  {heroTask.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', margin: '0 0 1.25rem 0', lineHeight: 1.6, fontSize: '0.9rem' }}>
                  Please provide this document to keep your tax return moving forward.
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: urgencyColor(urg), fontSize: '0.85rem', fontWeight: 500 }}>
                    Due: {formatDate(heroTask.dueDate)}
                    {urg !== 'later' && ` · ${urgencyLabel(urg)}`}
                  </span>
                  <span style={{
                    color: 'var(--accent)',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    Get started →
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Remaining tasks */}
          <div>
            <h3 style={{
              color: 'var(--text-primary)',
              fontSize: '1rem',
              margin: '0 0 0.75rem 0',
              fontWeight: 600,
            }}>
              Other Tasks ({remainingTasks.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {remainingTasks.length > 0 && (() => {
                const visibleTasks = isExpanded ? remainingTasks : remainingTasks.slice(0, 1);
                return (
                  <>
                    {visibleTasks.map(task => {
                      const urg = getUrgency(task.dueDate);
                      return (
                        <div
                          key={task.id}
                          style={{
                            backgroundColor: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            padding: '1rem 1.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            opacity: task.status === 'done' ? 0.5 : 1,
                            cursor: 'pointer',
                            transition: 'background-color 0.15s ease',
                          }}
                          onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
                          onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                        >
                          <div style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: statusDotColor(task.status),
                            flexShrink: 0,
                          }} />

                          <div style={{ flex: 1 }}>
                            <div style={{
                              color: 'var(--text-primary)',
                              fontWeight: 500,
                              fontSize: '0.9rem',
                              textDecoration: task.status === 'done' ? 'line-through' : 'none',
                            }}>
                              {task.title}
                            </div>
                            <span style={{ color: urgencyColor(urg), fontSize: '0.8rem' }}>
                              {formatDate(task.dueDate)} · {urgencyLabel(urg)}
                            </span>
                          </div>

                          {task.ownerRole !== 'taxpayer' && (
                            <span style={{
                              backgroundColor: 'var(--surface-elevated)',
                              color: 'var(--text-muted)',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '0.7rem',
                              textTransform: 'capitalize',
                            }}>
                              {task.ownerRole}
                            </span>
                          )}

                          <span style={{
                            backgroundColor: statusDotColor(task.status),
                            color: '#fff',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                          }}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </div>
                      );
                    })}
                    {remainingTasks.length > 1 && (
                      <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent)',
                          padding: '0.5rem',
                          cursor: 'pointer',
                          fontWeight: 500,
                          textAlign: 'center',
                          marginTop: '0.5rem',
                          fontSize: '0.9rem'
                        }}
                      >
                        {isExpanded ? 'Show less' : `Show ${remainingTasks.length - 1} more items`}
                      </button>
                    )}
                  </>
                );
              })()}

              {remainingTasks.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem' }}>
                  No other tasks right now — you're almost done!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar — quick info */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Return Status */}
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '1.25rem',
          }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Return Status
            </div>
            <ReturnStatusBadge status={currentReturn.status} />
          </div>

          {/* Documents */}
          <div
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1.25rem',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <span>📄</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Documents</span>
              </div>
              <span style={{
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                padding: '2px 10px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}>
                {documents.length}
              </span>
            </div>
          </div>

          {/* Messages */}
          <div
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1.25rem',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <span>✉️</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Messages</span>
              </div>
              {actionMessages.length > 0 ? (
                <span style={{
                  backgroundColor: 'rgba(245,158,11,0.2)',
                  color: 'var(--warning)',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}>
                  {actionMessages.length} action needed
                </span>
              ) : (
                <span style={{
                  backgroundColor: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}>
                  {messages.length}
                </span>
              )}
            </div>
          </div>

          {/* Tax Year info */}
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '1.25rem',
          }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              Tax Year
            </div>
            <span style={{ color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: 700 }}>
              {currentReturn.taxYear}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
