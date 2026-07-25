import React from 'react';
import type { Message, DataState } from '../data/schema';
import { getUserName, getUserRoleLabel } from '../data/mockDb';
import RelatedObjectsPanel from './RelatedObjectsPanel';
import InteractionStateToken from './InteractionStateToken';

interface Props {
  message: Message;
}

export default function MessageThread({ message }: Props) {
  const isClientVisible = message.visibility === 'client_visible';
  const bgColor = isClientVisible ? 'rgba(34, 197, 94, 0.05)' : 'rgba(99, 102, 241, 0.05)';
  const borderColor = isClientVisible ? 'rgba(34, 197, 94, 0.2)' : 'rgba(99, 102, 241, 0.2)';
  const icon = isClientVisible ? '👁️' : '🔒';
  const label = isClientVisible ? 'Client Visible' : 'Internal Only';

  const getMsgDataState = (): DataState => {
    if (message.requiresAction) return 'requires_approval';
    if (message.visibility === 'internal') return 'editable';
    return 'verified';
  };

  let anchorText = '';
  if (message.linkedDocumentId) anchorText = `Re: Document (${message.linkedDocumentId})`;
  if (message.linkedTaskId) anchorText = `Re: Task (${message.linkedTaskId})`;

  const senderName = getUserName(message.senderId);
  const senderRole = getUserRoleLabel(message.senderId);

  // Fix #4: Use createdAt (the actual schema field), with fallback for missing/invalid dates
  const dateStr = message.createdAt;
  let formattedDate = '';
  if (dateStr) {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      formattedDate = parsed.toLocaleString();
    }
  }

  return (
    <div style={{
      backgroundColor: bgColor,
      border: `1px solid ${borderColor}`,
      borderRadius: '8px',
      padding: '1.25rem',
      marginBottom: '1rem',
      position: 'relative'
    }}>
      {/* Anchor Chip */}
      {anchorText && (
        <div style={{ marginBottom: '1rem' }}>
          <span style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            padding: '4px 10px',
            borderRadius: '16px',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}>
            {anchorText}
          </span>
        </div>
      )}


      {/* Message Content */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          backgroundColor: 'var(--surface-elevated)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.85rem',
          fontWeight: 'bold',
          color: 'var(--text-secondary)'
        }}>
          {senderName.split(' ').map(w => w[0]).join('').substring(0, 2)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              {senderName}
              {senderRole && (
                <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8rem', marginLeft: '0.5rem' }}>
                  · {senderRole}
                </span>
              )}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <InteractionStateToken state={getMsgDataState()} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '1rem' }}>{icon}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</span>
              </div>
              {formattedDate && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{formattedDate}</span>
              )}
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
            {message.content}
          </p>
        </div>
      </div>
      <div style={{ marginTop: '0.5rem' }}>
        <RelatedObjectsPanel objectId={message.id} />
      </div>
    </div>
  );
}
