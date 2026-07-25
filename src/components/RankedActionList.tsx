import React from 'react';
import { FixedSizeList as List } from 'react-window';
import { useNavigate } from 'react-router-dom';
import type { ScoredReturn } from '../utils/priorityScore';
import { getClients, getClientNameByClientId } from '../data/mockDb';
import { getStatusLabel } from '../data/statusLabels';

interface Props {
  items: ScoredReturn[];
  activeRole: string;
}

export default function RankedActionList({ items, activeRole }: Props) {
  const navigate = useNavigate();
  const clients = getClients();

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const item = items[index];
    const clientName = getClientNameByClientId(item.returnObj.clientId);
    
    // For navigation, if blocked or action needed, go to status. Otherwise review.
    // Dashboard rules: summary -> action flow directly.
    const dest = (item.returnObj.status === 'blocked' || item.returnObj.status === 'pending_client_action')
      ? `/returns/${item.returnObj.id}/status`
      : `/returns/${item.returnObj.id}/review`;

    return (
      <div style={{ ...style, padding: '0.5rem 0' }}>
        <div
          onClick={() => navigate(dest)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '1rem 1.5rem',
            cursor: 'pointer',
            transition: 'background-color 0.15s ease',
            height: '100%',
            boxSizing: 'border-box'
          }}
          onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
          onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
        >
          <div style={{ flex: 1 }}>
            <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>
              {clientName} — {item.returnObj.taxYear} Return
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Status: {getStatusLabel(item.returnObj.status, activeRole)}
              </span>
              <span style={{ color: item.urgencyColor, fontSize: '0.85rem', fontWeight: 500 }}>
                • {item.urgencyLabel}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500 }}>
              {item.primaryActionText}
            </span>
            <div style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              padding: '6px 12px',
              color: 'var(--accent)',
              fontSize: '0.85rem',
              fontWeight: 600
            }}>
              Go →
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (items.length === 0) {
    return <div style={{ color: 'var(--text-muted)', padding: '2rem 0' }}>No actionable returns at this time.</div>;
  }

  return (
    <List
      height={600}
      itemCount={items.length}
      itemSize={90}
      width="100%"
      style={{ overflowX: 'hidden' }}
    >
      {Row}
    </List>
  );
}
