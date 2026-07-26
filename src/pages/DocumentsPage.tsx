import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { isClientRole } from '../data/schema';
import { getReturnsByPreparer, getReturnsByClient, getClients, getDocumentsByClient, getClientNameByClientId, getReturns } from '../data/mockDb';
import ContextualBackLink from '../components/ContextualBackLink';
import InteractionStateToken from '../components/InteractionStateToken';
import { UploadDocumentModal } from '../components/UploadDocumentModal';
import type { DataState } from '../data/schema';

// Helper to determine document interaction state
function getDocDataState(docType: string): DataState {
  if (docType === 'Placeholder' || docType.includes('Missing')) return 'requires_approval';
  if (docType === 'W-2' || docType === '1099-INT' || docType === '1099-DIV') return 'ai_generated';
  return 'verified';
}

export default function DocumentsPage() {
  const { currentUser, activeRole } = useSession();
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightDocId = searchParams.get('doc') || searchParams.get('highlight') || paramId;

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const allDocsWithClient = useMemo(() => {
    if (!currentUser) return [];

    let returns: ReturnType<typeof getReturnsByPreparer> = [];

    if (isClientRole(activeRole || '')) {
      const clients = getClients();
      const client = clients.find(c => c.userId === currentUser.id);
      if (client) returns = getReturnsByClient(client.id);
    } else if (activeRole === 'reviewer') {
      returns = getReturns();
    } else {
      returns = getReturnsByPreparer(currentUser.id);
    }

    const docList: { 
      id: string; 
      name: string; 
      type: string; 
      uploadedAt: string; 
      returnYear: number; 
      returnId: string;
      clientId: string; 
      clientName: string;
      dataState: DataState;
    }[] = [];

    for (const ret of returns) {
      const cName = getClientNameByClientId(ret.clientId);
      const docs = getDocumentsByClient(ret.clientId);

      for (const doc of docs) {
        if (!docList.some(d => d.id === doc.id)) {
          docList.push({
            id: doc.id,
            name: doc.name,
            type: doc.type,
            uploadedAt: doc.uploadedAt,
            returnYear: ret.taxYear,
            returnId: ret.id,
            clientId: ret.clientId,
            clientName: cName,
            dataState: getDocDataState(doc.type)
          });
        }
      }
    }

    return docList;
  }, [currentUser, activeRole]);

  // Filtered Documents
  const filteredDocs = useMemo(() => {
    return allDocsWithClient.filter(doc => {
      const query = searchQuery.toLowerCase().trim();
      if (query && !doc.name.toLowerCase().includes(query) && !doc.clientName.toLowerCase().includes(query) && !doc.type.toLowerCase().includes(query)) {
        return false;
      }
      if (typeFilter !== 'all' && doc.type !== typeFilter) {
        return false;
      }
      if (stateFilter !== 'all' && doc.dataState !== stateFilter) {
        return false;
      }
      return true;
    });
  }, [allDocsWithClient, searchQuery, typeFilter, stateFilter]);

  useEffect(() => {
    if (highlightDocId && allDocsWithClient.length > 0) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`doc-row-${highlightDocId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.style.backgroundColor = 'var(--accent-subtle)';
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [highlightDocId, allDocsWithClient]);

  if (!currentUser) return null;

  const totalDocs = allDocsWithClient.length;
  const verifiedDocsCount = allDocsWithClient.filter(d => d.dataState === 'verified').length;
  const aiGeneratedCount = allDocsWithClient.filter(d => d.dataState === 'ai_generated').length;
  const requiresApprovalCount = allDocsWithClient.filter(d => d.dataState === 'requires_approval').length;

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', paddingBottom: '3rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Contextual Back Navigation */}
      <div style={{ marginBottom: '0.75rem' }}>
        <ContextualBackLink />
      </div>

      {/* Header & Quick Action */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '1.8rem', margin: '0 0 0.4rem 0', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Document Repository
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
            Centralized document hub connecting source PDFs to extracted tax fields.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="focus-ring transition-all"
          style={{
            backgroundColor: 'var(--accent)',
            color: '#ffffff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '6px',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: 'var(--shadow-sm)'
          }}
          onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--accent-hover)'}
          onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--accent)'}
        >
          <span>+ Upload Document</span>
        </button>
      </header>

      {/* KPI Summary Cards Strip */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Repository Files</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>{totalDocs}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase' }}>AI Extracted Source Docs</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent)', marginTop: '2px' }}>{aiGeneratedCount}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 600, textTransform: 'uppercase' }}>Verified Documents</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--success)', marginTop: '2px' }}>{verifiedDocsCount}</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--warning)', fontWeight: 600, textTransform: 'uppercase' }}>Action Required</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--warning)', marginTop: '2px' }}>{requiresApprovalCount}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '8px 8px 0 0',
        padding: '12px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        borderBottom: 'none'
      }}>
        {/* Search Bar */}
        <div style={{ flex: 1, minWidth: '240px', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="🔍 Search documents, type, or client name..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem'
            }}
          />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            style={{
              padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)', color: 'var(--text-primary)', fontSize: '0.82rem'
            }}
          >
            <option value="all">Document Type: All</option>
            <option value="W-2">W-2 Form</option>
            <option value="1099-INT">1099-INT Form</option>
            <option value="1099-DIV">1099-DIV Form</option>
            <option value="1099-B">1099-B Broker Statement</option>
            <option value="Form 8949">Form 8949 Capital Gains</option>
          </select>

          <select
            value={stateFilter}
            onChange={e => setStateFilter(e.target.value)}
            style={{
              padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)', color: 'var(--text-primary)', fontSize: '0.82rem'
            }}
          >
            <option value="all">AI State: All</option>
            <option value="ai_generated">AI Generated</option>
            <option value="verified">Verified</option>
            <option value="requires_approval">Requires Approval</option>
          </select>
        </div>
      </div>

      {/* Clean High-Density Table */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--surface-elevated)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <th style={{ padding: '10px 16px' }}>Document Name & Type</th>
              <th style={{ padding: '10px 16px' }}>Client</th>
              <th style={{ padding: '10px 16px' }}>AI State</th>
              <th style={{ padding: '10px 16px' }}>Uploaded</th>
              <th style={{ padding: '10px 16px' }}>Linked Return</th>
              <th style={{ padding: '10px 16px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No documents found matching criteria.
                </td>
              </tr>
            ) : (
              filteredDocs.map(doc => (
                <tr
                  key={doc.id}
                  id={`doc-row-${doc.id}`}
                  style={{ borderBottom: '1px solid var(--border)', transition: 'background-color 0.1s ease', height: '44px' }}
                  onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'}
                  onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={{ padding: '10px 16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.1rem' }}>📄</span>
                      <div>
                        <div>{doc.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>{doc.type}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ padding: '10px 16px', color: 'var(--text-secondary)' }}>
                    <span style={{ backgroundColor: 'var(--surface-elevated)', padding: '3px 8px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 500 }}>
                      {doc.clientName}
                    </span>
                  </td>

                  <td style={{ padding: '10px 16px' }}>
                    <InteractionStateToken state={doc.dataState} />
                  </td>

                  <td style={{ padding: '10px 16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(doc.uploadedAt).toLocaleDateString()}
                  </td>

                  <td style={{ padding: '10px 16px' }}>
                    <span 
                      onClick={() => navigate(`/returns/${doc.returnId}/review`)}
                      style={{ color: 'var(--accent)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                    >
                      {doc.returnYear} Tax Return →
                    </span>
                  </td>

                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                    <button
                      onClick={() => navigate(`/returns/${doc.returnId}/review?doc=${doc.id}`)}
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        border: '1px solid var(--border)',
                        color: 'var(--accent)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontWeight: 600,
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                      onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                      onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      View / Trace →
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Upload Document Modal */}
      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onDocumentUploaded={() => {
          setIsUploadModalOpen(false);
        }}
      />
    </div>
  );
}
