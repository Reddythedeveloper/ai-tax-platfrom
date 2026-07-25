import React, { useMemo } from 'react';
import { getLinkedObjects } from '../utils/relationshipGraph';
import { useNavigate } from 'react-router-dom';

interface Props {
  objectId: string;
}

export default function RelatedObjectsPanel({ objectId }: Props) {
  const navigate = useNavigate();
  const linkedObjects = useMemo(() => getLinkedObjects(objectId), [objectId]);

  if (linkedObjects.length === 0) {
    return null;
  }

  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: '1.5rem',
      marginTop: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <h3 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1rem', fontWeight: 600 }}>
        Related Items
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {linkedObjects.map(obj => (
          <div
            key={obj.id}
            onClick={() => {
               const separator = obj.path.includes('?') ? '&' : '?';
               navigate(`${obj.path}${separator}from=${objectId}`);
            }}
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              transition: 'background-color 0.15s ease'
            }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
          >
            <span style={{ fontSize: '1.25rem' }}>{obj.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500 }}>
                {obj.name}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                {obj.type}
              </div>
            </div>
            <span style={{ color: 'var(--text-muted)' }}>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
