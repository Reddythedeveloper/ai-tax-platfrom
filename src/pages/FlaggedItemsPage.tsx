import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getReturns, getFieldsByReturn, getTasksByReturn, getClientNameByClientId, getReturnById } from '../data/mockDb';
import InteractionStateToken from '../components/InteractionStateToken';
import PersistentContextHeader from '../components/PersistentContextHeader';
import ContextualBackLink from '../components/ContextualBackLink';
import { isClientRole } from '../data/schema';

export interface UnifiedFlaggedItem {
  id: string;
  source: 'ai' | 'reviewer' | 'preparer';
  sourceLabel: string;
  sourceBadgeIcon: string;
  sourceColor: string;
  sourceBg: string;
  returnId: string;
  clientName: string;
  taxYear: number;
  title: string;
  detail: string;
  value?: string | number;
  dataState?: 'ai_generated' | 'verified' | 'locked' | 'editable' | 'requires_approval';
  confidenceScore?: number;
  fieldId?: string;
  taskId?: string;
}

export default function FlaggedItemsPage() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const [sourceFilter, setSourceFilter] = useState<'all' | 'ai' | 'reviewer' | 'preparer'>('all');

  // Guard check: Redirect client roles to '/' immediately
  React.useEffect(() => {
    if (isClientRole(activeRole || '')) {
      navigate('/', { replace: true });
    }
  }, [activeRole, navigate]);

  const flaggedItems = useMemo(() => {
    const items: UnifiedFlaggedItem[] = [];
    const allReturns = getReturns();

    for (const ret of allReturns) {
      const clientName = getClientNameByClientId(ret.clientId);
      const fields = getFieldsByReturn(ret.id);
      const tasks = getTasksByReturn(ret.id);

      // 1. AI Flags: low confidence (< 75) or AI fields needing review
      for (const f of fields) {
        if (f.dataState === 'requires_approval') {
          // If requires_approval, could be preparer-escalated or AI-flagged
          items.push({
            id: `flag-preparer-${f.id}`,
            source: 'preparer',
            sourceLabel: 'Preparer Flag',
            sourceBadgeIcon: '📋',
            sourceColor: '#818cf8',
            sourceBg: 'rgba(99, 102, 241, 0.15)',
            returnId: ret.id,
            clientName,
            taxYear: ret.taxYear,
            title: f.label,
            detail: `Flagged for senior review by preparer. Current value: ${typeof f.value === 'number' ? `$${f.value.toLocaleString()}` : f.value}`,
            value: f.value,
            dataState: f.dataState,
            confidenceScore: f.confidenceScore,
            fieldId: f.id,
          });
        } else if (f.dataState === 'ai_generated' && f.confidenceScore < 75) {
          items.push({
            id: `flag-ai-${f.id}`,
            source: 'ai',
            sourceLabel: 'AI Flag',
            sourceBadgeIcon: '🤖',
            sourceColor: '#d8b4fe',
            sourceBg: 'rgba(168, 85, 247, 0.15)',
            returnId: ret.id,
            clientName,
            taxYear: ret.taxYear,
            title: f.label,
            detail: `AI extraction uncertainty (${f.confidenceScore}% confidence). Value: ${typeof f.value === 'number' ? `$${f.value.toLocaleString()}` : f.value}`,
            value: f.value,
            dataState: f.dataState,
            confidenceScore: f.confidenceScore,
            fieldId: f.id,
          });
        }
      }

      // 2. Reviewer Flags: tasks or review items owned by or assigned to reviewer
      for (const t of tasks) {
        if (t.ownerRole === 'reviewer' || ret.status === 'pending_review' || t.title.toLowerCase().includes('review')) {
          items.push({
            id: `flag-rev-${t.id}`,
            source: 'reviewer',
            sourceLabel: 'Reviewer Flag',
            sourceBadgeIcon: '🔍',
            sourceColor: '#f59e0b',
            sourceBg: 'rgba(245, 158, 11, 0.15)',
            returnId: ret.id,
            clientName,
            taxYear: ret.taxYear,
            title: t.title,
            detail: `Reviewer action item: status is ${t.status.replace('_', ' ')}. Due: ${t.dueDate}`,
            taskId: t.id,
          });
        }
      }
    }

    return items;
  }, []);

  const filteredItems = useMemo(() => {
    if (sourceFilter === 'all') return flaggedItems;
    return flaggedItems.filter(i => i.source === sourceFilter);
  }, [flaggedItems, sourceFilter]);

  const aiCount = flaggedItems.filter(i => i.source === 'ai').length;
  const reviewerCount = flaggedItems.filter(i => i.source === 'reviewer').length;
  const preparerCount = flaggedItems.filter(i => i.source === 'preparer').length;

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '4rem' }}>
      <PersistentContextHeader title="Review Queue & Flagged Items" status="Review Queue" />

      <div style={{ padding: '0 1.25rem' }}>
        <ContextualBackLink />
      </div>

      <div style={{ padding: '0 1.25rem' }}>
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ color: 'var(--text-primary)', fontSize: '1.75rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
              Flagged Items
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
              Centralized queue of review flags raised by AI, Reviewer, and Preparer sources.
            </p>
          </div>

          {/* Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSourceFilter('all')}
              style={{
                backgroundColor: sourceFilter === 'all' ? 'var(--accent)' : 'var(--surface)',
                color: sourceFilter === 'all' ? '#fff' : 'var(--text-secondary)',
                border: '1px solid var(--border)',
                padding: '6px 14px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              All Flags ({flaggedItems.length})
            </button>
            <button
              onClick={() => setSourceFilter('ai')}
              style={{
                backgroundColor: sourceFilter === 'ai' ? 'rgba(168, 85, 247, 0.3)' : 'var(--surface)',
                color: sourceFilter === 'ai' ? '#d8b4fe' : 'var(--text-secondary)',
                border: sourceFilter === 'ai' ? '1px solid #a855f7' : '1px solid var(--border)',
                padding: '6px 14px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>🤖</span> AI Flags ({aiCount})
            </button>
            <button
              onClick={() => setSourceFilter('reviewer')}
              style={{
                backgroundColor: sourceFilter === 'reviewer' ? 'rgba(245, 158, 11, 0.3)' : 'var(--surface)',
                color: sourceFilter === 'reviewer' ? '#fde047' : 'var(--text-secondary)',
                border: sourceFilter === 'reviewer' ? '1px solid #f59e0b' : '1px solid var(--border)',
                padding: '6px 14px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>🔍</span> Reviewer Flags ({reviewerCount})
            </button>
            <button
              onClick={() => setSourceFilter('preparer')}
              style={{
                backgroundColor: sourceFilter === 'preparer' ? 'rgba(99, 102, 241, 0.3)' : 'var(--surface)',
                color: sourceFilter === 'preparer' ? '#818cf8' : 'var(--text-secondary)',
                border: sourceFilter === 'preparer' ? '1px solid #6366f1' : '1px solid var(--border)',
                padding: '6px 14px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>📋</span> Preparer Flags ({preparerCount})
            </button>
          </div>
        </div>

        {/* Flagged Items List */}
        {filteredItems.length === 0 ? (
          <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No flagged items found for this filter.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
            {filteredItems.map(item => (
              <div
                key={item.id}
                onClick={() => {
                  if (item.fieldId) {
                    navigate(`/returns/${item.returnId}/review?highlight=${item.fieldId}`);
                  } else {
                    navigate(`/returns/${item.returnId}/review`);
                  }
                }}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
                onMouseOver={e => {
                  e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                  e.currentTarget.style.borderColor = item.sourceColor;
                }}
                onMouseOut={e => {
                  e.currentTarget.style.backgroundColor = 'var(--surface)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <div>
                  {/* Top Row: Client + Source Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                    <div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1rem' }}>
                        {item.clientName}
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {item.taxYear} Tax Return
                      </span>
                    </div>

                    <span style={{
                      backgroundColor: item.sourceBg,
                      color: item.sourceColor,
                      border: `1px solid ${item.sourceColor}`,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap'
                    }}>
                      <span>{item.sourceBadgeIcon}</span>
                      <span>{item.sourceLabel}</span>
                    </span>
                  </div>

                  {/* Title & Detail */}
                  <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                    {item.detail}
                  </div>

                  {/* Interaction State Token if field dataState */}
                  {item.dataState && (
                    <div style={{ marginTop: '8px' }}>
                      <InteractionStateToken state={item.dataState} confidenceScore={item.confidenceScore} />
                    </div>
                  )}
                </div>

                {/* Bottom Row: Direct Link Action */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '0.75rem',
                  marginTop: '0.25rem'
                }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    Direct Link to Return
                  </span>
                  <div style={{
                    backgroundColor: 'var(--surface-elevated)',
                    border: `1px solid ${item.sourceColor}`,
                    borderRadius: '4px',
                    padding: '4px 10px',
                    color: item.sourceColor,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span>Review Item</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
