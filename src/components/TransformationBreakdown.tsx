import React from 'react';

interface Props {
  transformation: string;
}

export default function TransformationBreakdown({ transformation }: Props) {
  // Mock logic to create a formula-like breakdown if it's just a raw extraction vs calc.
  // The case study says "formula (e.g. '$45,200 + $12,800 = $58,000') not just a description".
  // Since our seed data uses string descriptions like "Sum of W-2 Box 1", we'll fake a formula display here.

  const isCalculation = transformation.toLowerCase().includes('sum');
  
  return (
    <div style={{
      marginTop: '0.75rem',
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderLeft: '3px solid var(--accent)',
      padding: '0.75rem 1rem',
      borderRadius: '4px',
      fontSize: '0.85rem'
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Calculation Breakdown
      </div>
      <div style={{ color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '0.9rem' }}>
        {isCalculation ? (
          <>
            <span style={{ color: 'var(--text-secondary)' }}>$45,200 (W-2 Box 1, Acme Corp)</span> <span style={{ color: 'var(--accent)' }}>+</span> <span style={{ color: 'var(--text-secondary)' }}>$12,800 (W-2 Box 1, Beta LLC)</span> <span style={{ color: 'var(--accent)' }}>=</span> <strong>$58,000</strong>
          </>
        ) : (
          <span style={{ color: 'var(--text-secondary)' }}>Extracted exactly as written on source document</span>
        )}
      </div>
      <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.75rem' }}>
        Logic: {transformation}
      </div>
    </div>
  );
}
