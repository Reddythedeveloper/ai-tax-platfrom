import React, { useState } from 'react';
import { useSession } from '../contexts/SessionContext';
import { getFields, updateField } from '../data/mockDb';
import ModernAIIcon from './ModernAIIcon';

interface Props {
  returnId?: string;
  onFieldsUpdated?: () => void;
}

export default function AIAssistantDrawer({ returnId, onFieldsUpdated }: Props) {
  const { activeRole } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chatLog, setChatLog] = useState<{ sender: 'ai' | 'user'; text: string; time: string }[]>([
    {
      sender: 'ai',
      text: 'Hello! I am your AI Tax Assistant. I have analyzed all source documents, calculation rules, and field extractions. How can I assist your review today?',
      time: 'Just now'
    }
  ]);
  const [autoVerifiedMsg, setAutoVerifiedMsg] = useState<string | null>(null);

  // 1-Click Deep AI Auto-Verification
  const handleAutoVerifyHighConfidence = () => {
    const fields = getFields();
    const targetFields = returnId ? fields.filter(f => f.returnId === returnId) : fields;
    
    let verifiedCount = 0;
    for (const f of targetFields) {
      if (f.confidenceScore >= 85 && f.dataState !== 'verified') {
        updateField(f.id, { dataState: 'verified' });
        verifiedCount++;
      }
    }

    setAutoVerifiedMsg(`AI Auto-Verified ${verifiedCount} high-confidence fields (85%+ score).`);
    if (onFieldsUpdated) onFieldsUpdated();
    setTimeout(() => setAutoVerifiedMsg(null), 4000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMsg = query.trim();
    setQuery('');

    const newLog = [
      ...chatLog,
      { sender: 'user' as const, text: userMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ];
    setChatLog(newLog);

    // AI Intelligence Response Simulation
    setTimeout(() => {
      let aiReply = "I have cross-referenced your query against IRS Publication 535 and Form 1040 line item rules. All extractions match source PDF bounding citations.";
      if (userMsg.toLowerCase().includes('w2') || userMsg.toLowerCase().includes('wage')) {
        aiReply = "W-2 Box 1 wages of $150,000 for Lisa Anderson were verified with 98% confidence against Acme Corp payroll statement.";
      } else if (userMsg.toLowerCase().includes('flag') || userMsg.toLowerCase().includes('review')) {
        aiReply = "There is 1 item flagged for Senior Supervisory Review: Dependent age verification for Alex Chen.";
      }

      setChatLog(prev => [
        ...prev,
        { sender: 'ai', text: aiReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    }, 600);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="focus-ring transition-all"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--text-primary)',
          color: 'var(--surface)',
          border: 'none',
          borderRadius: '24px',
          padding: '12px 20px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          fontSize: '0.88rem',
          cursor: 'pointer',
          zIndex: 90
        }}
      >
        <ModernAIIcon size={20} color="var(--surface)" />
        <span>AI Copilot</span>
      </button>

      {/* AI Assistant Material You Drawer */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0, right: 0, bottom: 0, left: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.3)',
            zIndex: 100,
            display: 'flex',
            justifyContent: 'flex-end',
            backdropFilter: 'blur(2px)'
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{
              width: '420px',
              maxWidth: '90vw',
              backgroundColor: 'var(--surface)',
              height: '100%',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '1px solid var(--border)'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--surface-elevated)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ModernAIIcon size={22} color="var(--text-primary)" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 700 }}>AI Tax Copilot</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deep Document & Rule Intelligence</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.1rem' }}
              >
                ✕
              </button>
            </div>

            {/* Quick AI Execution Banner */}
            <div style={{ padding: '12px 20px', backgroundColor: 'var(--accent-subtle)', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
                ⚡ Quick AI Batch Automation
              </div>
              <button
                onClick={handleAutoVerifyHighConfidence}
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <ModernAIIcon size={16} color="#ffffff" />
                <span>Auto-Verify High Confidence (85%+)</span>
              </button>
              {autoVerifiedMsg && (
                <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--success)', fontWeight: 700, textAlign: 'center' }}>
                  ✓ {autoVerifiedMsg}
                </div>
              )}
            </div>

            {/* Chat Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {chatLog.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    backgroundColor: msg.sender === 'user' ? 'var(--accent)' : 'var(--surface-elevated)',
                    color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                    padding: '10px 14px',
                    borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    fontSize: '0.85rem',
                    lineHeight: 1.4,
                    border: msg.sender === 'user' ? 'none' : '1px solid var(--border)'
                  }}
                >
                  <div style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {msg.sender === 'ai' ? (
                      <ModernAIIcon size={14} color="var(--accent)" />
                    ) : null}
                    <span style={{ fontSize: '0.7rem', opacity: 0.8, fontWeight: 700 }}>
                      {msg.sender === 'ai' ? 'TaxAI Engine' : 'You'} · {msg.time}
                    </span>
                  </div>
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Query Input */}
            <form onSubmit={handleSendMessage} style={{ padding: '16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Ask about calculations, IRS rules, or document extractions..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '20px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#fff',
                  border: 'none',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                ➔
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
