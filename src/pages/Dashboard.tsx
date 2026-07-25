import React, { useMemo, useState } from 'react';
import { useSession } from '../contexts/SessionContext';
import { seedReturns, seedTasks, seedMessages, seedUsers } from '../data/seed';
import { calculatePriorityScore, type ScoredReturn } from '../utils/priorityScore';
import RankedActionList from '../components/RankedActionList';

export default function Dashboard() {
  const { currentUser, activeRole } = useSession();
  const [groupByPreparer, setGroupByPreparer] = useState(false);

  const canGroup = activeRole === 'admin' || currentUser?.roles.includes('admin') || activeRole === 'manager';

  const scoredReturns = useMemo(() => {
    if (!currentUser) return [];
    
    // Filter returns based on role
    let returnsToScore = seedReturns;
    if (activeRole !== 'admin' && activeRole !== 'manager') {
      returnsToScore = seedReturns.filter(r => r.assignedPreparerId === currentUser.id);
    }

    const scored: ScoredReturn[] = returnsToScore.map(r => {
      const tasks = seedTasks.filter(t => t.returnId === r.id);
      const messages = seedMessages.filter(m => {
        // Mock simplification: normally we'd link messages to returns via anchors
        // For now, just pretend some messages match if we don't have robust linking.
        return true; 
      });
      return calculatePriorityScore(r, tasks, messages);
    });

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }, [currentUser, activeRole]);

  if (!currentUser) return null;

  // Grouping logic for "By Preparer"
  const renderList = () => {
    if (groupByPreparer && canGroup) {
      const grouped = scoredReturns.reduce((acc, curr) => {
        const prepId = curr.returnObj.assignedPreparerId;
        if (!acc[prepId]) acc[prepId] = [];
        acc[prepId].push(curr);
        return acc;
      }, {} as Record<string, ScoredReturn[]>);

      return Object.entries(grouped).map(([prepId, items]) => {
        const preparer = seedUsers.find(u => u.id === prepId);
        return (
          <div key={prepId} style={{ marginBottom: '3rem' }}>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Assigned to: {preparer?.name || prepId} ({items.length})
            </h3>
            <RankedActionList items={items} activeRole={activeRole || 'preparer'} />
          </div>
        );
      });
    }

    // Default: auto-group by urgency tier
    const overdue = scoredReturns.filter(r => r.urgencyLabel === 'Overdue' || r.returnObj.status === 'blocked');
    const dueSoon = scoredReturns.filter(r => r.urgencyLabel === 'Due Soon' && r.returnObj.status !== 'blocked');
    const upcoming = scoredReturns.filter(r => r.urgencyLabel !== 'Overdue' && r.urgencyLabel !== 'Due Soon' && r.returnObj.status !== 'blocked');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {overdue.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Action Required / Overdue ({overdue.length})
            </h3>
            <RankedActionList items={overdue} activeRole={activeRole || 'preparer'} />
          </div>
        )}
        {dueSoon.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--warning)', fontSize: '1.1rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Due Soon ({dueSoon.length})
            </h3>
            <RankedActionList items={dueSoon} activeRole={activeRole || 'preparer'} />
          </div>
        )}
        {upcoming.length > 0 && (
          <div>
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Upcoming / Later ({upcoming.length})
            </h3>
            <RankedActionList items={upcoming} activeRole={activeRole || 'preparer'} />
          </div>
        )}
        {scoredReturns.length === 0 && (
          <p style={{ color: 'var(--text-muted)' }}>No returns assigned to you.</p>
        )}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '4rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '2rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            {scoredReturns.length} active returns prioritized by urgency and blockers.
          </p>
        </div>
        
        {canGroup && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'var(--surface-elevated)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>View Mode:</span>
            <button
              onClick={() => setGroupByPreparer(false)}
              style={{
                backgroundColor: !groupByPreparer ? 'var(--accent)' : 'transparent',
                color: !groupByPreparer ? '#fff' : 'var(--text-primary)',
                border: 'none',
                padding: '4px 12px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}
            >
              Priority
            </button>
            <button
              onClick={() => setGroupByPreparer(true)}
              style={{
                backgroundColor: !!groupByPreparer ? 'var(--accent)' : 'transparent',
                color: !!groupByPreparer ? '#fff' : 'var(--text-primary)',
                border: 'none',
                padding: '4px 12px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}
            >
              By Preparer
            </button>
          </div>
        )}
      </header>

      {renderList()}
    </div>
  );
}
