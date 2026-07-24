import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturns, getTasks, getMessages } from '../data/mockDb';

export default function PreparerHomeStub() {
  const { currentUser } = useSession();

  const stats = useMemo(() => {
    if (!currentUser) return { returns: 0, tasks: 0, messages: 0 };
    
    const allReturns = getReturns();
    const assignedReturns = allReturns.filter(r => r.assignedPreparerId === currentUser.id);
    
    const allTasks = getTasks();
    const activeTasks = allTasks.filter(t => t.ownerUserId === currentUser.id && t.status !== 'done');
    
    const allMessages = getMessages();
    const actionMessages = allMessages.filter(m => m.requiresAction && m.ownerOfNextAction === currentUser.id);

    return {
      returns: assignedReturns.length,
      tasks: activeTasks.length,
      messages: actionMessages.length
    };
  }, [currentUser]);

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#e8eaed', fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 700 }}>
          Preparer Dashboard
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1.1rem' }}>
          Welcome back, {currentUser.name}
        </p>
      </header>

      {/* Permissions Statement */}
      <div style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Your access</h3>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
          You can edit and submit returns assigned to you.
        </p>
      </div>

      <div style={{
        backgroundColor: '#1a1d27',
        border: '1px solid #2e3348',
        borderRadius: '8px',
        padding: '2rem',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
          <div>
            <h3 style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Returns Assigned
            </h3>
            <p style={{ color: '#e8eaed', fontSize: '2rem', fontWeight: 700 }}>{stats.returns}</p>
          </div>
          <div>
            <h3 style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Active Tasks
            </h3>
            <p style={{ color: '#e8eaed', fontSize: '2rem', fontWeight: 700 }}>{stats.tasks}</p>
          </div>
          <div>
            <h3 style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Messages Requiring Action
            </h3>
            <p style={{ color: '#e8eaed', fontSize: '2rem', fontWeight: 700 }}>{stats.messages}</p>
          </div>
        </div>
      </div>
      
      <p style={{ color: '#6b7280', fontSize: '0.9rem', fontStyle: 'italic' }}>
        Full dashboard content will be built in Phase 2 (Ch07)
      </p>
    </div>
  );
}
