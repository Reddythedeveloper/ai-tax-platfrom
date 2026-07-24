import React, { useMemo } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getReturns, getAIOutputs } from '../data/mockDb';

export default function ReviewerHomeStub() {
  const { currentUser } = useSession();

  const stats = useMemo(() => {
    const allReturns = getReturns();
    const pendingReviewReturns = allReturns.filter(r => r.status === 'pending_review');
    
    const allAIOutputs = getAIOutputs();
    const flaggedItems = allAIOutputs.filter(o => o.confidence < 75);

    return {
      returns: pendingReviewReturns.length,
      flagged: flaggedItems.length
    };
  }, []);

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#e8eaed', fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 700 }}>
          Review Queue
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '1.1rem' }}>
          Welcome, {currentUser.name}
        </p>
      </header>

      {/* Permissions Statement */}
      <div style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Your access</h3>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
          You can review and flag items; you cannot edit return data directly.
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
              Returns Pending Review
            </h3>
            <p style={{ color: '#e8eaed', fontSize: '2rem', fontWeight: 700 }}>{stats.returns}</p>
          </div>
          <div>
            <h3 style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Flagged Items (Confidence &lt; 75)
            </h3>
            <p style={{ color: '#f59e0b', fontSize: '2rem', fontWeight: 700 }}>{stats.flagged}</p>
          </div>
        </div>
      </div>
      
      <p style={{ color: '#6b7280', fontSize: '0.9rem', fontStyle: 'italic' }}>
        Full review queue will be built in Phase 2
      </p>
    </div>
  );
}
