import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getClients, getDocumentsByClient, getTasksByClient, getReturnsByClient, addMessage, addDocument, getClientNameByClientId, getUsers } from '../data/mockDb';
import type { Message, Document, Task, Client, MessageVisibility } from '../data/schema';
import { isClientRole as isClientRoleCheck } from '../data/schema';

interface NewMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMessageSent: () => void;
  initialContent?: string;
  initialRecipientId?: string;
}

export default function NewMessageModal({ isOpen, onClose, onMessageSent, initialContent, initialRecipientId }: NewMessageModalProps) {
  const { currentUser, activeRole } = useSession();
  
  const allClients = useMemo(() => getClients(), []);
  const allUsers = useMemo(() => getUsers(), []);

  const [selectedRecipientId, setSelectedRecipientId] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      if (initialRecipientId) {
        setSelectedRecipientId(initialRecipientId);
        const matchClient = allClients.find(c => c.userId === initialRecipientId);
        if (matchClient) setSelectedClientId(matchClient.id);
        else setSelectedClientId(allClients[0]?.id || 'client-1');
      } else if (allClients.length > 0 && !selectedClientId) {
        setSelectedClientId(allClients[0].id);
        setSelectedRecipientId(allClients[0].userId);
      }
    }
  }, [isOpen, initialRecipientId, allClients, selectedClientId]);

  const [anchorType, setAnchorType] = useState<'document' | 'task' | null>(null);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [visibility, setVisibility] = useState<MessageVisibility>('client_visible');
  const [requiresAction, setRequiresAction] = useState<boolean>(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset fields when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      if (initialContent) setContent(initialContent);
    } else {
      setAnchorType(null);
      setSelectedAnchorId('');
      setContent('');
      setVisibility('client_visible');
      setRequiresAction(false);
      setUploadSuccess(null);
    }
  }, [isOpen, initialContent]);

  const handleRecipientChange = (recId: string) => {
    setSelectedRecipientId(recId);
    const matchClient = allClients.find(c => c.userId === recId);
    if (matchClient) {
      setSelectedClientId(matchClient.id);
    } else {
      setSelectedClientId(allClients[0]?.id || 'client-1');
      setVisibility('internal');
    }
    setAnchorType(null);
    setSelectedAnchorId('');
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
    setUploadSuccess(`✓ Uploaded and selected "${file.name}" as anchor!`);
  };

  const handleSend = () => {
    if (!content.trim()) return;

    let targetReturnId = 'ret-1';
    if (selectedClientId) {
      const returns = getReturnsByClient(selectedClientId);
      if (returns.length > 0) targetReturnId = returns[0].id;
    }

    if (anchorType === 'document' && selectedAnchorId) {
      const doc = clientDocs.find(d => d.id === selectedAnchorId);
      if (doc) targetReturnId = doc.returnId;
    } else if (anchorType === 'task' && selectedAnchorId) {
      const tsk = clientTasks.find(t => t.id === selectedAnchorId);
      if (tsk) targetReturnId = tsk.returnId;
    }

    const isClientRole = isClientRoleCheck(activeRole || '');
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
      ownerOfNextAction: requiresAction ? selectedRecipientId || 'user-2' : ''
    };

    addMessage(newMsg);
    onMessageSent();
    onClose();
  };

  if (!isOpen) return null;

  const isClientRole = isClientRoleCheck(activeRole || '');
  const isSendDisabled = !content.trim();

  // Internal staff list (excluding current logged-in user so Sarah or Michael don't message themselves)
  const staffMembers = allUsers.filter(u => (u.roles.includes('reviewer') || u.roles.includes('preparer')) && u.id !== currentUser?.id);
  const clientMembers = allUsers.filter(u => (!u.roles.includes('reviewer') && !u.roles.includes('preparer')) && u.id !== currentUser?.id);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(3px)',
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
        boxShadow: 'var(--shadow-lg)',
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
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: 800 }}>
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
          
          {/* Recipient Selector (Allows messaging Michael Rodriguez or Clients) */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '6px' }}>
              Recipient / Send To
            </label>
            <select
              value={selectedRecipientId}
              onChange={e => handleRecipientChange(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontWeight: 600
              }}
            >
              <optgroup label="Internal Staff & CPA Reviewers">
                {staffMembers.map(u => (
                  <option key={u.id} value={u.id}>
                    👤 {u.name} ({u.roles.includes('reviewer') ? 'Senior Reviewer' : 'CPA Preparer'})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Client Accounts">
                {clientMembers.map(u => (
                  <option key={u.id} value={u.id}>
                    💼 {u.name} (Client)
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Anchor Picker (Optional) */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px' }}>
              Anchor Object <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(Optional)</span>
            </label>
            <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '8px' }}>
              Optionally link this message thread to a specific Document or Task for context tracking.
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
              }}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
            >
              <option value="">-- General Message (No Linked Anchor) --</option>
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

            {/* Document Upload Quick Launcher */}
            <div style={{
              marginTop: '0.75rem',
              padding: '0.75rem 1rem',
              backgroundColor: '#f3e8ff',
              border: '1px dashed #9333ea',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px'
            }}>
              <div style={{ fontSize: '0.82rem', color: '#6b21a8', fontWeight: 600 }}>
                Want to attach a document? Upload it now:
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
                    border: '1px solid #7e22ce',
                    color: '#6b21a8',
                    padding: '6px 14px',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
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
              <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: '6px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>{uploadSuccess}</span>
              </div>
            )}
          </div>

          {/* Visibility Toggle */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '6px' }}>
              Visibility Mode
            </label>
            {isClientRole ? (
              <div style={{
                padding: '10px 12px',
                backgroundColor: '#dcfce7',
                border: '1px solid #16a34a',
                borderRadius: '6px',
                color: '#15803d',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 600
              }}>
                <span>👁</span>
                <span><strong>Client Visible</strong> — Shared directly with your CPA tax preparer.</span>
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
                    border: visibility === 'client_visible' ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                    backgroundColor: visibility === 'client_visible' ? 'var(--accent-subtle)' : 'var(--surface-elevated)',
                    color: visibility === 'client_visible' ? 'var(--accent)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 700,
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
                    border: visibility === 'internal' ? '1.5px solid #d97706' : '1px solid var(--border)',
                    backgroundColor: visibility === 'internal' ? '#fef3c7' : 'var(--surface-elevated)',
                    color: visibility === 'internal' ? '#92400e' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 700,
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

          {/* Message Text Input */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '6px' }}>
              Message Text <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Type your message here..."
              style={{
                width: '100%',
                boxSizing: 'border-box',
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
            <label htmlFor="reqAction" style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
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
          gap: '10px'
        }}>
          <button
            onClick={onClose}
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              padding: '8px 16px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          
          <button
            onClick={handleSend}
            disabled={isSendDisabled}
            style={{
              backgroundColor: isSendDisabled ? 'var(--border)' : 'var(--accent)',
              color: isSendDisabled ? 'var(--text-muted)' : '#ffffff',
              border: 'none',
              padding: '8px 20px',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: isSendDisabled ? 'not-allowed' : 'pointer'
            }}
          >
            Send Message →
          </button>
        </div>
      </div>
    </div>
  );
}
