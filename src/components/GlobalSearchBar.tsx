import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { searchGlobal, type GlobalSearchResult } from '../data/globalSearchIndex';

export default function GlobalSearchBar() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (url: string) => {
    setIsOpen(false);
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

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '320px' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          ref={inputRef}
          type="text"
          placeholder="⚡ Global Search (Ctrl+K)..."
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            borderRadius: '20px',
            padding: '6px 14px 6px 32px',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            outline: 'none',
            transition: 'all 0.2s ease',
            boxShadow: isOpen ? '0 0 0 2px var(--accent)' : 'none',
          }}
        />
        <span style={{ position: 'absolute', left: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          🔍
        </span>
        {query && (
          <span
            onClick={() => { setQuery(''); inputRef.current?.focus(); }}
            style={{ position: 'absolute', right: '12px', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            ✕
          </span>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '6px',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          maxHeight: '400px',
          overflowY: 'auto',
          zIndex: 9999,
        }}>
          {results.length === 0 ? (
            <div style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No global results found for "{query}".
            </div>
          ) : (
            <div style={{ padding: '0.5rem 0' }}>
              <div style={{ padding: '0 0.75rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Search Results ({results.length})
              </div>
              {results.map(res => (
                <div
                  key={`${res.type}-${res.id}`}
                  onClick={() => handleSelect(res.url)}
                  style={{
                    padding: '0.75rem 1rem',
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
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
      )}
    </div>
  );
}
