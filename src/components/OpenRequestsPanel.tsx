import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Message, User } from '../data/schema';
import { isClientRole } from '../data/schema';

interface Props {
  messages: Message[];
  users: User[];
  activeRole: string;
}

export default function OpenRequestsPanel({ messages, users, activeRole }: Props) {
  const navigate = useNavigate();

  // Apply the visibility filter for OpenRequests as well
  let visibleMessages = messages;
  if (isClientRole(activeRole)) {
    visibleMessages = messages.filter(m => m.visibility === 'client_visible');
  }

  const openRequests = visibleMessages.filter(m => m.requiresAction);

  const handleRequestClick = (req: Message) => {
    // 1. First attempt to scroll to the thread on the current page if it exists
    const threadEl = document.getElementById(`thread-${req.threadId}`);
    if (threadEl) {
      threadEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      threadEl.style.outline = '2px solid var(--warning)';
      setTimeout(() => {
        threadEl.style.outline = 'none';
      }, 2000);
      return;
    }

    // 2. Otherwise navigate to specific object location
    if (req.linkedDocumentId) {
      navigate(`/documents/${req.linkedDocumentId}`);
    } else if (req.linkedTaskId) {
      navigate(`/tasks?highlight=${req.linkedTaskId}`);
    } else {
      navigate(`/returns/${req.returnId}/review`);
    }
  };

  const getActionLabel = (req: Message) => {
    if (req.linkedDocumentId) return '📄 View Document';
    if (req.linkedTaskId) return '✅ View Task';
    return '💬 View Thread';
  };

  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1rem', fontWeight: 600 }}>
          Open Requests ({openRequests.length})
        </h3>
        {openRequests.length > 0 && (
          <span style={{
            backgroundColor: 'rgba(245, 158, 11, 0.2)',
            color: 'var(--warning)',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            Action Needed
          </span>
        )}
      </div>

      {openRequests.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No open requests requiring action.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {openRequests.map(req => {
            const owner = users.find(u => u.id === req.ownerOfNextAction);
            const actionLabel = getActionLabel(req);

            return (
              <div
                key={req.id}
                onClick={() => handleRequestClick(req)}
                style={{
                  padding: '1rem',
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  borderLeft: '4px solid var(--warning)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.backgroundColor = 'var(--surface)';
                  e.currentTarget.style.borderColor = 'var(--warning)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.borderLeft = '4px solid var(--warning)';
                }}
              >
                <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500, lineHeight: 1.4 }}>
                  {req.content.length > 70 ? `${req.content.substring(0, 70)}...` : req.content}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Waiting on:</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>{owner?.name || 'Assigned User'}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRequestClick(req);
                    }}
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.15)',
                      border: '1px solid var(--warning)',
                      color: 'var(--warning)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>{actionLabel}</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
