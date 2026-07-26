import React, { useState } from 'react';
import { useSession } from '../contexts/SessionContext';
import { onboardClient } from '../data/mockDb';
import { useNavigate } from 'react-router-dom';

interface OnboardClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientAdded?: () => void;
}

export default function OnboardClientModal({ isOpen, onClose, onClientAdded }: OnboardClientModalProps) {
  const { currentUser } = useSession();
  const navigate = useNavigate();

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [entityType, setEntityType] = useState<'individual' | 'business'>('individual');
  const [taxYear, setTaxYear] = useState<number>(2026);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim()) return;

    const preparerId = currentUser?.id || 'user-1'; // Default Sarah Chen
    const { client, returnObj } = onboardClient({
      name: clientName.trim(),
      email: clientEmail.trim(),
      entityType,
      taxYear,
      assignedPreparerId: preparerId
    });

    setSuccessToast(`✓ Successfully onboarded "${clientName}"! Return ${returnObj.id.toUpperCase()} created.`);

    setTimeout(() => {
      setSuccessToast(null);
      if (onClientAdded) onClientAdded();
      onClose();
      // Optionally navigate to the new return review page
      navigate(`/returns/${returnObj.id}/review`);
    }, 1200);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(3px)',
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}
    onClick={onClose}
    >
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '520px',
        boxShadow: 'var(--shadow-lg)',
        overflow: 'hidden'
      }}
      onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          backgroundColor: 'var(--surface-elevated)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>👤✨</span>
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: 800 }}>
              Onboard New Tax Client
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '1.2rem',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        {/* Success Toast */}
        {successToast && (
          <div style={{
            backgroundColor: '#dcfce7',
            color: '#15803d',
            borderBottom: '1px solid #86efac',
            padding: '10px 16px',
            fontSize: '0.85rem',
            fontWeight: 700,
            textAlign: 'center'
          }}>
            {successToast}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          
          {/* Client Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Client Full Name <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Alexander Vance"
              value={clientName}
              onChange={e => setClientName(e.target.value)}
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
            />
          </div>

          {/* Email Address */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Client Email Address <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              type="email"
              placeholder="e.g. alex.vance@example.com"
              value={clientEmail}
              onChange={e => setClientEmail(e.target.value)}
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
            />
          </div>

          {/* Entity Type & Tax Year Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Tax Entity Type
              </label>
              <select
                value={entityType}
                onChange={e => setEntityType(e.target.value as any)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  fontWeight: 600
                }}
              >
                <option value="individual">Individual (Form 1040)</option>
                <option value="business">Business (Form 1040 + S-Corp/Sch C)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Filing Tax Year
              </label>
              <select
                value={taxYear}
                onChange={e => setTaxYear(Number(e.target.value))}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  fontWeight: 600
                }}
              >
                <option value={2026}>Tax Year 2026</option>
                <option value={2025}>Tax Year 2025</option>
              </select>
            </div>
          </div>

          {/* Assigned Preparer Banner */}
          <div style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.82rem'
          }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Assigned Preparer:</span>
            <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
              👤 {currentUser?.name || 'Sarah Chen'} (Assigned to You)
            </span>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                padding: '9px 16px',
                borderRadius: '6px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                border: 'none',
                padding: '9px 20px',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              + Create Client & Start Return →
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
