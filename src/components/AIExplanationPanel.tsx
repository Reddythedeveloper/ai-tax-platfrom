import React from 'react';
import type { ReturnField } from '../data/schema';

export interface AIExplanationPanelProps {
  field: ReturnField;
  onVerify: () => void;
  onEdit: () => void;
  onClose: () => void;
  onSelectDocument?: (docId: string, page?: string) => void;
  onEscalate?: () => void;
}

export default function AIExplanationPanel({
  field,
  onVerify,
  onEdit,
  onClose,
  onSelectDocument,
  onEscalate,
}: AIExplanationPanelProps) {
  // Confidence helper per Decision 4.3a (ALWAYS percentage + plain-language label together)
  const getConfidenceFormatted = (score: number) => {
    let label = 'Medium confidence';
    if (score >= 90) label = 'High confidence';
    else if (score < 75) label = 'Low confidence';
    return `${score}% - ${label}`;
  };

  const isLowConfidence = field.confidenceScore < 75;

  // Generate plausible explanation details based on field
  const whatItDid = `Extracted value "${typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}" for ${field.label}.`;
  const whyReasoning = field.transformation || 'Automated extraction and rule evaluation from linked tax document.';

  return (
    <div style={{
      backgroundColor: 'var(--surface-elevated)',
      border: '1px solid #a855f7',
      borderRadius: '8px',
      padding: '1.25rem',
      marginTop: '0.75rem',
      boxShadow: '0 10px 25px -5px rgba(168, 85, 247, 0.15)',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.1rem' }}>🤖</span>
          <h3 style={{ color: '#d8b4fe', margin: 0, fontSize: '1rem', fontWeight: 600 }}>AI Extraction Details</h3>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem', padding: '2px 6px' }}
        >
          ✕
        </button>
      </div>

      {/* Routed for Senior Review Banner */}
      {field.dataState === 'requires_approval' && (
        <div style={{
          backgroundColor: 'rgba(245, 158, 11, 0.15)',
          borderLeft: '3px solid #f59e0b',
          color: '#fde047',
          padding: '0.75rem',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span>🛡️</span>
          <span>Routed for Senior CPA Review — Awaiting manual verification</span>
        </div>
      )}

      {/* Uncertainty Flag if Low Confidence and not yet routed */}
      {isLowConfidence && field.dataState !== 'requires_approval' && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          borderLeft: '3px solid #ef4444',
          color: '#fca5a5',
          padding: '0.75rem',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span>⚠️</span>
          <span>Low confidence — please verify manually or flag for senior review</span>
        </div>
      )}

      {/* Confidence Score (ALWAYS formatted together) */}
      <div style={{ marginBottom: '0.75rem' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
          Confidence Score
        </span>
        <span style={{
          color: isLowConfidence ? '#fca5a5' : field.confidenceScore >= 90 ? 'var(--success)' : '#fde047',
          fontWeight: 700,
          fontSize: '0.95rem',
        }}>
          {getConfidenceFormatted(field.confidenceScore)}
        </span>
      </div>

      {/* What it did */}
      <div style={{ marginBottom: '0.75rem' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
          What the AI Did
        </span>
        <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.4 }}>
          {whatItDid}
        </div>
      </div>

      {/* Why (Reasoning) */}
      <div style={{ marginBottom: '0.75rem' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
          Why (Reasoning)
        </span>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
          {whyReasoning}
        </div>
      </div>

      {/* Evidence */}
      {field.sourceDocumentId && (
        <div style={{ marginBottom: '1.25rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
            Evidence
          </span>
          <button
            onClick={() => onSelectDocument && onSelectDocument(field.sourceDocumentId, field.sourcePage)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              padding: '6px 10px',
              borderRadius: '6px',
              color: 'var(--accent)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            <span>📄 View Source Doc ({field.sourcePage || 'Page 1'})</span>
            <span>→</span>
          </button>
        </div>
      )}

      {/* Suggested Action & Correction Workflow buttons */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          Suggested: <strong style={{ color: 'var(--text-primary)' }}>{field.dataState === 'requires_approval' ? 'Senior Review' : isLowConfidence ? 'Verify manually or flag' : 'Verify or Edit'}</strong>
        </span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {field.confidenceScore < 80 && field.dataState !== 'requires_approval' && (
            <button
              onClick={() => {
                if (onEscalate) onEscalate();
              }}
              style={{
                backgroundColor: '#f59e0b',
                border: 'none',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>⚠️ Flag for Senior Review</span>
            </button>
          )}
          {field.dataState === 'requires_approval' && (
            <div style={{
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid #f59e0b',
              color: '#f59e0b',
              padding: '6px 10px',
              borderRadius: '4px',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>✓ Routed for Senior Review</span>
            </div>
          )}
          <button
            onClick={onEdit}
            style={{
              backgroundColor: 'transparent',
              border: '1px solid #3b82f6',
              color: '#60a5fa',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            ✏️ Edit Inline
          </button>
          <button
            onClick={onVerify}
            style={{
              backgroundColor: 'var(--success)',
              border: 'none',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            ✓ Verify Value
          </button>
        </div>
      </div>
    </div>
  );
}
