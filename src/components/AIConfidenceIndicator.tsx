import React from 'react';

interface AIConfidenceIndicatorProps {
  confidence: number; // 0-100
}

function getConfidenceLabel(score: number): string {
  if (score >= 90) return 'High confidence';
  if (score >= 75) return 'Medium confidence';
  return 'Low confidence';
}

function getConfidenceColor(score: number): string {
  if (score >= 90) return 'var(--success)';
  if (score >= 75) return 'var(--warning)';
  return 'var(--danger)';
}

/**
 * AIConfidenceIndicator — displays AI confidence level.
 * Enforces Phase 4 Decision 4.3a: ALWAYS show percentage + plain-language label together.
 */
export default function AIConfidenceIndicator({ confidence }: AIConfidenceIndicatorProps) {
  const label = getConfidenceLabel(confidence);
  const color = getConfidenceColor(confidence);

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      backgroundColor: 'var(--surface-elevated)',
      border: `1px solid ${color}`,
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '0.75rem',
      fontWeight: 600,
      color: color,
    }}>
      <span>🤖 {confidence}% - {label}</span>
    </span>
  );
}

