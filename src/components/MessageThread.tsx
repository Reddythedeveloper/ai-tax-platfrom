import React, { useState } from 'react';
import type { Message, DataState } from '../data/schema';
import { getUserName, getUserRoleLabel, addMessage } from '../data/mockDb';
import { useSession } from '../contexts/SessionContext';
import RelatedObjectsPanel from './RelatedObjectsPanel';
import InteractionStateToken from './InteractionStateToken';

interface Props {
  message: Message;
  onReplySent?: () => void;
}

export default function MessageThread({ message, onReplySent }: Props) {
  const { currentUser } = useSession();
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');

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

  const dateStr = message.createdAt;
  let formattedDate = '';
  if (dateStr) {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      formattedDate = parsed.toLocaleString();
    }
  }

  const handleSendReply = () => {
    if (!replyText.trim() || !currentUser) return;
    const replyMsg: Message = {
      id: `msg-${Date.now()}`,
      returnId: message.returnId,
      threadId: message.threadId,
      senderId: currentUser.id,
      visibility: message.visibility,
      content: replyText.trim(),
      createdAt: new Date().toISOString(),
      linkedDocumentId: message.linkedDocumentId,
      linkedTaskId: message.linkedTaskId,
      requiresAction: false,
      ownerOfNextAction: ''
    };
    addMessage(replyMsg);
    setReplyText('');
    setIsReplying(false);
    if (onReplySent) onReplySent();
  };

  return (
    <div style={{
      backgroundColor: bgColor,
      border: `1px solid ${borderColor}`,
      borderRadius: '8px',
      padding: '1.25rem',
      marginBottom: '1rem',
      position: 'relative',
      overflow: 'visible'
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

      {/* Reply Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
        <button
          onClick={() => setIsReplying(!isReplying)}
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            color: 'var(--accent)',
            padding: '4px 12px',
            borderRadius: '4px',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span>↩</span> {isReplying ? 'Close Reply' : 'Reply'}
        </button>
      </div>

      {/* Inline Reply Input Form */}
      {isReplying && (
        <div style={{
          marginTop: '0.75rem',
          padding: '0.85rem',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '6px'
        }}>
          <textarea
            rows={2}
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            placeholder={`Reply to ${senderName}...`}
            style={{
              width: '100%',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              padding: '8px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              marginBottom: '0.5rem',
              resize: 'vertical',
              fontFamily: 'Inter, sans-serif'
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              onClick={() => { setIsReplying(false); setReplyText(''); }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              disabled={!replyText.trim()}
              onClick={handleSendReply}
              style={{
                backgroundColor: 'var(--accent)',
                color: '#fff',
                border: 'none',
                padding: '4px 14px',
                borderRadius: '4px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: replyText.trim() ? 'pointer' : 'not-allowed',
                opacity: replyText.trim() ? 1 : 0.5
              }}
            >
              Send Reply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
