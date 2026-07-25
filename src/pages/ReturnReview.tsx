import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getReturnsByClient, getFields, getDocumentsByReturn, getReturnById, updateField } from '../data/mockDb';
import DocumentViewerPanel from '../components/DocumentViewerPanel';
import TransformationBreakdown from '../components/TransformationBreakdown';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import AIExplanationPanel from '../components/AIExplanationPanel';
import PersistentContextHeader from '../components/PersistentContextHeader';
import type { ReturnField, Document } from '../data/schema';

export default function ReturnReview() {
  const { id: returnId } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightFieldId = searchParams.get('highlight');
  
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [selectedAiFieldId, setSelectedAiFieldId] = useState<string | null>(null);
  
  // Inline editing state for correction workflow
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  
  // Local fields state to reflect instant verification/edits without refresh
  const [fields, setFields] = useState<ReturnField[]>([]);

  useEffect(() => {
    if (returnId) {
      setFields(getFields().filter(f => f.returnId === returnId));
    }
  }, [returnId]);

  useEffect(() => {
    if (highlightFieldId) {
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
  }, [returnId]);

  const documents = useMemo(() => {
    return returnId ? getDocumentsByReturn(returnId) : [];
  }, [returnId]);

  if (!returnId || fields.length === 0) {
    return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Loading return fields...</div>;
  }

  const docIdParam = searchParams.get('doc');
  const pageParam = searchParams.get('page');
  const activeField = fields.find(f => f.id === activeFieldId);
  
  const activeDocument = docIdParam 
    ? documents.find(d => d.id === docIdParam) || null
    : activeField 
      ? documents.find(d => d.id === activeField.sourceDocumentId) || null 
      : null;

  // Challenge 10 correction workflow handlers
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', overflow: 'hidden' }}>
      {/* Persistent Context Header (Ch09c) */}
      <PersistentContextHeader
        clientId={returnRecord?.clientId}
        taxYear={returnRecord?.taxYear}
        status={returnRecord?.status}
        title="Return Review"
      />

      <div style={{ padding: '0 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <ContextualBackLink />
        <RelatedObjectsPanel objectId={returnId!} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '450px 1fr', gap: '1.5rem', flex: 1, minHeight: 0, padding: '0 1.25rem 1.25rem 1.25rem' }}>
        {/* Left Panel: Return Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface-elevated)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Return Fields</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{fields.length} items</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {fields.map(field => {
              const isActive = field.id === activeFieldId;
              const isAiSelected = field.id === selectedAiFieldId;
              const isEditing = field.id === editingFieldId;

              return (
                <div
                  key={field.id}
                  id={`field-${field.id}`}
                  onClick={() => setActiveFieldId(field.id)}
                  style={{
                    padding: '1rem',
                    backgroundColor: isActive ? 'rgba(168, 85, 247, 0.08)' : 'var(--surface-elevated)',
                    border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.95rem' }}>{field.label}</div>
                    
                    {/* Challenge 08 Interaction State Token */}
                    <InteractionStateToken
                      state={field.dataState}
                      confidenceScore={field.confidenceScore}
                      onClick={() => {
                        if (field.dataState === 'ai_generated') {
                          setSelectedAiFieldId(isAiSelected ? null : field.id);
                          if (!isAiSelected) {
                            setActiveFieldId(field.id);
                          }
                        } else if (field.dataState === 'editable' || field.dataState === 'requires_approval') {
                          handleStartEdit(field.id, field.value);
                        }
                      }}
                    />
                  </div>
                  
                  {/* Inline Editing vs Display Value (Ch10 correction workflow) */}
                  {isEditing ? (
                    <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <input
                        type="text"
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '0.4rem 0.5rem',
                          borderRadius: '4px',
                          border: '1px solid var(--accent)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text-primary)',
                          fontSize: '0.9rem'
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveEdit(field.id)}
                        style={{
                          padding: '0.4rem 0.75rem',
                          backgroundColor: 'var(--success)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingFieldId(null)}
                        style={{
                          padding: '0.4rem 0.5rem',
                          backgroundColor: 'transparent',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 600 }}>
                      {typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}
                    </div>
                  )}

                  {isActive && !isEditing && (
                    <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <TransformationBreakdown transformation={field.transformation} />
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Source: {field.sourcePage || 'N/A'}</span>
                        <span style={{ color: 'var(--accent)', fontWeight: 500 }}>View Doc →</span>
                      </div>
                    </div>
                  )}

                  {/* Challenge 10 AI Explanation Panel */}
                  {isAiSelected && (
                    <div onClick={e => e.stopPropagation()}>
                      <AIExplanationPanel
                        field={field}
                        onVerify={() => handleVerifyField(field.id)}
                        onEdit={() => handleStartEdit(field.id, field.value)}
                        onEscalate={() => handleEscalateField(field.id)}
                        onClose={() => setSelectedAiFieldId(null)}
                        onSelectDocument={(docId, page) => {
                          setActiveFieldId(field.id);
                          setSearchParams({ doc: docId, ...(page ? { page } : {}) });
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Document Viewer */}
        <DocumentViewerPanel document={activeDocument} targetPage={pageParam || activeField?.sourcePage} />
      </div>
    </div>
  );
}

