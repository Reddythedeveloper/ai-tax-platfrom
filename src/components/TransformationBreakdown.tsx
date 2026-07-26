import React from 'react';

interface Props {
  transformation: string;
}

export default function TransformationBreakdown({ transformation }: Props) {
  const isCalculation = transformation.toLowerCase().includes('sum');
  
  return (
    <div style={{
      marginTop: '0.75rem',
      backgroundColor: 'var(--surface-elevated)',
      border: '1px solid var(--border)',
      borderLeft: '4px solid var(--accent)',
      padding: '0.85rem 1rem',
      borderRadius: '8px',
      fontSize: '0.85rem',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{ color: 'var(--text-primary)', marginBottom: '0.35rem', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        🧮 Mathematical Calculation Breakdown
      </div>
      <div style={{ color: 'var(--text-primary)', fontFamily: 'Consolas, monospace', fontSize: '0.9rem', fontWeight: 600 }}>
        {isCalculation ? (
          <>
            <span style={{ color: 'var(--text-primary)' }}>$45,200 (W-2 Box 1, Acme Corp)</span> <span style={{ color: 'var(--accent)', fontWeight: 800 }}>+</span> <span style={{ color: 'var(--text-primary)' }}>$12,800 (W-2 Box 1, Beta LLC)</span> <span style={{ color: 'var(--accent)', fontWeight: 800 }}>=</span> <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>$58,000</strong>
          </>
        ) : (
          <span style={{ color: 'var(--text-primary)' }}>Extracted directly from source document line citation</span>
        )}
      </div>
      <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 500 }}>
        Rules Engine Logic: {transformation}
      </div>
    </div>
  );
}
