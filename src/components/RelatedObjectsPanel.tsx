import React, { useMemo, useState, useRef, useEffect } from 'react';
import { getLinkedObjects } from '../utils/relationshipGraph';
import { useNavigate } from 'react-router-dom';

interface Props {
  objectId: string;
  asOverlay?: boolean;
  inlineChips?: boolean;
}

export default function RelatedObjectsPanel({ objectId, asOverlay = true, inlineChips = false }: Props) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const linkedObjects = useMemo(() => getLinkedObjects(objectId), [objectId]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (linkedObjects.length === 0) {
    return null;
  }

  const getTypeBadgeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'document': return { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd' };
      case 'return': return { bg: '#f3e8ff', color: '#6b21a8', border: '#d8b4fe' };
      case 'task': return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'chat': return { bg: '#dcfce7', color: '#15803d', border: '#86efac' };
      default: return { bg: 'var(--surface-elevated)', color: 'var(--text-primary)', border: 'var(--border)' };
    }
  };

  const handleNavigate = (path: string) => {
    const separator = path.includes('?') ? '&' : '?';
    setIsOpen(false);
    navigate(`${path}${separator}from=${objectId}`);
  };

  // 1. HORIZONTAL INLINE CHIPS MODE
  if (inlineChips) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Linked Context:
        </span>
        {linkedObjects.map(obj => {
          const badgeStyle = getTypeBadgeColor(obj.type);
          return (
            <button
              key={obj.id}
              onClick={() => handleNavigate(obj.path)}
              className="focus-ring transition-all"
              title={`Navigate to ${obj.name}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: badgeStyle.bg,
                color: badgeStyle.color,
                border: `1px solid ${badgeStyle.border}`,
                padding: '3px 10px',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
              onMouseOver={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <span>{obj.icon}</span>
              <span>{obj.name}</span>
              <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>→</span>
            </button>
          );
        })}
      </div>
    );
  }

  // 2. DROPDOWN POPOVER OVERLAY MODE (Perfectly Aligned Popover with Upward Direction & Proper Title Spacing)
  if (asOverlay) {
    return (
      <div ref={containerRef} style={{ position: 'relative', display: 'inline-block', zIndex: isOpen ? 9999 : 1 }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="focus-ring transition-all"
          title="View linked context & artifacts"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: isOpen ? 'var(--accent-subtle)' : 'var(--surface)',
            border: `1px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`,
            padding: '5px 12px',
            borderRadius: '20px',
            color: isOpen ? 'var(--accent)' : 'var(--text-primary)',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          onMouseOver={e => { if (!isOpen) e.currentTarget.style.borderColor = 'var(--accent)'; }}
          onMouseOut={e => { if (!isOpen) e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          <span>🔗</span>
          <span>Linked Context ({linkedObjects.length})</span>
          <span style={{ fontSize: '0.7rem' }}>{isOpen ? '▲' : '▼'}</span>
        </button>

        {/* Anchored Popover Menu (Upward Floating to prevent bottom clipping over card boundaries) */}
        {isOpen && (
          <div style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: 0,
            width: '320px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.2)',
            padding: '14px',
            zIndex: 99999,
            textAlign: 'left'
          }}>
            {/* Popover Title Bar with Proper Flex Gap & Spacing */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
              paddingBottom: '8px',
              borderBottom: '1px solid var(--border)'
            }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🔗</span> Linked Artifacts & Context
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginLeft: '8px', flexShrink: 0 }}>
                {linkedObjects.length} {linkedObjects.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {linkedObjects.map(obj => {
                const badgeStyle = getTypeBadgeColor(obj.type);
                return (
                  <div
                    key={obj.id}
                    onClick={() => handleNavigate(obj.path)}
                    className="transition-all"
                    style={{
                      padding: '8px 12px',
                      backgroundColor: 'var(--surface-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface)';
                      e.currentTarget.style.borderColor = 'var(--accent)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                      <span style={{ fontSize: '1rem', flexShrink: 0 }}>{obj.icon}</span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ color: 'var(--text-primary)', fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {obj.name}
                        </div>
                        <span style={{
                          display: 'inline-block',
                          backgroundColor: badgeStyle.bg,
                          color: badgeStyle.color,
                          border: `1px solid ${badgeStyle.border}`,
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '8px',
                          textTransform: 'uppercase',
                          marginTop: '2px'
                        }}>
                          {obj.type}
                        </span>
                      </div>
                    </div>
                    <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                      Open →
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. INLINE CONTAINER CARD MODE
  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: '12px 16px',
      marginTop: '12px'
    }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span>🔗</span> Linked Context & Artifacts ({linkedObjects.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {linkedObjects.map(obj => {
          const badgeStyle = getTypeBadgeColor(obj.type);
          return (
            <div
              key={obj.id}
              onClick={() => handleNavigate(obj.path)}
              style={{
                padding: '8px 12px',
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px'
              }}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{obj.icon}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{obj.name}</span>
                <span style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color, border: `1px solid ${badgeStyle.border}`, fontSize: '0.65rem', padding: '1px 6px', borderRadius: '8px', fontWeight: 700 }}>
                  {obj.type}
                </span>
              </div>
              <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 700 }}>Open →</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
