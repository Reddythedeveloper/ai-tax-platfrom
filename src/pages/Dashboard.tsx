import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getReturns, getTasksByReturn, getMessagesByReturn, getUsers, getFieldsByReturn, getClientNameByClientId } from '../data/mockDb';
import { calculatePriorityScore, type ScoredReturn } from '../utils/priorityScore';
import RankedActionList from '../components/RankedActionList';
import InteractionStateToken from '../components/InteractionStateToken';

function CollapsibleTier({ title, count, color, icon, children, defaultOpen = true }: {
  title: string;
  count: number;
  color: string;
  icon?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (count === 0) return null;

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          marginBottom: '1rem',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '0.5rem',
          userSelect: 'none'
        }}
      >
        <h3 style={{ color, fontSize: '1.1rem', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>{isOpen ? '▼' : '▶'}</span>
          {icon && <span>{icon}</span>}
          <span>{title} ({count})</span>
        </h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {isOpen ? 'Click to collapse' : 'Click to expand'}
        </span>
      </div>
      {isOpen && children}
    </div>
  );
}

export default function Dashboard() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const [groupByPreparer, setGroupByPreparer] = useState(false);

  const canGroup = activeRole === 'admin' || currentUser?.roles.includes('admin') || activeRole === 'reviewer';

  const scoredReturns = useMemo(() => {
    if (!currentUser) return [];
    
    // Filter returns based on role
    let returnsToScore = getReturns();
    if (activeRole !== 'admin' && activeRole !== 'reviewer') {
      returnsToScore = getReturns().filter(r => r.assignedPreparerId === currentUser.id);
    }

    const scored: ScoredReturn[] = returnsToScore.map(r => {
      const tasks = getTasksByReturn(r.id);
      const messages = getMessagesByReturn(r.id);
      return calculatePriorityScore(r, tasks, messages);
    });

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }, [currentUser, activeRole]);

  const aiFlags = useMemo(() => {
    if (!currentUser) return [];
    const flags: { field: any; returnObj: any; clientName: string }[] = [];
    for (const sr of scoredReturns) {
      if (sr.returnObj.status === 'filed') continue;
      const fields = getFieldsByReturn(sr.returnObj.id);
      for (const f of fields) {
        if (f.dataState === 'requires_approval' || (f.dataState === 'ai_generated' && (f.confidenceScore || 0) < 80)) {
          flags.push({
            field: f,
            returnObj: sr.returnObj,
            clientName: getClientNameByClientId(sr.returnObj.clientId),
          });
        }
      }
    }
    return flags;
  }, [scoredReturns, currentUser]);

  if (!currentUser) return null;

  const activeScoredReturns = scoredReturns.filter(r => r.returnObj.status !== 'filed');
  const recentlyCompleted = scoredReturns.filter(r => r.returnObj.status === 'filed');

  // Grouping logic for "By Preparer"
  const renderList = () => {
    if (groupByPreparer && canGroup) {
      const grouped = activeScoredReturns.reduce((acc, curr) => {
        const prepId = curr.returnObj.assignedPreparerId;
        if (!acc[prepId]) acc[prepId] = [];
        acc[prepId].push(curr);
        return acc;
      }, {} as Record<string, ScoredReturn[]>);

      return (
        <div>
          {Object.entries(grouped).map(([prepId, items]) => {
            const preparer = getUsers().find(u => u.id === prepId);
            return (
              <CollapsibleTier key={prepId} title={`Assigned to: ${preparer?.name || prepId}`} count={items.length} color="var(--text-primary)">
                <RankedActionList items={items} activeRole={activeRole || 'preparer'} />
              </CollapsibleTier>
            );
          })}
          {recentlyCompleted.length > 0 && (
            <CollapsibleTier title="Recently Completed" count={recentlyCompleted.length} color="var(--text-secondary)" defaultOpen={false}>
              <RankedActionList items={recentlyCompleted} activeRole={activeRole || 'preparer'} />
            </CollapsibleTier>
          )}
        </div>
      );
    }

    // Default: auto-group by urgency tier
    const overdue = activeScoredReturns.filter(r => r.urgencyLabel === 'Overdue' || r.returnObj.status === 'blocked');
    const dueSoon = activeScoredReturns.filter(r => r.urgencyLabel === 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs');
    const awaitingClient = activeScoredReturns.filter(r => r.returnObj.status === 'pending_client_action' || r.returnObj.status === 'gathering_docs');
    const upcoming = activeScoredReturns.filter(r => r.urgencyLabel !== 'Overdue' && r.urgencyLabel !== 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {aiFlags.length > 0 && (
          <CollapsibleTier title="AI Flags Needing Review" count={aiFlags.length} color="#d8b4fe" icon="🤖">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
              {aiFlags.map(({ field, returnObj, clientName }) => (
                <div
                  key={field.id}
                  onClick={() => navigate(`/returns/${returnObj.id}/review`)}
                  style={{
                    backgroundColor: 'rgba(168,85,247,0.05)',
                    border: '1px solid rgba(168,85,247,0.3)',
                    borderRadius: '8px',
                    padding: '1rem 1.25rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    boxSizing: 'border-box',
                    minHeight: '140px'
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.backgroundColor = 'rgba(168,85,247,0.1)';
                    e.currentTarget.style.borderColor = 'var(--accent)';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.backgroundColor = 'rgba(168,85,247,0.05)';
                    e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)';
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', lineHeight: 1.3, wordBreak: 'break-word' }}>
                        {clientName}
                      </div>
                      <span style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#d8b4fe', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {returnObj.taxYear}
                      </span>
                    </div>
                    <div style={{ color: '#d8b4fe', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>
                      {field.label}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Val: <strong>{typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}</strong>
                      </span>
                      <InteractionStateToken state={field.dataState} confidenceScore={field.confidenceScore} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(168,85,247,0.2)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                    <span style={{ color: '#d8b4fe', fontSize: '0.8rem', fontWeight: 500 }}>
                      Review AI Flag
                    </span>
                    <div style={{
                      backgroundColor: 'var(--surface-elevated)',
                      border: '1px solid #a855f7',
                      borderRadius: '4px',
                      padding: '4px 10px',
                      color: '#d8b4fe',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span>Go</span>
                      <span>→</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleTier>
        )}

        <CollapsibleTier title="Action Required / Overdue" count={overdue.length} color="var(--danger)">
          <RankedActionList items={overdue} activeRole={activeRole || 'preparer'} />
        </CollapsibleTier>

        <CollapsibleTier title="Due Soon" count={dueSoon.length} color="var(--warning)">
          <RankedActionList items={dueSoon} activeRole={activeRole || 'preparer'} />
        </CollapsibleTier>

        <CollapsibleTier title="Awaiting Client Response" count={awaitingClient.length} color="#60a5fa">
          <RankedActionList items={awaitingClient} activeRole={activeRole || 'preparer'} />
        </CollapsibleTier>

        <CollapsibleTier title="Upcoming / Later" count={upcoming.length} color="var(--text-secondary)">
          <RankedActionList items={upcoming} activeRole={activeRole || 'preparer'} />
        </CollapsibleTier>

        {activeScoredReturns.length === 0 && (
          <p style={{ color: 'var(--text-muted)' }}>No active returns assigned to you.</p>
        )}

        {recentlyCompleted.length > 0 && (
          <CollapsibleTier title="Recently Completed" count={recentlyCompleted.length} color="var(--text-secondary)" defaultOpen={false}>
            <RankedActionList items={recentlyCompleted} activeRole={activeRole || 'preparer'} />
          </CollapsibleTier>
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
            {activeScoredReturns.length} active returns prioritized by urgency and blockers.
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
