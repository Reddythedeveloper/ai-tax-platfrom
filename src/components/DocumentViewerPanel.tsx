import React from 'react';
import type { Document } from '../data/schema';

interface Props {
  document: Document | null;
  targetPage?: string;
}

export default function DocumentViewerPanel({ document, targetPage }: Props) {
  if (!document) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--surface)',
        border: '1px dashed var(--border)',
        borderRadius: '8px',
        color: 'var(--text-muted)'
      }}>
        <span style={{ fontSize: '2rem', marginBottom: '1rem' }}>📄</span>
        <p>Select a field on the left to view its source document.</p>
      </div>
    );
  }

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'var(--surface-elevated)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h3 style={{ color: 'var(--text-primary)', margin: '0 0 0.25rem 0', fontSize: '1rem', fontWeight: 600 }}>
            {document.name}
          </h3>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {document.type} · {document.pageCount} page(s)
          </span>
        </div>
        {targetPage && (
          <span style={{
            backgroundColor: 'var(--accent)',
            color: '#fff',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            Auto-scrolled to {targetPage}
          </span>
        )}
      </div>

      {/* Viewer Area (Mocked) */}
      <div style={{
        flex: 1,
        padding: '2rem',
        backgroundColor: '#111827', // Darker background to look like a viewer canvas
        overflowY: 'auto',
        position: 'relative',
        display: 'flex',
        justifyContent: 'center'
      }}>
        {/* Mock Document Page */}
        <div style={{
          width: '100%',
          maxWidth: '600px',
          aspectRatio: '8.5/11',
          backgroundColor: '#ffffff',
          borderRadius: '4px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          position: 'relative',
          padding: '2rem',
        }}>
          {/* Mock Document Content */}
          <div style={{ color: '#000', fontFamily: 'monospace' }}>
            <h1 style={{ fontSize: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '0.5rem', marginBottom: '2rem' }}>
              {document.type} - {document.name}
            </h1>
            <p style={{ marginBottom: '1rem' }}>Employee: [REDACTED]</p>
            <p style={{ marginBottom: '1rem' }}>Employer: [REDACTED]</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem' }}>
              <div style={{ border: '1px solid #000', padding: '0.5rem', height: '60px' }}>1. Wages</div>
              <div style={{ border: '1px solid #000', padding: '0.5rem', height: '60px' }}>2. Federal Tax</div>
              <div style={{ border: '1px solid #000', padding: '0.5rem', height: '60px' }}>3. Soc Sec Wages</div>
              <div style={{ border: '1px solid #000', padding: '0.5rem', height: '60px' }}>4. Soc Sec Tax</div>
            </div>
          </div>

          {/* Highlight Bounding Box (Only if a field is active) */}
          {targetPage && (
            <div style={{
              position: 'absolute',
              top: '30%',
              left: '10%',
              width: '40%',
              height: '10%',
              border: '2px solid rgba(99,102,241, 0.8)',
              backgroundColor: 'rgba(99,102,241, 0.15)',
              borderRadius: '4px',
              animation: 'pulse 2s infinite'
            }} />
          )}
        </div>
      </div>
    </div>
  );
}
