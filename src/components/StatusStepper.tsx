import React from 'react';
import { getStatusLabel } from '../data/statusLabels';

interface Props {
  currentStatus: string;
  activeRole: string;
}

export default function StatusStepper({ currentStatus, activeRole }: Props) {
  // Define the linear flow
  const steps = [
    'not_started',
    'gathering_docs',
    'in_preparation',
    'pending_review',
    'filed'
  ];

  // We determine the active index. If it's blocked or pending_client_action, we map it to the underlying logical step.
  // For a blocked return, it's usually blocked *during* gathering docs or in prep.
  // For simplicity in this mock, if blocked, we'll visually anchor it to 'gathering_docs' or whatever step makes sense.
  // Actually, a better approach for the mock: just find the index, or fallback.
  
  let effectiveStatus = currentStatus;
  if (currentStatus === 'blocked' || currentStatus === 'pending_client_action') {
    // If we don't have a history log to know where it blocked, we'll arbitrarily anchor it at gathering_docs for the visual.
    effectiveStatus = 'gathering_docs';
  }

  const currentIndex = steps.indexOf(effectiveStatus);

  return (
    <div style={{ padding: '2rem 1rem', backgroundColor: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
        {/* Background line */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '10%',
          right: '10%',
          height: '2px',
          backgroundColor: 'var(--border)',
          zIndex: 0
        }} />

        {/* Active line */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '10%',
          width: `${Math.max(0, (currentIndex / (steps.length - 1)) * 80)}%`,
          height: '2px',
          backgroundColor: 'var(--accent)',
          zIndex: 1,
          transition: 'width 0.3s ease'
        }} />

        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;
          const isBlockedState = isActive && (currentStatus === 'blocked' || currentStatus === 'pending_client_action');

          return (
            <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
              <div style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                backgroundColor: isBlockedState ? 'var(--warning)' : (isActive || isCompleted ? 'var(--accent)' : 'var(--surface-elevated)'),
                border: `2px solid ${isBlockedState ? 'var(--warning)' : (isActive || isCompleted ? 'var(--accent)' : 'var(--border)')}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                marginBottom: '0.75rem'
              }}>
                {isBlockedState ? '⚠️' : (isCompleted ? '✓' : index + 1)}
              </div>
              <div style={{
                color: isActive || isCompleted ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: '0.85rem',
                fontWeight: isActive ? 600 : 400,
                textAlign: 'center'
              }}>
                {getStatusLabel(step, activeRole)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
