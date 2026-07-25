import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getClients, getDocumentsByClient, getTasksByClient, getReturnsByClient, addMessage, addDocument, getClientNameByClientId } from '../data/mockDb';
import type { Message, Document, Task, Client, MessageVisibility } from '../data/schema';

interface NewMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMessageSent: () => void;
}

export default function NewMessageModal({ isOpen, onClose, onMessageSent }: NewMessageModalProps) {
  const { currentUser, activeRole } = useSession();
  
  const allClients = useMemo(() => {
    const clients = getClients();
    if (activeRole === 'taxpayer' || activeRole === 'business_owner') {
      return clients.filter(c => c.userId === currentUser?.id);
    }
    return clients;
  }, [activeRole, currentUser]);

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  
  useEffect(() => {
    if (isOpen && allClients.length > 0 && !selectedClientId) {
      setSelectedClientId(allClients[0].id);
    }
  }, [isOpen, allClients, selectedClientId]);

  const [anchorType, setAnchorType] = useState<'document' | 'task' | null>(null);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [visibility, setVisibility] = useState<MessageVisibility>('client_visible');
  const [requiresAction, setRequiresAction] = useState<boolean>(false);
  
  const [anchorError, setAnchorError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset fields when client changes or modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setAnchorType(null);
      setSelectedAnchorId('');
      setContent('');
      setVisibility('client_visible');
      setRequiresAction(false);
      setAnchorError(null);
      setUploadSuccess(null);
    }
  }, [isOpen]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setAnchorType(null);
    setSelectedAnchorId('');
    setAnchorError(null);
    setUploadSuccess(null);
  };

  const clientDocs = useMemo(() => {
    if (!selectedClientId) return [];
    return getDocumentsByClient(selectedClientId);
  }, [selectedClientId, uploadSuccess]);

  const clientTasks = useMemo(() => {
    if (!selectedClientId) return [];
    return getTasksByClient(selectedClientId);
  }, [selectedClientId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedClientId) return;

    const returns = getReturnsByClient(selectedClientId);
    const targetReturnId = returns[0]?.id || 'ret-1';

    let docType = 'Document';
    if (file.name.endsWith('.pdf')) docType = 'Form';
    else if (file.name.match(/\.(jpg|jpeg|png)$/i)) docType = 'Receipt';
    else if (file.name.includes('W-2') || file.name.includes('W2')) docType = 'W-2';
    else if (file.name.includes('1099')) docType = '1099';

    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      returnId: targetReturnId,
      name: file.name,
      type: docType,
      pageCount: 1,
      uploadedAt: new Date().toISOString(),
      linkedFieldIds: []
    };

    addDocument(newDoc);
    setAnchorType('document');
    setSelectedAnchorId(newDoc.id);
    setAnchorError(null);
    setUploadSuccess(`✓ Uploaded and selected "${file.name}" as anchor!`);
  };

  const handleSend = () => {
    if (!selectedAnchorId || !anchorType) {
      setAnchorError('Please select a document or task to continue.');
      return;
    }
    if (!content.trim()) return;

    let targetReturnId = 'ret-1';
    if (anchorType === 'document') {
      const doc = clientDocs.find(d => d.id === selectedAnchorId);
      if (doc) targetReturnId = doc.returnId;
    } else if (anchorType === 'task') {
      const tsk = clientTasks.find(t => t.id === selectedAnchorId);
      if (tsk) targetReturnId = tsk.returnId;
    }

    const isClientRole = activeRole === 'taxpayer' || activeRole === 'business_owner';
    const finalVisibility = isClientRole ? 'client_visible' : visibility;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      returnId: targetReturnId,
      threadId: `thread-${Date.now()}`,
      senderId: currentUser?.id || 'user-1',
      visibility: finalVisibility,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      linkedDocumentId: anchorType === 'document' ? selectedAnchorId : undefined,
      linkedTaskId: anchorType === 'task' ? selectedAnchorId : undefined,
      requiresAction: requiresAction,
      ownerOfNextAction: requiresAction ? (isClientRole ? 'user-1' : 'user-5') : ''
    };

    addMessage(newMsg);
    onMessageSent();
    onClose();
  };

  if (!isOpen) return null;

  const isClientRole = activeRole === 'taxpayer' || activeRole === 'business_owner';
  const isSendDisabled = !content.trim();

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1.5rem',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '560px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'var(--surface-elevated)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: 600 }}>
            New Message
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '1.2rem',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '70vh', overflowY: 'auto' }}>
          
          {/* Client Selector (only for staff roles managing multiple clients) */}
          {!isClientRole && allClients.length > 1 && (
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Client
              </label>
              <select
                value={selectedClientId}
                onChange={e => handleClientChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem'
                }}
              >
                {allClients.map(c => (
                  <option key={c.id} value={c.id}>
                    {getClientNameByClientId(c.id)} ({c.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Anchor Picker (Requirement 1a & 4) */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>
              Anchor Object <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '8px' }}>
              You must select a Document or Task to anchor this thread. Freestanding messages are not allowed.
            </span>
            
            <select
              value={selectedAnchorId ? `${anchorType}:${selectedAnchorId}` : ''}
              onChange={e => {
                const val = e.target.value;
                if (!val) {
                  setSelectedAnchorId('');
                  setAnchorType(null);
                  return;
                }
                const [type, id] = val.split(':');
                setAnchorType(type as 'document' | 'task');
                setSelectedAnchorId(id);
                setAnchorError(null);
              }}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: anchorError ? '1px solid var(--danger)' : '1px solid var(--border)',
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
            >
              <option value="">-- Select Document or Task to Anchor --</option>
              <optgroup label="Documents">
                {clientDocs.map(doc => (
                  <option key={doc.id} value={`document:${doc.id}`}>
                    📄 Document: {doc.name} ({doc.type})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Tasks">
                {clientTasks.map(tsk => (
                  <option key={tsk.id} value={`task:${tsk.id}`}>
                    📋 Task: {tsk.title} ({tsk.status})
                  </option>
                ))}
              </optgroup>
            </select>

            {/* Validation Error (Requirement 4) */}
            {anchorError && (
              <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '6px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>⚠️</span>
                <span>{anchorError}</span>
              </div>
            )}

            {/* Document Upload Mock (Requirement 3) */}
            <div style={{
              marginTop: '0.75rem',
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(168, 85, 247, 0.05)',
              border: '1px dashed rgba(168, 85, 247, 0.4)',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px'
            }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Can't find the right document? Upload it now:
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid #a855f7',
                    color: '#d8b4fe',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>📎</span>
                  <span>Attach Document</span>
                </button>
              </div>
            </div>
            {uploadSuccess && (
              <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: '6px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>{uploadSuccess}</span>
              </div>
            )}
          </div>

          {/* Visibility Toggle (Requirement 1c) */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px' }}>
              Visibility
            </label>
            {isClientRole ? (
              <div style={{
                padding: '10px 12px',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>👁</span>
                <span><strong>Client Visible</strong> — This message is shared with your tax preparer.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setVisibility('client_visible')}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: visibility === 'client_visible' ? '1px solid var(--accent)' : '1px solid var(--border)',
                    backgroundColor: visibility === 'client_visible' ? 'rgba(168, 85, 247, 0.15)' : 'var(--surface-elevated)',
                    color: visibility === 'client_visible' ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>👁</span>
                  <span>Client-Visible</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('internal')}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: visibility === 'internal' ? '1px solid #f59e0b' : '1px solid var(--border)',
                    backgroundColor: visibility === 'internal' ? 'rgba(245, 158, 11, 0.15)' : 'var(--surface-elevated)',
                    color: visibility === 'internal' ? '#fde047' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>🔒</span>
                  <span>Internal (Staff Only)</span>
                </button>
              </div>
            )}
          </div>

          {/* Message Text Input (Requirement 1b) */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px' }}>
              Message Text <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Type your message here..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Requires Action Checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="reqAction"
              checked={requiresAction}
              onChange={e => setRequiresAction(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
            />
            <label htmlFor="reqAction" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', cursor: 'pointer' }}>
              Flag as requiring action from recipient
            </label>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'var(--surface-elevated)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            style={{
              padding: '8px 20px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: isSendDisabled ? 'rgba(168, 85, 247, 0.4)' : 'var(--accent)',
              color: '#fff',
              cursor: isSendDisabled ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              opacity: isSendDisabled ? 0.7 : 1,
              transition: 'all 0.15s ease'
            }}
          >
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
}
