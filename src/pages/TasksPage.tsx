import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getClients, getTasksByClient, getReturnsByPreparer, getTasks, updateTask, addTask } from '../data/mockDb';
import { getUrgency, urgencyLabel, urgencyColor } from '../utils/urgency';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import { useLocalSearch } from '../hooks/useLocalSearch';
import type { Task, DataState } from '../data/schema';
import { isClientRole } from '../data/schema';

const statusOrder: Record<string, number> = {
  open: 0,
  in_progress: 1,
  blocked: 2,
  done: 3,
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getTaskDataState(task: Task): DataState {
  if (task.status === 'done') return 'verified';
  if (task.status === 'blocked') return 'requires_approval';
  return 'editable';
}

export default function TasksPage() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const highlightTaskId = searchParams.get('highlight') || paramId;
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'open' | 'completed' | 'overdue'>('all');
  
  // Add Task Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('2026-04-15');

  const data = useMemo(() => {
    if (!currentUser) return null;
    const clients = getClients();

    if (isClientRole(activeRole || '')) {
      const client = clients.find(c => c.userId === currentUser.id);
      if (!client) return null;
      return { client, tasks: getTasksByClient(client.id) };
    }

    if (activeRole === 'preparer') {
      const myReturns = getReturnsByPreparer(currentUser.id);
      const myRetIds = new Set(myReturns.map(r => r.id));
      const preparerTasks = getTasks().filter(t => myRetIds.has(t.returnId));
      return { client: null, tasks: preparerTasks };
    }

    return { client: null, tasks: getTasks() };
  }, [currentUser, activeRole, refreshCounter]);

  // Contextual Navigation Handler for "Resolve Task →"
  const handleResolveTaskNavigation = (task: Task) => {
    const titleLower = task.title.toLowerCase();
    
    if (task.linkedDocumentId || titleLower.includes('w-2') || titleLower.includes('1099') || titleLower.includes('document') || titleLower.includes('upload')) {
      navigate(`/documents${task.linkedDocumentId ? `?doc=${task.linkedDocumentId}` : ''}`);
    } else if (titleLower.includes('questionnaire') || titleLower.includes('onboarding') || titleLower.includes('answer')) {
      navigate('/onboarding/questionnaire');
    } else if (task.linkedMessageId || titleLower.includes('message') || titleLower.includes('chat') || titleLower.includes('clarify')) {
      navigate('/messages');
    } else {
      navigate(`/returns/${task.returnId}/review?tab=tasks&highlight=${task.id}`);
    }
  };

  // Direct Status Toggle Handler
  const handleToggleTaskStatus = (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'done' ? 'open' : 'done';
    updateTask(taskId, { status: nextStatus });
    setRefreshCounter(c => c + 1);
  };

  // Handle Add New Task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const returnId = data?.tasks[0]?.returnId || 'ret-1';
    const newTaskObj: Task = {
      id: `task-${Date.now()}`,
      returnId: returnId,
      title: newTaskTitle.trim(),
      status: 'open',
      ownerUserId: currentUser?.id || 'user-1',
      ownerRole: activeRole || 'salaried_employee',
      dueDate: newTaskDueDate,
    };

    addTask(newTaskObj);
    setNewTaskTitle('');
    setIsAddModalOpen(false);
    setRefreshCounter(c => c + 1);
  };

  const { query, setQuery, filteredItems: searchedTasks } = useLocalSearch(
    data ? data.tasks : [],
    ['title', 'status', 'ownerRole']
  );

  // Tab Filtering
  const filteredTasks = useMemo(() => {
    return searchedTasks.filter(task => {
      const urg = getUrgency(task.dueDate);
      if (activeFilterTab === 'open') return task.status !== 'done';
      if (activeFilterTab === 'completed') return task.status === 'done';
      if (activeFilterTab === 'overdue') return urg === 'overdue' && task.status !== 'done';
      return true;
    });
  }, [searchedTasks, activeFilterTab]);

  useEffect(() => {
    if (highlightTaskId && data) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`task-${highlightTaskId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.style.border = '2px solid var(--accent)';
          el.style.backgroundColor = 'var(--accent-subtle)';
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [highlightTaskId, data]);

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

    filteredTasks.forEach(task => {
      const urg = getUrgency(task.dueDate);
      if (urg === 'overdue') groups.overdue.push(task);
      else if (urg === 'today' || urg === 'this_week' || urg === 'next_week') groups.due_soon.push(task);
      else groups.later.push(task);
    });

    const sortFn = (a: Task, b: Task) => (statusOrder[a.status] ?? 4) - (statusOrder[b.status] ?? 4);
    groups.overdue.sort(sortFn);
    groups.due_soon.sort(sortFn);
    groups.later.sort(sortFn);

    return groups;
  }, [filteredTasks]);

  if (!currentUser || !data) {
    return <div style={{ color: 'var(--text-primary)', padding: '2rem' }}>Loading...</div>;
  }

  const { tasks } = data;
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const openTasksCount = tasks.filter(t => t.status !== 'done').length;
  const overdueTasksCount = tasks.filter(t => getUrgency(t.dueDate) === 'overdue' && t.status !== 'done').length;
  const totalTasksCount = tasks.length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const renderGroup = (key: 'overdue' | 'due_soon' | 'later', label: string, color: string) => {
    const groupTasks = groupedTasks[key];
    if (groupTasks.length === 0) return null;
    const isCollapsed = collapsedGroups[key] !== false;

    return (
      <div key={key} style={{ marginBottom: '1.5rem' }}>
        <div
          onClick={() => toggleGroup(key)}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--surface-elevated)',
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            cursor: 'pointer',
            borderLeft: `5px solid ${color}`,
            border: '1px solid var(--border)',
            marginBottom: isCollapsed ? 0 : '0.85rem',
            userSelect: 'none',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{isCollapsed ? '▶' : '▼'}</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '1rem' }}>{label}</span>
            <span style={{ backgroundColor: 'var(--surface)', color: 'var(--text-primary)', border: '1px solid var(--border)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
              {groupTasks.length}
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {isCollapsed ? 'Click to expand' : 'Click to collapse'}
          </span>
        </div>

        {!isCollapsed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {groupTasks.map(task => {
              const urg = getUrgency(task.dueDate);
              const dataState = getTaskDataState(task);
              const isDone = task.status === 'done';

              return (
                <div
                  key={task.id}
                  id={`task-${task.id}`}
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    opacity: isDone ? 0.75 : 1,
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{
                    padding: '1.1rem 1.35rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1.1rem',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '240px' }}>
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => handleToggleTaskStatus(task.id, task.status)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        title={isDone ? 'Mark task open' : 'Mark task completed'}
                      />

                      <div>
                        <div style={{
                          color: 'var(--text-primary)',
                          fontWeight: 700,
                          fontSize: '1.02rem',
                          marginBottom: '0.3rem',
                          textDecoration: isDone ? 'line-through' : 'none',
                        }}>
                          {task.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: urgencyColor(urg), fontSize: '0.8rem', fontWeight: 700 }}>
                            Due: {formatDate(task.dueDate)} · {urgencyLabel(urg)}
                          </span>
                          <span style={{ fontSize: '0.72rem', backgroundColor: 'var(--surface-elevated)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '10px', border: '1px solid var(--border)', fontWeight: 600 }}>
                            Assigned: {task.ownerRole}
                          </span>
                        </div>
                      </div>
                    </div>

                    <InteractionStateToken state={dataState} />

                    {/* Workflow Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        onClick={() => handleResolveTaskNavigation(task)}
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: '#ffffff',
                          border: 'none',
                          padding: '7px 16px',
                          borderRadius: '6px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>Resolve Task →</span>
                      </button>

                      <button
                        onClick={() => handleToggleTaskStatus(task.id, task.status)}
                        style={{
                          backgroundColor: isDone ? 'var(--surface-elevated)' : 'var(--surface-elevated)',
                          color: isDone ? 'var(--text-muted)' : 'var(--success)',
                          border: '1px solid var(--border)',
                          padding: '7px 14px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {isDone ? '↩ Undo' : '✓ Mark Done'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif', paddingBottom: '3rem' }}>
      <ContextualBackLink />
      
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '1.85rem', margin: '0 0 0.4rem 0', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Action Items & Tasks
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
            Manage tax document submissions, questionnaire answers, and preparer review tasks.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '260px' }}>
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
                fontSize: '0.85rem',
              }}
            />
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            + Add Custom Task
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>TOTAL TASKS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{totalTasksCount}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>ACTION REQUIRED</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent)', marginTop: '4px' }}>{openTasksCount}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>OVERDUE ITEMS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--danger)', marginTop: '4px' }}>{overdueTasksCount}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>COMPLETED</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)', marginTop: '4px' }}>{completedTasksCount}</div>
        </div>
      </div>

      {/* Progress Bar & Filter Tabs */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '1.75rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem', fontWeight: 800 }}>Overall Completion Progress</span>
          <span style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 800 }}>{progressPercent}%</span>
        </div>
        <div style={{ height: '8px', backgroundColor: 'var(--surface-elevated)', borderRadius: '4px', overflow: 'hidden', marginBottom: '1rem' }}>
          <div style={{ height: '100%', width: `${progressPercent}%`, backgroundColor: 'var(--success)', transition: 'width 0.3s ease' }} />
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
          {[
            { key: 'all', label: `All (${totalTasksCount})` },
            { key: 'open', label: `Open (${openTasksCount})` },
            { key: 'completed', label: `Completed (${completedTasksCount})` },
            { key: 'overdue', label: `Overdue (${overdueTasksCount})` },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveFilterTab(tab.key as any)}
              style={{
                backgroundColor: activeFilterTab === tab.key ? 'var(--accent-subtle)' : 'transparent',
                border: `1px solid ${activeFilterTab === tab.key ? 'var(--accent)' : 'var(--border)'}`,
                color: activeFilterTab === tab.key ? 'var(--accent)' : 'var(--text-secondary)',
                padding: '5px 14px',
                borderRadius: '16px',
                fontSize: '0.8rem',
                fontWeight: activeFilterTab === tab.key ? 700 : 500,
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-muted)' }}>
          No tasks found matching your filter criteria.
        </div>
      ) : (
        <div>
          {renderGroup('overdue', 'Overdue / Immediate Action Required', 'var(--danger)')}
          {renderGroup('due_soon', 'Due Soon', 'var(--warning)')}
          {renderGroup('later', 'Normal Priority', 'var(--text-muted)')}
        </div>
      )}

      {/* Add Custom Task Modal */}
      {isAddModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, right: 0, bottom: 0, left: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(3px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onClick={() => setIsAddModalOpen(false)}
        >
          <div style={{
            width: '440px',
            maxWidth: '90vw',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: 'var(--shadow-lg)'
          }}
          onClick={e => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              + Add Custom Action Task
            </h3>

            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Task Title & Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Upload updated 1099-MISC statement..."
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Due Date
                </label>
                <input
                  type="date"
                  value={newTaskDueDate}
                  onChange={e => setNewTaskDueDate(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
