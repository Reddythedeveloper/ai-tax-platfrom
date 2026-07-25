import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getClients, getTasksByClient } from '../data/mockDb';
import { getUrgency, urgencyLabel, urgencyColor } from '../utils/urgency';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import { useLocalSearch } from '../hooks/useLocalSearch';
import type { Task, DataState } from '../data/schema';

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

// Map task status to Challenge 08 Interaction State
function getTaskDataState(task: Task): DataState {
  if (task.status === 'done') return 'verified';
  if (task.status === 'blocked') return 'requires_approval';
  return 'editable';
}

export default function TasksPage() {
  const { currentUser } = useSession();
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const highlightTaskId = searchParams.get('highlight') || paramId;

  const data = useMemo(() => {
    if (!currentUser) return null;
    const clients = getClients();
    const client = clients.find(c => c.userId === currentUser.id);
    if (!client) return null;

    const allTasks = getTasksByClient(client.id);
    return { client, tasks: allTasks };
  }, [currentUser]);

  // Stage 1 Local Search (Ch09b)
  const { query, setQuery, filteredItems: searchedTasks } = useLocalSearch(
    data ? data.tasks : [],
    ['title', 'status', 'ownerRole']
  );

  useEffect(() => {
    if (highlightTaskId && data) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`task-${highlightTaskId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.style.border = '2px solid var(--accent)';
          el.style.backgroundColor = 'rgba(168, 85, 247, 0.08)';
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [highlightTaskId, data]);

  // Progressive Disclosure: Collapsible Urgency Groups (Ch09a)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (groupKey: string) => {
    setCollapsedGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const groupedTasks = useMemo(() => {
    const groups: Record<'overdue' | 'due_soon' | 'later', Task[]> = {
      overdue: [],
      due_soon: [],
      later: [],
    };

    searchedTasks.forEach(task => {
      const urg = getUrgency(task.dueDate);
      if (urg === 'overdue') groups.overdue.push(task);
      else if (urg === 'today' || urg === 'this_week' || urg === 'next_week') groups.due_soon.push(task);
      else groups.later.push(task);
    });

    // Sort within each group by status
    const sortFn = (a: Task, b: Task) => (statusOrder[a.status] ?? 4) - (statusOrder[b.status] ?? 4);
    groups.overdue.sort(sortFn);
    groups.due_soon.sort(sortFn);
    groups.later.sort(sortFn);

    return groups;
  }, [searchedTasks]);

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading...</div>;
  }

  const { tasks } = data;
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const totalTasksCount = tasks.length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const renderGroup = (key: 'overdue' | 'due_soon' | 'later', label: string, color: string) => {
    const groupTasks = groupedTasks[key];
    if (groupTasks.length === 0) return null;
    const isCollapsed = collapsedGroups[key] || false;

    return (
      <div key={key} style={{ marginBottom: '1.5rem' }}>
        {/* Collapsible Header (Ch09a) */}
        <div
          onClick={() => toggleGroup(key)}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--surface-elevated)',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            borderLeft: `4px solid ${color}`,
            marginBottom: isCollapsed ? 0 : '0.75rem',
            userSelect: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{isCollapsed ? '▶' : '▼'}</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem' }}>{label}</span>
            <span style={{ backgroundColor: 'var(--surface)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
              {groupTasks.length}
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {isCollapsed ? 'Click to expand' : 'Click to collapse'}
          </span>
        </div>

        {/* Task Rows */}
        {!isCollapsed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {groupTasks.map(task => {
              const urg = getUrgency(task.dueDate);
              const dataState = getTaskDataState(task);

              return (
                <div
                  key={task.id}
                  id={`task-${task.id}`}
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

                    {/* Challenge 08 Interaction State Token */}
                    <InteractionStateToken state={dataState} />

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
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <ContextualBackLink />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
            Tasks
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            {totalTasksCount} total tasks ({completedTasksCount} complete)
          </p>
        </div>

        {/* Stage 1 Search Bar (Ch09b) */}
        <div style={{ width: '300px' }}>
          <input
            type="text"
            placeholder="🔍 Search tasks..."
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

      {searchedTasks.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No tasks found matching query.</p>
      ) : (
        <div>
          {renderGroup('overdue', 'Overdue / Immediate Action Required', 'var(--danger)')}
          {renderGroup('due_soon', 'Due Soon', 'var(--warning)')}
          {renderGroup('later', 'Later / Normal Priority', 'var(--text-muted)')}
        </div>
      )}
    </div>
  );
}

