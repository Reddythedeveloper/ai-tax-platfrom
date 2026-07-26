import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { isClientRole } from '../data/schema';
import type { ClientRole } from '../data/schema';

interface ClientPersonaConfig {
  roleName: string;
  badgeIcon: string;
  heroTitle: string;
  heroSubtitle: string;
  estimatedTime: string;
  docs: { title: string; desc: string; icon: string }[];
}

const PERSONA_CONFIGS: Record<ClientRole, ClientPersonaConfig> = {
  salaried_employee: {
    roleName: 'Salaried Employee',
    badgeIcon: '👔',
    heroTitle: "Let's start your Salaried Tax Return.",
    heroSubtitle: "Answer a few simple questions about your employment, W-2 wages, and bank interest deductions.",
    estimatedTime: 'About 4 minutes',
    docs: [
      { title: 'W-2 / Form 16', desc: 'Annual wage & tax withholding statement from employer', icon: '📄' },
      { title: 'Bank Interest Certificates', desc: '1099-INT or interest certificate from bank accounts', icon: '🏦' },
      { title: 'Investment & Retirement Proofs', desc: '1099-DIV, 401(k), or retirement contribution statements', icon: '📊' }
    ]
  },
  business_owner: {
    roleName: 'Business Owner',
    badgeIcon: '💼',
    heroTitle: "Let's start your Business Tax Return.",
    heroSubtitle: "Answer a few simple questions about your company revenue, P&L expenses, and GST filings.",
    estimatedTime: 'About 6 minutes',
    docs: [
      { title: 'Profit & Loss Statement (P&L)', desc: 'Annual P&L financial statement or 1099-NEC revenue logs', icon: '📉' },
      { title: 'Balance Sheet', desc: 'Year-end assets, liabilities, and equity balance report', icon: '⚖️' },
      { title: 'GST & Quarterly Filings', desc: 'Quarterly GST filings, state tax returns, or expense receipts', icon: '🧾' }
    ]
  },
  trader: {
    roleName: 'Trader & Investor',
    badgeIcon: '📈',
    heroTitle: "Let's start your Trader & Investor Return.",
    heroSubtitle: "Answer a few simple questions about your broker capital gains, crypto transactions, and 1099-B P&L.",
    estimatedTime: 'About 5 minutes',
    docs: [
      { title: 'Broker 1099-B P&L', desc: 'Realized gain/loss report from stock & options accounts', icon: '📈' },
      { title: 'Form 8949 Capital Gains', desc: 'Detailed schedule of short-term and long-term capital sales', icon: '🏛️' },
      { title: 'Exchange & Crypto Logs', desc: 'Year-end 1099-B statements or crypto exchange transaction logs', icon: '🪙' }
    ]
  }
};

export default function ReturningClientHome() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();

  const clientRoleKey: ClientRole = isClientRole(activeRole || '') ? (activeRole as ClientRole) : 'salaried_employee';
  const persona = PERSONA_CONFIGS[clientRoleKey] || PERSONA_CONFIGS.salaried_employee;

  return (
    <div style={{
      maxWidth: '740px',
      margin: '2rem auto 4rem auto',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center'
    }}>
      
      {/* Dynamic Client Persona Badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        backgroundColor: 'var(--surface-elevated)',
        border: '1px solid var(--border)',
        padding: '5px 14px',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: 700,
        color: 'var(--accent)',
        marginBottom: '1rem'
      }}>
        <span>{persona.badgeIcon}</span>
        <span>{persona.roleName} Persona</span>
      </div>

      {/* Persona-Specific Hero Title */}
      <h1 style={{
        fontSize: '2.2rem',
        fontWeight: 800,
        color: 'var(--text-primary)',
        margin: '0 0 0.75rem 0',
        letterSpacing: '-0.5px'
      }}>
        {persona.heroTitle}
      </h1>

      {/* Subtitle */}
      <p style={{
        fontSize: '1.05rem',
        color: 'var(--text-secondary)',
        margin: '0 0 1.75rem 0',
        maxWidth: '540px',
        lineHeight: 1.5
      }}>
        {persona.heroSubtitle}
      </p>

      {/* Metadata Badges (Expected time & Progress saved) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.5rem',
        marginBottom: '2rem',
        color: 'var(--text-muted)',
        fontSize: '0.9rem',
        fontWeight: 500
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 16 14"/>
          </svg>
          <span>{persona.estimatedTime}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Progress is saved automatically</span>
        </div>
      </div>

      {/* Start My Return Button */}
      <button
        onClick={() => navigate('/onboarding/questionnaire')}
        className="focus-ring transition-all"
        style={{
          backgroundColor: '#0284c7',
          color: '#ffffff',
          border: 'none',
          padding: '14px 36px',
          borderRadius: '8px',
          fontSize: '1.05rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)',
          marginBottom: '3rem'
        }}
        onMouseOver={e => e.currentTarget.style.backgroundColor = '#0369a1'}
        onMouseOut={e => e.currentTarget.style.backgroundColor = '#0284c7'}
      >
        Start my return →
      </button>

      {/* Preview List of Documents Needed in Phase 2 */}
      <div style={{
        width: '100%',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '1.5rem',
        textAlign: 'left',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>📋 EXPECTED DOCUMENTS FOR {persona.roleName.toUpperCase()}</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>3 Items Expected</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {persona.docs.map((doc, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'var(--surface-elevated)',
              borderRadius: '8px',
              border: '1px solid var(--border)'
            }}>
              <span style={{ fontSize: '1.2rem', marginTop: '2px' }}>{doc.icon}</span>
              <div>
                <div style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {doc.title}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {doc.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
