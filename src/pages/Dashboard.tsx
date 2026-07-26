import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { getReturns, getTasksByReturn, getMessagesByReturn, getUsers, getFieldsByReturn, getClientNameByClientId, updateReturnStatus } from '../data/mockDb';
import { calculatePriorityScore, type ScoredReturn } from '../utils/priorityScore';
import RankedActionList from '../components/RankedActionList';
import InteractionStateToken from '../components/InteractionStateToken';
import { getStatusLabel } from '../data/statusLabels';
import { isClientRole } from '../data/schema';

function CollapsibleTier({ title, count, color, icon, children, defaultOpen = false }: {
  title: string;
  count: number;
  color: string;
  icon?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  if (count === 0) return null;

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          marginBottom: '0.75rem',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '0.4rem',
          userSelect: 'none'
        }}
      >
        <h3 style={{ color, fontSize: '0.95rem', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
          <span>{isOpen ? '▼' : '▶'}</span>
          {icon && <span>{icon}</span>}
          <span>{title} ({count})</span>
        </h3>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {isOpen ? 'Collapse' : 'Expand'}
        </span>
      </div>
      {isOpen && children}
    </div>
  );
}

export default function Dashboard() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();

  // Filters & State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'score' | 'client' | 'status' | 'year'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'spreadsheet' | 'tiers' | 'preparer'>('spreadsheet');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Role Guard
  React.useEffect(() => {
    if (isClientRole(activeRole || '')) {
      navigate('/', { replace: true });
    }
  }, [activeRole, navigate]);

  const canGroup = activeRole === 'reviewer';

  // Calculate & Score Returns
  const scoredReturns = useMemo(() => {
    if (!currentUser) return [];
    
    let returnsToScore = getReturns();
    if (activeRole !== 'reviewer') {
      returnsToScore = getReturns().filter(r => r.assignedPreparerId === currentUser.id);
    }

    return returnsToScore.map(r => {
      const tasks = getTasksByReturn(r.id);
      const messages = getMessagesByReturn(r.id);
      return calculatePriorityScore(r, tasks, messages);
    });
  }, [currentUser, activeRole, refreshCounter]);

  // AI Flags Needing Staff Approval
  const aiFlags = useMemo(() => {
    if (!currentUser) return [];
    const flags: { field: any; returnObj: any; clientName: string }[] = [];
    for (const sr of scoredReturns) {
      if (sr.returnObj.status === 'filed') continue;
      const fields = getFieldsByReturn(sr.returnObj.id);
      for (const f of fields) {
        if (f.dataState === 'requires_approval' || (f.dataState === 'ai_generated' && (f.confidenceScore || 0) < 80)) {
          flags.push({
            field: f,
            returnObj: sr.returnObj,
            clientName: getClientNameByClientId(sr.returnObj.clientId),
          });
        }
      }
    }
    return flags;
  }, [scoredReturns, currentUser]);

  // Filter & Sort for Spreadsheet
  const processedReturns = useMemo(() => {
    return scoredReturns.filter(sr => {
      const clientName = getClientNameByClientId(sr.returnObj.clientId).toLowerCase();
      const query = searchQuery.toLowerCase().trim();

      if (query && !clientName.includes(query) && !sr.returnObj.taxYear.toString().includes(query) && !sr.returnObj.status.includes(query)) {
        return false;
      }

      if (statusFilter !== 'all' && sr.returnObj.status !== statusFilter) {
        return false;
      }

      if (urgencyFilter === 'overdue' && sr.urgencyLabel !== 'Overdue' && sr.returnObj.status !== 'blocked') {
        return false;
      }
      if (urgencyFilter === 'dueSoon' && sr.urgencyLabel !== 'Due Soon') {
        return false;
      }
      if (urgencyFilter === 'awaiting' && sr.returnObj.status !== 'pending_client_action' && sr.returnObj.status !== 'gathering_docs') {
        return false;
      }

      return true;
    }).sort((a, b) => {
      let comp = 0;
      if (sortField === 'client') {
        comp = getClientNameByClientId(a.returnObj.clientId).localeCompare(getClientNameByClientId(b.returnObj.clientId));
      } else if (sortField === 'status') {
        comp = a.returnObj.status.localeCompare(b.returnObj.status);
      } else if (sortField === 'year') {
        comp = a.returnObj.taxYear - b.returnObj.taxYear;
      } else {
        comp = a.score - b.score;
      }
      return sortOrder === 'desc' ? -comp : comp;
    });
  }, [scoredReturns, searchQuery, statusFilter, urgencyFilter, sortField, sortOrder]);

  // Handle Sort Toggle
  const handleSort = (field: 'score' | 'client' | 'status' | 'year') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Checkbox Select All / Toggle
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(processedReturns.map(r => r.returnObj.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Metrics KPI calculations
  const totalActive = scoredReturns.filter(r => r.returnObj.status !== 'filed').length;
  const overdueCount = scoredReturns.filter(r => r.urgencyLabel === 'Overdue' || r.returnObj.status === 'blocked').length;
  const awaitingCount = scoredReturns.filter(r => r.returnObj.status === 'pending_client_action' || r.returnObj.status === 'gathering_docs').length;
  const completedCount = scoredReturns.filter(r => r.returnObj.status === 'filed').length;

  const handleBulkAction = (actionName: string) => {
    setNotification(`Action '${actionName}' executed on ${selectedIds.length || processedReturns.length} return records.`);
    setTimeout(() => setNotification(null), 4000);
  };

  if (!currentUser) return null;

  const activeScoredReturns = processedReturns.filter(r => r.returnObj.status !== 'filed');
  const recentlyCompleted = processedReturns.filter(r => r.returnObj.status === 'filed');

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '3rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Toast Notification */}
      {notification && (
        <div style={{
          backgroundColor: 'rgba(34, 197, 94, 0.15)',
          border: '1px solid rgba(34, 197, 94, 0.4)',
          color: 'var(--success)',
          padding: '8px 16px',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontWeight: 600,
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span>⚡ {notification}</span>
          <button onClick={() => setNotification(null)} style={{ background: 'none', border: 'none', color: 'var(--success)', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Compact Top Header & KPI Summary Strip */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '1.4rem', margin: 0, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Tax Preparation Workspace
          </h1>

          {/* Compact Metric Chips */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span 
              onClick={() => { setUrgencyFilter('all'); setStatusFilter('all'); }}
              style={{
                fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px',
                backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer'
              }}
            >
              Total: {totalActive}
            </span>
            <span 
              onClick={() => setUrgencyFilter('overdue')}
              style={{
                fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', cursor: 'pointer'
              }}
            >
              Overdue: {overdueCount}
            </span>
            <span 
              onClick={() => setUrgencyFilter('awaiting')}
              style={{
                fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px',
                backgroundColor: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa', cursor: 'pointer'
              }}
            >
              Awaiting Client: {awaitingCount}
            </span>
            <span 
              onClick={() => navigate('/flagged')}
              style={{
                fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px',
                backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#d8b4fe', cursor: 'pointer'
              }}
            >
              🤖 AI Flags: {aiFlags.length}
            </span>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--surface-elevated)', padding: '3px', borderRadius: '6px', border: '1px solid var(--border)' }}>
            <button
              onClick={() => setViewMode('spreadsheet')}
              style={{
                backgroundColor: viewMode === 'spreadsheet' ? 'var(--accent)' : 'transparent',
                color: viewMode === 'spreadsheet' ? '#fff' : 'var(--text-secondary)',
                border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem'
              }}
            >
              📊 Data Table View
            </button>
            <button
              onClick={() => setViewMode('tiers')}
              style={{
                backgroundColor: viewMode === 'tiers' ? 'var(--accent)' : 'transparent',
                color: viewMode === 'tiers' ? '#fff' : 'var(--text-secondary)',
                border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem'
              }}
            >
              🗂️ Priority Tiers
            </button>
            {canGroup && (
              <button
                onClick={() => setViewMode('preparer')}
                style={{
                  backgroundColor: viewMode === 'preparer' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'preparer' ? '#fff' : 'var(--text-secondary)',
                  border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem'
                }}
              >
                👥 By Preparer
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Spreadsheet Control Toolbar */}
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '8px 8px 0 0',
        padding: '10px 14px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        borderBottom: 'none'
      }}>
        {/* Left: Quick Search */}
        <div style={{ flex: 1, minWidth: '220px', maxWidth: '360px' }}>
          <input
            type="text"
            placeholder="🔍 Filter by client name, year, status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 10px',
              borderRadius: '4px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text-primary)',
              fontSize: '0.82rem'
            }}
          />
        </div>

        {/* Right: Column Filter Dropdowns & Bulk Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)', color: 'var(--text-primary)', fontSize: '0.8rem'
            }}
          >
            <option value="all">Status: All</option>
            <option value="in_preparation">In Preparation</option>
            <option value="pending_review">Pending Review</option>
            <option value="pending_client_action">Pending Client Action</option>
            <option value="blocked">Blocked</option>
            <option value="filed">Filed / Completed</option>
          </select>

          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            style={{
              padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)', color: 'var(--text-primary)', fontSize: '0.8rem'
            }}
          >
            <option value="all">Urgency: All</option>
            <option value="overdue">Overdue / Action Needed</option>
            <option value="dueSoon">Due Soon</option>
            <option value="awaiting">Awaiting Client</option>
          </select>

          {selectedIds.length > 0 ? (
            <button
              onClick={() => handleBulkAction('Bulk Remind')}
              style={{
                backgroundColor: 'var(--accent)', color: '#fff', border: 'none',
                padding: '6px 12px', borderRadius: '4px', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer'
              }}
            >
              Remind Selected ({selectedIds.length})
            </button>
          ) : awaitingCount > 0 ? (
            <button
              onClick={() => handleBulkAction('Remind All Awaiting')}
              style={{
                backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)',
                color: 'var(--text-primary)', padding: '6px 10px', borderRadius: '4px', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer'
              }}
            >
              📩 Remind Awaiting ({awaitingCount})
            </button>
          ) : null}
        </div>
      </div>

      {/* Spreadsheet Grid Container */}
      {viewMode === 'spreadsheet' ? (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0 0 8px 8px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-elevated)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '8px 12px', width: '36px', textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === processedReturns.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th 
                  onClick={() => handleSort('client')}
                  style={{ padding: '8px 12px', cursor: 'pointer', userSelect: 'none' }}
                >
                  Client Name {sortField === 'client' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th 
                  onClick={() => handleSort('year')}
                  style={{ padding: '8px 12px', cursor: 'pointer', userSelect: 'none', width: '80px' }}
                >
                  Year {sortField === 'year' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th 
                  onClick={() => handleSort('status')}
                  style={{ padding: '8px 12px', cursor: 'pointer', userSelect: 'none' }}
                >
                  Return Status {sortField === 'status' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th style={{ padding: '8px 12px' }}>Urgency</th>
                <th 
                  onClick={() => handleSort('score')}
                  style={{ padding: '8px 12px', cursor: 'pointer', userSelect: 'none', width: '110px' }}
                >
                  Priority Score {sortField === 'score' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th style={{ padding: '8px 12px' }}>Next Action</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', width: '120px' }}>Quick Action</th>
              </tr>
            </thead>
            <tbody>
              {processedReturns.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No tax returns matched your search criteria.
                  </td>
                </tr>
              ) : (
                processedReturns.map(item => {
                  const clientName = getClientNameByClientId(item.returnObj.clientId);
                  const isSelected = selectedIds.includes(item.returnObj.id);
                  const isBlocked = item.returnObj.status === 'blocked';
                  const isAwaiting = item.returnObj.status === 'pending_client_action' || item.returnObj.status === 'gathering_docs';
                  const dest = (isBlocked || isAwaiting)
                    ? `/returns/${item.returnObj.id}/status`
                    : `/returns/${item.returnObj.id}/review`;

                  return (
                    <tr
                      key={item.returnObj.id}
                      style={{
                        borderBottom: '1px solid var(--border)',
                        backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                        transition: 'background-color 0.1s ease',
                        height: '36px'
                      }}
                      onMouseOver={e => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                      }}
                      onMouseOut={e => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={{ padding: '6px 12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(item.returnObj.id)}
                        />
                      </td>

                      {/* Client Name */}
                      <td 
                        onClick={() => navigate(dest)}
                        style={{ padding: '6px 12px', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '24px', height: '24px', borderRadius: '50%',
                            backgroundColor: 'var(--border)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            fontSize: '10px', fontWeight: 700, color: 'var(--text-secondary)'
                          }}>
                            {clientName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </div>
                          <span>{clientName}</span>
                        </div>
                      </td>

                      {/* Tax Year */}
                      <td style={{ padding: '6px 12px', color: 'var(--text-secondary)' }}>
                        {item.returnObj.taxYear}
                      </td>

                      {/* Return Status */}
                      <td style={{ padding: '6px 12px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          backgroundColor: isBlocked ? 'rgba(239,68,68,0.15)' : isAwaiting ? 'rgba(59,130,246,0.15)' : 'var(--surface-elevated)',
                          color: isBlocked ? 'var(--danger)' : isAwaiting ? '#60a5fa' : 'var(--text-secondary)'
                        }}>
                          {getStatusLabel(item.returnObj.status, activeRole)}
                        </span>
                      </td>

                      {/* Urgency */}
                      <td style={{ padding: '6px 12px', color: item.urgencyColor, fontWeight: 600 }}>
                        {item.urgencyLabel}
                      </td>

                      {/* Priority Score Bar */}
                      <td style={{ padding: '6px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{
                            flex: 1, height: '6px', borderRadius: '3px', backgroundColor: 'var(--border)', overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${Math.min(100, Math.max(15, item.score / 10))}%`,
                              height: '100%',
                              backgroundColor: item.score > 500 ? 'var(--danger)' : item.score > 200 ? 'var(--warning)' : 'var(--accent)'
                            }} />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.score}</span>
                        </div>
                      </td>

                      {/* Next Action */}
                      <td style={{ padding: '6px 12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                        {item.primaryActionText}
                      </td>

                      {/* Quick Action Button */}
                      <td style={{ padding: '6px 12px', textAlign: 'right' }}>
                        <button
                          onClick={() => navigate(dest)}
                          style={{
                            backgroundColor: 'var(--surface-elevated)',
                            border: '1px solid var(--border)',
                            color: 'var(--accent)',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            cursor: 'pointer'
                          }}
                          onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                          onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                        >
                          Open →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Spreadsheet Footer Status Bar */}
          <div style={{
            backgroundColor: 'var(--surface-elevated)',
            borderTop: '1px solid var(--border)',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            <div>
              Showing {processedReturns.length} records {selectedIds.length > 0 ? `(${selectedIds.length} selected)` : ''}
            </div>
            <span>
              Firm Scale: Auto-Prioritized Queue • Avg Cycle Time: 3.2 Days
            </span>
          </div>
        </div>
      ) : viewMode === 'preparer' && canGroup ? (
        // Mode 2: By Preparer View
        <div>
          {Object.entries(
            activeScoredReturns.reduce((acc, curr) => {
              const prepId = curr.returnObj.assignedPreparerId;
              if (!acc[prepId]) acc[prepId] = [];
              acc[prepId].push(curr);
              return acc;
            }, {} as Record<string, ScoredReturn[]>)
          ).map(([prepId, items]) => {
            const preparer = getUsers().find(u => u.id === prepId);
            return (
              <CollapsibleTier key={prepId} title={`Assigned to: ${preparer?.name || prepId}`} count={items.length} color="var(--text-primary)">
                <RankedActionList items={items} activeRole={activeRole || 'preparer'} />
              </CollapsibleTier>
            );
          })}
        </div>
      ) : (
        // Mode 3: Urgency Priority Tiers View
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {aiFlags.length > 0 && (
            <CollapsibleTier title="AI Flags Needing Staff Approval" count={aiFlags.length} color="#d8b4fe" icon="🤖">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.75rem' }}>
                {aiFlags.map(({ field, returnObj, clientName }) => (
                  <div
                    key={field.id}
                    onClick={() => navigate(`/returns/${returnObj.id}/review`)}
                    style={{
                      backgroundColor: 'rgba(168,85,247,0.05)',
                      border: '1px solid rgba(168,85,247,0.3)',
                      borderRadius: '6px',
                      padding: '0.75rem 1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{clientName}</span>
                      <span style={{ fontSize: '0.75rem', color: '#d8b4fe', fontWeight: 600 }}>{returnObj.taxYear}</span>
                    </div>
                    <div style={{ color: '#d8b4fe', fontSize: '0.8rem', fontWeight: 600 }}>
                      {field.label}: ${typeof field.value === 'number' ? field.value.toLocaleString() : field.value}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <InteractionStateToken state={field.dataState} confidenceScore={field.confidenceScore} />
                      <span style={{ color: '#d8b4fe', fontSize: '0.75rem', fontWeight: 600 }}>Review →</span>
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleTier>
          )}

          <CollapsibleTier title="Action Required / Overdue" count={activeScoredReturns.filter(r => r.urgencyLabel === 'Overdue' || r.returnObj.status === 'blocked').length} color="var(--danger)">
            <RankedActionList items={activeScoredReturns.filter(r => r.urgencyLabel === 'Overdue' || r.returnObj.status === 'blocked')} activeRole={activeRole || 'preparer'} />
          </CollapsibleTier>

          <CollapsibleTier title="Due Soon" count={activeScoredReturns.filter(r => r.urgencyLabel === 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs').length} color="var(--warning)">
            <RankedActionList items={activeScoredReturns.filter(r => r.urgencyLabel === 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs')} activeRole={activeRole || 'preparer'} />
          </CollapsibleTier>

          <CollapsibleTier title="Awaiting Client Response" count={activeScoredReturns.filter(r => r.returnObj.status === 'pending_client_action' || r.returnObj.status === 'gathering_docs').length} color="#60a5fa">
            <RankedActionList items={activeScoredReturns.filter(r => r.returnObj.status === 'pending_client_action' || r.returnObj.status === 'gathering_docs')} activeRole={activeRole || 'preparer'} />
          </CollapsibleTier>

          <CollapsibleTier title="Upcoming / Later" count={activeScoredReturns.filter(r => r.urgencyLabel !== 'Overdue' && r.urgencyLabel !== 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs').length} color="var(--text-secondary)">
            <RankedActionList items={activeScoredReturns.filter(r => r.urgencyLabel !== 'Overdue' && r.urgencyLabel !== 'Due Soon' && r.returnObj.status !== 'blocked' && r.returnObj.status !== 'pending_client_action' && r.returnObj.status !== 'gathering_docs')} activeRole={activeRole || 'preparer'} />
          </CollapsibleTier>
        </div>
      )}
    </div>
  );
}
