import { useState } from 'react';
import ContextualBackLink from '../components/ContextualBackLink';
import PersistentContextHeader from '../components/PersistentContextHeader';

import ModernAIIcon from '../components/ModernAIIcon';

export default function SupportPage() {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittedToast, setSubmittedToast] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;

    setSubmittedToast(`Support Ticket #${Math.floor(100 + Math.random() * 900)} created successfully! Assigned CPA notified.`);
    setTicketSubject('');
    setTicketMessage('');

    setTimeout(() => setSubmittedToast(null), 5000);
  };

  const faqs = [
    {
      q: 'How does AI document auto-extraction work?',
      a: 'Our deep document intelligence engine scans W-2s, 1099s, and P&L statements, cross-referencing extracted figures against IRS Publication rules with real-time confidence scores.'
    },
    {
      q: 'How do I verify source document traceability?',
      a: 'Inside the Return Review workspace, click any Form 1040 line item to immediately highlight the source PDF, exact page, and bounding box citation in the split viewer.'
    },
    {
      q: 'How do I request clarification from my assigned CPA?',
      a: 'Use the Chats tab to send client-visible messages directly attached to specific document pages or flagged return items.'
    },
    {
      q: 'Can I switch between Client and Staff roles to test features?',
      a: 'Yes! Click your profile button in the top right header to open the Account Switcher Modal and test all 5 role profiles instantly.'
    }
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '4rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Contextual Back Navigation & Header */}
      <div style={{ marginBottom: '0.75rem' }}>
        <ContextualBackLink />
      </div>

      <PersistentContextHeader title="Help & Support Center" status="Active Support" />

      {/* Header */}
      <header style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ color: 'var(--text-primary)', fontSize: '1.8rem', margin: '0 0 0.4rem 0', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Tax<span style={{ color: 'var(--accent)' }}>AI</span> Platform Support Center
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
          Get assistance with tax returns, document extractions, IRS compliance guidelines, or contact your CPA.
        </p>
      </header>

      {/* Toast Notification */}
      {submittedToast && (
        <div style={{
          backgroundColor: 'var(--success-bg)',
          border: '1px solid var(--success)',
          color: 'var(--success)',
          padding: '12px 18px',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          fontWeight: 700,
          fontSize: '0.88rem'
        }}>
          ✅ {submittedToast}
        </div>
      )}

      {/* 3 Quick Help Action Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>📞</div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-primary)' }}>
            Schedule CPA Call
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Book a 1-on-1 video session with your assigned preparer.
          </p>
          <button
            onClick={() => setSubmittedToast("CPA consultation request sent! Check your email for calendar invite.")}
            style={{ backgroundColor: 'var(--accent)', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
          >
            Request Call →
          </button>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>📚</div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-primary)' }}>
            IRS Tax Law Library
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Access Publication 535 expense rules and Form 1040 guides.
          </p>
          <a
            href="https://www.irs.gov/publications/p535"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', backgroundColor: 'var(--surface-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', padding: '8px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none' }}
          >
            Browse IRS Docs ↗
          </a>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ marginBottom: '8px' }}>
            <ModernAIIcon size={28} color="var(--accent)" />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-primary)' }}>
            AI Assistant Copilot
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>
            Ask natural language questions about return calculations.
          </p>
          <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
            Click Floating Copilot Button (Bottom Right)
          </span>
        </div>

      </div>

      {/* Main Grid: Submit Ticket + FAQ Accordion */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Submit Ticket Form */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
            Submit a Support Ticket
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem 0' }}>
            Have a specific issue with your return? Submit a ticket directly to your support team.
          </p>

          <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Ticket Subject
              </label>
              <input
                type="text"
                placeholder="e.g. Question about Schedule C expense deduction..."
                value={ticketSubject}
                onChange={e => setTicketSubject(e.target.value)}
                required
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Message & Details
              </label>
              <textarea
                rows={4}
                placeholder="Describe your question or issue in detail..."
                value={ticketMessage}
                onChange={e => setTicketMessage(e.target.value)}
                required
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              Submit Ticket →
            </button>
          </form>
        </div>

        {/* FAQ Accordion */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {faqs.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    overflow: 'hidden'
                  }}
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{faq.q}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{isExpanded ? '▲' : '▼'}</span>
                  </button>

                  {isExpanded && (
                    <div style={{ padding: '0 14px 12px 14px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
