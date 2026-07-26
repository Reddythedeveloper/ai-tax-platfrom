import React from 'react';
import type { ReturnField } from '../data/schema';
import ModernAIIcon from './ModernAIIcon';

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
  // Confidence helper (ALWAYS percentage + plain-language label together)
  const getConfidenceFormatted = (score: number) => {
    let label = 'Medium confidence';
    if (score >= 90) label = 'High confidence';
    else if (score < 75) label = 'Low confidence';
    return `${score}% - ${label}`;
  };

  const isLowConfidence = field.confidenceScore < 75;

  // Generate high-contrast, specific tax explanation details based on field
  const whatItDid = `Extracted value "${typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value}" for ${field.label}.`;
  const whyReasoning = field.transformation || 'Automated extraction and rule evaluation cross-referenced with IRS Form 1040 line item rules.';

  // High-contrast confidence color helper
  const getConfidenceColor = (score: number) => {
    if (score >= 90) return '#15803d'; // High contrast forest green
    if (score < 75) return '#b91c1c'; // High contrast crimson red
    return '#b45309'; // High contrast dark amber
  };

  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '2px solid #7e22ce',
      borderRadius: '10px',
      padding: '1.25rem',
      marginTop: '0.75rem',
      boxShadow: 'var(--shadow-md)',
      position: 'relative',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ModernAIIcon size={20} color="#7e22ce" />
          <h3 style={{ color: '#581c87', margin: 0, fontSize: '1rem', fontWeight: 800 }}>AI Extraction Details</h3>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem', padding: '2px 6px', fontWeight: 700 }}
        >
          ✕
        </button>
      </div>

      {/* High-Contrast Routed for Senior Review Banner */}
      {field.dataState === 'requires_approval' && (
        <div style={{
          backgroundColor: '#fef3c7',
          border: '1px solid #f59e0b',
          borderLeft: '4px solid #d97706',
          color: '#78350f',
          padding: '0.75rem 1rem',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{ fontSize: '1rem' }}>🛡️</span>
          <span>Routed for Senior CPA Review — Awaiting manual verification</span>
        </div>
      )}

      {/* High-Contrast Uncertainty Flag */}
      {isLowConfidence && field.dataState !== 'requires_approval' && (
        <div style={{
          backgroundColor: '#fee2e2',
          border: '1px solid #ef4444',
          borderLeft: '4px solid #b91c1c',
          color: '#7f1d1d',
          padding: '0.75rem 1rem',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{ fontSize: '1rem' }}>⚠️</span>
          <span>Low confidence — please verify manually or flag for senior review</span>
        </div>
      )}

      {/* Confidence Score */}
      <div style={{ marginBottom: '0.85rem' }}>
        <span style={{ color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '2px', letterSpacing: '0.04em' }}>
          CONFIDENCE SCORE
        </span>
        <span style={{
          color: getConfidenceColor(field.confidenceScore),
          fontWeight: 800,
          fontSize: '1rem',
        }}>
          {getConfidenceFormatted(field.confidenceScore)}
        </span>
      </div>

      {/* What it did */}
      <div style={{ marginBottom: '0.85rem' }}>
        <span style={{ color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '2px', letterSpacing: '0.04em' }}>
          WHAT THE AI DID
        </span>
        <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.4 }}>
          {whatItDid}
        </div>
      </div>

      {/* Why (Reasoning) */}
      <div style={{ marginBottom: '0.85rem' }}>
        <span style={{ color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '2px', letterSpacing: '0.04em' }}>
          WHY (REASONING)
        </span>
        <div style={{ color: 'var(--text-primary)', fontSize: '0.88rem', fontWeight: 500, lineHeight: 1.45 }}>
          {whyReasoning}
        </div>
      </div>

      {/* Evidence */}
      {field.sourceDocumentId && (
        <div style={{ marginBottom: '1.25rem' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px', letterSpacing: '0.04em' }}>
            EVIDENCE
          </span>
          <button
            onClick={() => onSelectDocument && onSelectDocument(field.sourceDocumentId, field.sourcePage)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--accent)',
              padding: '6px 12px',
              borderRadius: '6px',
              color: 'var(--accent)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 700,
            }}
          >
            <span>📄 View Source Doc ({field.sourcePage || 'Page 1'})</span>
            <span>→</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span style={{ color: 'var(--text-primary)', fontSize: '0.82rem', fontWeight: 600 }}>
          Suggested: <strong style={{ color: 'var(--accent)', fontWeight: 800 }}>{field.dataState === 'requires_approval' ? 'Senior Review' : isLowConfidence ? 'Verify manually or flag' : 'Verify or Edit'}</strong>
        </span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {field.confidenceScore < 80 && field.dataState !== 'requires_approval' && (
            <button
              onClick={() => {
                if (onEscalate) onEscalate();
              }}
              style={{
                backgroundColor: '#d97706',
                border: 'none',
                color: '#ffffff',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 700,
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
              backgroundColor: '#fef3c7',
              border: '1px solid #d97706',
              color: '#78350f',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 700,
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
              backgroundColor: '#eff6ff',
              border: '1px solid #2563eb',
              color: '#1d4ed8',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            ✏️ Edit Inline
          </button>
          <button
            onClick={onVerify}
            style={{
              backgroundColor: '#15803d',
              border: 'none',
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            ✓ Verify Value
          </button>
        </div>
      </div>
    </div>
  );
}
