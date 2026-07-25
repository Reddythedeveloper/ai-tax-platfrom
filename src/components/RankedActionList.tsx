import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ScoredReturn } from '../utils/priorityScore';
import { getClientNameByClientId } from '../data/mockDb';
import { getStatusLabel } from '../data/statusLabels';

interface Props {
  items: ScoredReturn[];
  activeRole: string;
}

export default function RankedActionList({ items, activeRole }: Props) {
  const navigate = useNavigate();
  const [visibleCount, setVisibleCount] = useState(18);

  if (items.length === 0) {
    return <div style={{ color: 'var(--text-muted)', padding: '1rem 0', fontSize: '0.9rem' }}>No actionable returns at this time.</div>;
  }

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = items.length > visibleCount;

  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1rem',
      }}>
        {visibleItems.map(item => {
          const clientName = getClientNameByClientId(item.returnObj.clientId);
          
          // For navigation, if blocked or action needed, go to status. Otherwise review.
          const dest = (item.returnObj.status === 'blocked' || item.returnObj.status === 'pending_client_action')
            ? `/returns/${item.returnObj.id}/status`
            : `/returns/${item.returnObj.id}/review`;

          return (
            <div
              key={item.returnObj.id}
              onClick={() => navigate(dest)}
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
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
                e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                e.currentTarget.style.borderColor = 'var(--accent)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.backgroundColor = 'var(--surface)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              {/* Top Section: Client & Year */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', lineHeight: 1.3, wordBreak: 'break-word' }}>
                    {clientName}
                  </div>
                  <span style={{ 
                    backgroundColor: 'rgba(168, 85, 247, 0.12)', 
                    color: '#d8b4fe', 
                    padding: '2px 8px', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem', 
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                  }}>
                    {item.returnObj.taxYear}
                  </span>
                </div>

                {/* Middle Section: Status & Urgency */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {getStatusLabel(item.returnObj.status, activeRole)}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>•</span>
                  <span style={{ color: item.urgencyColor, fontWeight: 600 }}>
                    {item.urgencyLabel}
                  </span>
                </div>
              </div>

              {/* Bottom Section: Action Button */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                borderTop: '1px solid var(--border)', 
                paddingTop: '0.75rem',
                marginTop: '0.25rem' 
              }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                  {item.primaryActionText}
                </span>
                <div style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  color: 'var(--accent)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <span>Go</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <button
            onClick={() => setVisibleCount(c => c + 18)}
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              padding: '8px 16px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            Show more (+18 returns, {items.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
