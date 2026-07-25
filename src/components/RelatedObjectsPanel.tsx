import React, { useMemo, useState } from 'react';
import { getLinkedObjects } from '../utils/relationshipGraph';
import { useNavigate } from 'react-router-dom';

interface Props {
  objectId: string;
  asOverlay?: boolean;
}

export default function RelatedObjectsPanel({ objectId, asOverlay = true }: Props) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const linkedObjects = useMemo(() => getLinkedObjects(objectId), [objectId]);

  if (linkedObjects.length === 0) {
    return null;
  }

  const listContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {linkedObjects.map(obj => (
        <div
          key={obj.id}
          onClick={() => {
             const separator = obj.path.includes('?') ? '&' : '?';
             setIsOpen(false);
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
  );

  if (asOverlay) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            padding: '6px 12px',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'border-color 0.15s ease'
          }}
          onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <span>🔗</span>
          <span>Related Items ({linkedObjects.length})</span>
        </button>

        {isOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '420px',
            height: '100vh',
            backgroundColor: 'var(--surface)',
            borderLeft: '1px solid var(--border)',
            boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <h3 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🔗</span> Related Items ({linkedObjects.length})
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}
              >
                ✕
              </button>
            </div>
            {listContent}
          </div>
        )}
      </>
    );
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
      {listContent}
    </div>
  );
}
