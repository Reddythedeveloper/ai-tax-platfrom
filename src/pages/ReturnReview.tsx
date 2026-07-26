import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  getReturnsByClient, 
  getFields, 
  getDocumentsByReturn, 
  getReturnById, 
  updateField, 
  getClientNameByClientId,
  getTasksByReturn,
  getMessagesByReturn,
  getUsers,
  updateReturnStatus
} from '../data/mockDb';
import DocumentViewerPanel from '../components/DocumentViewerPanel';
import TransformationBreakdown from '../components/TransformationBreakdown';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import AIExplanationPanel from '../components/AIExplanationPanel';
import PersistentContextHeader from '../components/PersistentContextHeader';
import MessageThread from '../components/MessageThread';
import type { ReturnField } from '../data/schema';
import { isClientRole } from '../data/schema';
import { useSession } from '../contexts/SessionContext';

import ModernAIIcon from '../components/ModernAIIcon';

export default function ReturnReview() {
  const { id: returnId } = useParams<{ id: string }>();
  const { activeRole } = useSession();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Guard check: Redirect client roles to '/' immediately
  useEffect(() => {
    if (isClientRole(activeRole || '')) {
      navigate('/', { replace: true });
    }
  }, [activeRole, navigate]);

  const highlightFieldId = searchParams.get('highlight');
  const tabParam = searchParams.get('tab');
  const docIdParam = searchParams.get('doc');

  const [activeTab, setActiveTab] = useState<'overview' | 'review' | 'documents' | 'issues' | 'tasks' | 'messages' | 'activity'>(
    (tabParam as any) || (highlightFieldId ? 'review' : 'overview')
  );

  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [selectedAiFieldId, setSelectedAiFieldId] = useState<string | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [fields, setFields] = useState<ReturnField[]>([]);
  const [actionNotification, setActionNotification] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);

  useEffect(() => {
    if (returnId) {
      setFields(getFields().filter(f => f.returnId === returnId));
    }
  }, [returnId, refreshCounter]);

  useEffect(() => {
    if (highlightFieldId) {
      setActiveTab('review');
      setActiveFieldId(highlightFieldId);
      const timer = setTimeout(() => {
        const el = document.getElementById(`field-${highlightFieldId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [highlightFieldId]);

  const returnRecord = useMemo(() => {
    return returnId ? getReturnById(returnId) : undefined;
  }, [returnId, refreshCounter]);

  const documents = useMemo(() => {
    return returnId ? getDocumentsByReturn(returnId) : [];
  }, [returnId]);

  const tasks = useMemo(() => {
    return returnId ? getTasksByReturn(returnId) : [];
  }, [returnId]);

  const messages = useMemo(() => {
    return returnId ? getMessagesByReturn(returnId) : [];
  }, [returnId]);

  if (!returnId || fields.length === 0 || !returnRecord) {
    return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Loading return workspace...</div>;
  }

  const clientName = getClientNameByClientId(returnRecord.clientId);
  const preparerUser = getUsers().find(u => u.id === returnRecord.assignedPreparerId);
  const reviewerUser = getUsers().find(u => u.roles.includes('reviewer'));

  const activeField = fields.find(f => f.id === activeFieldId);
  
  const activeDocument = docIdParam 
    ? documents.find(d => d.id === docIdParam) || null
    : activeField 
      ? documents.find(d => d.id === activeField.sourceDocumentId) || null 
      : null;

  // Correction workflow handlers
  const handleVerifyField = (fieldId: string) => {
    updateField(fieldId, { dataState: 'verified' });
    setFields(prev => prev.map(f => f.id === fieldId ? { ...f, dataState: 'verified' } : f));
    if (selectedAiFieldId === fieldId) setSelectedAiFieldId(null);
  };

  const handleEscalateField = (fieldId: string) => {
    updateField(fieldId, { dataState: 'requires_approval' });
    setFields(prev => prev.map(f => f.id === fieldId ? { ...f, dataState: 'requires_approval' } : f));
  };

  const handleStartEdit = (fieldId: string, currentVal: string | number) => {
    setEditingFieldId(fieldId);
    setEditValue(String(currentVal));
  };

  const handleSaveEdit = (fieldId: string) => {
    const numVal = Number(editValue);
    const finalVal = !isNaN(numVal) && editValue.trim() !== '' ? numVal : editValue;
    updateField(fieldId, { value: finalVal, dataState: 'verified' });
    setFields(prev => prev.map(f => f.id === fieldId ? { ...f, value: finalVal, dataState: 'verified' } : f));
    setEditingFieldId(null);
    if (selectedAiFieldId === fieldId) setSelectedAiFieldId(null);
  };

  // Role Action Handlers
  const handlePreparerSubmitReview = () => {
    setActionNotification("Return submitted to Senior Reviewer for supervisory sign-off.");
    setTimeout(() => setActionNotification(null), 5000);
  };

  const handleReviewerApproveFiling = () => {
    setActionNotification("Supervisory Sign-Off Complete! Return marked as FILED.");
    setTimeout(() => setActionNotification(null), 5000);
  };

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setSearchParams(prev => {
      prev.set('tab', tab);
      return prev;
    });
  };

  const verifiedCount = fields.filter(f => f.dataState === 'verified').length;
  const completionPercentage = Math.round((verifiedCount / fields.length) * 100);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '3rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Toast Notification */}
      {actionNotification && (
        <div style={{
          backgroundColor: 'var(--success-bg)',
          border: '1px solid var(--success)',
          color: 'var(--success)',
          padding: '10px 16px',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontWeight: 600,
          fontSize: '0.85rem'
        }}>
          ✅ {actionNotification}
        </div>
      )}

      {/* Contextual Back Navigation & Sticky Header */}
      <div style={{ marginBottom: '0.5rem' }}>
        <ContextualBackLink />
      </div>

      <PersistentContextHeader 
        clientId={returnRecord.clientId}
        taxYear={returnRecord.taxYear}
        status={returnRecord.status}
      />

      {/* Return Sub-Navigation Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        borderBottom: '1px solid var(--border)',
        marginBottom: '1.5rem',
        overflowX: 'auto',
        userSelect: 'none'
      }}>
        {[
          { key: 'overview', label: 'Overview', icon: '👁️' },
          { key: 'review', label: 'Review & Trace', icon: '📑' },
          { key: 'documents', label: `Documents (${documents.length})`, icon: '📁' },
          { key: 'issues', label: `Issues (${fields.filter(f => f.dataState === 'requires_approval').length})`, icon: '⚠️' },
          { key: 'tasks', label: `Tasks (${tasks.length})`, icon: '☑️' },
          { key: 'messages', label: `Messages (${messages.length})`, icon: '💬' },
          { key: 'activity', label: 'Activity Log', icon: '⚡' },
        ].map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key as any)}
              className="focus-ring transition-all"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 16px',
                background: 'transparent',
                border: 'none',
                borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT RENDERER */}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
          
          {/* Status & Review Stage Card */}
          <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Stage 6 of 11
              </span>
              <span style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#2563eb', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                Under Review
              </span>
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
              Under Review
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0', lineHeight: 1.4 }}>
              Reviewer is checking calculations, source document citations, and risk items before final sign-off.
            </p>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>NEXT ACTION</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Complete verification & review</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>RESPONSIBLE</span>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{reviewerUser?.name || 'Senior Reviewer'}</span>
              </div>
            </div>
          </div>

          {/* Role Workflow Action Panel */}
          <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                ⚙️ WORKFLOW ACTIONS ({activeRole === 'reviewer' ? 'Reviewer' : 'Preparer'})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {activeRole === 'reviewer' ? (
                  <button
                    onClick={handleReviewerApproveFiling}
                    style={{
                      backgroundColor: 'var(--success)', color: '#ffffff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left'
                    }}
                  >
                    ✓ Complete Supervisory Sign-Off & File →
                  </button>
                ) : (
                  <button
                    onClick={handlePreparerSubmitReview}
                    style={{
                      backgroundColor: 'var(--accent)', color: '#ffffff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left'
                    }}
                  >
                    📋 Submit Return for Senior Review →
                  </button>
                )}

                <button
                  onClick={() => handleTabChange('review')}
                  style={{
                    backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '8px 14px', borderRadius: '6px', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left'
                  }}
                >
                  Open Review Workspace →
                </button>

                {/* Staff Stage Controller (Sarah Chen & Michael Rodriguez) */}
                {!isClientRole(activeRole || '') && (
                  <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                      CHANGE RETURN STAGE:
                    </label>
                    <select
                      value={returnRecord.status}
                      onChange={e => {
                        updateReturnStatus(returnRecord.id, e.target.value as any);
                        setRefreshCounter(c => c + 1);
                      }}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--surface-elevated)',
                        color: 'var(--text-primary)',
                        fontSize: '0.82rem',
                        fontWeight: 700
                      }}
                    >
                      <option value="gathering_docs">📁 Gathering Documents</option>
                      <option value="in_preparation">✏️ In Preparation</option>
                      <option value="pending_review">📋 Pending Senior Review</option>
                      <option value="pending_client_action">⚠️ Action Needed from Client</option>
                      <option value="filed">✅ Filed & Signed</option>
                      <option value="blocked">⛔ Blocked / On Hold</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Client & Metadata Card */}
          <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
              {clientName}
            </h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Individual Return · Tax Year {returnRecord.taxYear} · {returnRecord.id.toUpperCase()}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '0.8rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>DEADLINE</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>2026-04-15</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', fontWeight: 700 }}>PREPARER</span>
                <button
                  onClick={() => navigate('/messages')}
                  style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, color: 'var(--accent)', cursor: 'pointer', fontSize: '0.8rem' }}
                  title="Click to chat with preparer"
                >
                  💬 {preparerUser?.name || 'Maya Patel'}
                </button>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', fontWeight: 700 }}>REVIEWER</span>
                <button
                  onClick={() => navigate('/messages')}
                  style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, color: 'var(--accent)', cursor: 'pointer', fontSize: '0.8rem' }}
                  title="Click to chat with reviewer"
                >
                  💬 {reviewerUser?.name || 'Daniel Kim'}
                </button>
              </div>
            </div>
          </div>

          {/* Completion Progress Bar Card */}
          <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                COMPLETION PROGRESS
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                {completionPercentage}%
              </div>
              <div style={{ height: '8px', borderRadius: '4px', backgroundColor: 'var(--border)', overflow: 'hidden' }}>
                <div style={{ width: `${completionPercentage}%`, height: '100%', backgroundColor: 'var(--accent)' }} />
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
              {verifiedCount} of {fields.length} line items verified & checked.
            </div>
          </div>
        </div>
      )}

      {/* 2. REVIEW & TRACE TAB */}
      {activeTab === 'review' && (
        <div style={{ display: 'grid', gridTemplateColumns: activeDocument ? '1fr 1fr' : '1fr', gap: '1.5rem', alignItems: 'start' }}>
          
          {/* Left Column: Form Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                    Form 1040 — Line Items
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.8rem' }}>
                    Click any field to view source document citations and mathematical calculation rules.
                  </p>
                </div>
              </div>

              {/* Form Fields List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {fields.map(field => {
                  const isSelected = activeFieldId === field.id;
                  const isAiSelected = selectedAiFieldId === field.id;
                  const isEditing = editingFieldId === field.id;

                  return (
                    <div
                      key={field.id}
                      id={`field-${field.id}`}
                      style={{
                        backgroundColor: isSelected ? 'var(--surface-elevated)' : 'var(--bg)',
                        border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: '6px',
                        padding: '10px 14px',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div 
                        onClick={() => {
                          setActiveFieldId(field.id);
                          if (field.sourceDocumentId) {
                            setSearchParams(prev => {
                              prev.set('doc', field.sourceDocumentId);
                              if (field.sourcePage) prev.set('page', field.sourcePage);
                              return prev;
                            });
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.88rem' }}>
                            {field.label}
                          </span>
                          <InteractionStateToken 
                            state={field.dataState} 
                            confidenceScore={field.confidenceScore} 
                          />
                        </div>

                        {/* Inline Editable Field Value */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: '6px', flex: 1, marginRight: '8px' }} onClick={e => e.stopPropagation()}>
                              <input
                                type="text"
                                value={editValue}
                                onChange={e => setEditValue(e.target.value)}
                                style={{
                                  padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--accent)',
                                  backgroundColor: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.85rem', flex: 1
                                }}
                              />
                              <button
                                onClick={() => handleSaveEdit(field.id)}
                                style={{ backgroundColor: 'var(--success)', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}
                            </span>
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartEdit(field.id, field.value);
                              }}
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}
                              title="Edit Field Inline"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAiFieldId(isAiSelected ? null : field.id);
                              }}
                              style={{
                                backgroundColor: isAiSelected ? '#f3e8ff' : 'var(--surface-elevated)',
                                border: '1px solid #7e22ce',
                                color: '#6b21a8',
                                padding: '3px 8px',
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <ModernAIIcon size={13} color="#6b21a8" />
                              <span>AI Info</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Mathematical Transformation Breakdown */}
                      {isSelected && field.transformation && (
                        <TransformationBreakdown transformation={field.transformation} />
                      )}

                      {/* AI Explanation Panel Dropdown */}
                      {isAiSelected && (
                        <AIExplanationPanel 
                          field={field}
                          onVerify={() => handleVerifyField(field.id)}
                          onEdit={() => handleStartEdit(field.id, field.value)}
                          onClose={() => setSelectedAiFieldId(null)}
                          onEscalate={() => handleEscalateField(field.id)}
                          onSelectDocument={(docId, page) => {
                            setSearchParams(prev => {
                              prev.set('doc', docId);
                              if (page) prev.set('page', page);
                              return prev;
                            });
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Document Viewer */}
          {activeDocument && (
            <div style={{ position: 'sticky', top: '16px' }}>
              <DocumentViewerPanel 
                document={activeDocument} 
              />
            </div>
          )}
        </div>
      )}

      {/* 3. DOCUMENTS TAB */}
      {activeTab === 'documents' && (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Attached Source Documents ({documents.length})
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {documents.map(doc => (
              <div key={doc.id} style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1rem' }}>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  📄 {doc.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  Type: {doc.type.toUpperCase()} · Pages: {doc.pageCount}
                </div>
                <button
                  onClick={() => {
                    handleTabChange('review');
                    setSearchParams(prev => {
                      prev.set('doc', doc.id);
                      return prev;
                    });
                  }}
                  style={{ backgroundColor: 'var(--accent)', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  View in Split Viewer →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. ISSUES TAB */}
      {activeTab === 'issues' && (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Return Risk Items & AI Flags
          </h2>
          {fields.filter(f => f.dataState === 'requires_approval').map(f => (
            <div key={f.id} style={{ backgroundColor: 'var(--warning-bg)', borderLeft: '4px solid var(--warning)', borderRadius: '6px', padding: '1rem', marginBottom: '0.75rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>⚠️ {f.label}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Current Value: {typeof f.value === 'number' ? `$${f.value.toLocaleString()}` : f.value} · Confidence: {f.confidenceScore}%
              </div>
              <button
                onClick={() => {
                  handleTabChange('review');
                  setActiveFieldId(f.id);
                }}
                style={{ marginTop: '8px', backgroundColor: 'var(--warning)', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Resolve Issue →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 5. TASKS TAB */}
      {activeTab === 'tasks' && (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Tasks & Action Items ({tasks.length})
          </h2>
          {tasks.map(t => (
            <div key={t.id} style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: '6px', padding: '1rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{t.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status: {t.status} · Due: {t.dueDate}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. MESSAGES TAB */}
      {activeTab === 'messages' && (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Return Conversation Threads ({messages.length})
          </h2>
          {messages.map(m => (
            <MessageThread key={m.id} message={m} />
          ))}
        </div>
      )}

      {/* 7. ACTIVITY LOG TAB */}
      {activeTab === 'activity' && (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Audit Trail & Activity History
          </h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>• Return status set to <strong>Under Review</strong> by Daniel Kim</div>
            <div>• Source Document <strong>Form_W2_AcmeCorp.pdf</strong> verified</div>
            <div>• Questionnaire section <strong>Employment & W-2 Details</strong> completed</div>
          </div>
        </div>
      )}

    </div>
  );
}
