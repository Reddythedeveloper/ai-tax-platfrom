import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getReturnsByClient, getFields, getDocumentsByReturn } from '../data/mockDb';
import DocumentViewerPanel from '../components/DocumentViewerPanel';
import TransformationBreakdown from '../components/TransformationBreakdown';
import RelatedObjectsPanel from '../components/RelatedObjectsPanel';
import ContextualBackLink from '../components/ContextualBackLink';
import type { ReturnField, Document } from '../data/schema';

export default function ReturnReview() {
  const { id: returnId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const highlightFieldId = searchParams.get('highlight');
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);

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

  const data = useMemo(() => {
    if (!returnId) return null;
    const fields = getFields().filter(f => f.returnId === returnId);
    const documents = getDocumentsByReturn(returnId);
    return { fields, documents };
  }, [returnId]);

  if (!data) return <div style={{ padding: '2rem', color: 'var(--text-primary)' }}>Return not found.</div>;

  const { fields, documents } = data;
  
  const docIdParam = searchParams.get('doc');
  const activeField = fields.find(f => f.id === activeFieldId);
  
  const activeDocument = docIdParam 
    ? documents.find(d => d.id === docIdParam) || null
    : activeField 
      ? documents.find(d => d.id === activeField.sourceDocumentId) || null 
      : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 110px)' }}>
      <ContextualBackLink />
      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '2rem', flex: 1, minHeight: 0 }}>
      {/* Left Panel: Return Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface-elevated)' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Return Fields</h2>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {fields.map(field => {
            const isActive = field.id === activeFieldId;
            return (
              <div
                key={field.id}
                id={`field-${field.id}`}
                onClick={() => setActiveFieldId(field.id)}
                style={{
                  backgroundColor: isActive ? 'var(--surface-elevated)' : 'transparent',
                  border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: '6px',
                  padding: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.95rem' }}>{field.label}</div>
                  <div style={{
                    backgroundColor: field.dataState === 'ai_extracted' ? 'rgba(99,102,241,0.2)' : 'rgba(34,197,94,0.2)',
                    color: field.dataState === 'ai_extracted' ? 'var(--accent)' : 'var(--success)',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>
                    {field.dataState === 'ai_extracted' ? `AI (${field.confidenceScore}%)` : 'Verified'}
                  </div>
                </div>
                
                <div style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700 }}>
                  {typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}
                </div>

                {isActive && (
                  <TransformationBreakdown transformation={field.transformation} />
                )}
              </div>
            );
          })}
        </div>
        {activeFieldId && (
          <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', backgroundColor: 'var(--surface-elevated)' }}>
            <RelatedObjectsPanel objectId={returnId!} />
          </div>
        )}
      </div>

      {/* Right Panel: Document Viewer */}
      <DocumentViewerPanel document={activeDocument} targetPage={activeField?.sourcePage} />
      </div>
    </div>
  );
}
