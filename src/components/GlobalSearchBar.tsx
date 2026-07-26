import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { searchGlobal, type GlobalSearchResult } from '../data/globalSearchIndex';

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function GlobalSearchBar({ isOpen: externalIsOpen = false, onClose }: Props) {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(externalIsOpen);
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsOpen(externalIsOpen);
    if (externalIsOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [externalIsOpen]);

  useEffect(() => {
    if (!currentUser || !activeRole) return;
    const res = searchGlobal(query, currentUser, activeRole);
    setResults(res);
  }, [query, currentUser, activeRole]);

  // Keyboard shortcuts: Cmd/Ctrl + K or Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        if (onClose) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelect = (url: string) => {
    setIsOpen(false);
    if (onClose) onClose();
    setQuery('');
    navigate(url);
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'return': return 'var(--accent)';
      case 'client': return 'var(--success)';
      case 'document': return 'var(--warning)';
      case 'task': return 'var(--danger)';
      case 'message': return 'var(--text-secondary)';
      default: return 'var(--text-muted)';
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0, right: 0, bottom: 0, left: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(3px)',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingTop: '80px'
      }}
      onClick={() => {
        setIsOpen(false);
        if (onClose) onClose();
      }}
    >
      <div
        ref={containerRef}
        onClick={e => e.stopPropagation()}
        style={{
          width: '560px',
          maxWidth: '92vw',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden'
        }}
      >
        {/* Search Header */}
        <div style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          backgroundColor: 'var(--surface-elevated)'
        }}>
          <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search returns, clients, documents, tasks, or chats..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '1rem',
              outline: 'none',
              fontWeight: 500
            }}
          />
          <kbd style={{
            fontSize: '0.72rem',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            padding: '2px 6px',
            borderRadius: '4px',
            color: 'var(--text-muted)'
          }}>ESC</kbd>
        </div>

        {/* Results Body */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '8px 0' }}>
          {query.trim().length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Type a client name, document title, return ID, or tax line item...
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No global results found for "{query}".
            </div>
          ) : (
            <div>
              <div style={{ padding: '4px 16px 8px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Search Results ({results.length})
              </div>
              {results.map(res => (
                <div
                  key={`${res.type}-${res.id}`}
                  onClick={() => handleSelect(res.url)}
                  style={{
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--border)',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--surface-elevated)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {res.title}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {res.subtitle}
                    </div>
                  </div>
                  <span style={{
                    backgroundColor: getBadgeColor(res.type),
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    flexShrink: 0,
                  }}>
                    {res.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
