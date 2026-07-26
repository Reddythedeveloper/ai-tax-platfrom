import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import {
  getClients,
  getReturnsByClient,
  getQuestionnaireAnswers,
  saveQuestionnaireAnswer,
  getCompletedQuestionnaireSections,
  markQuestionnaireSectionCompleted,
  addMessage,
  getUserById,
} from '../data/mockDb';
import type { ClientRole, QuestionnaireSection, Message } from '../data/schema';
import { isClientRole } from '../data/schema';
import PersistentContextHeader from '../components/PersistentContextHeader';
import ContextualBackLink from '../components/ContextualBackLink';
import NewMessageModal from '../components/NewMessageModal';

// Role-Specific Stepper Questionnaire Definitions
const ROLE_QUESTIONNAIRES: Record<ClientRole, { roleName: string; icon: string; sections: QuestionnaireSection[] }> = {
  salaried_employee: {
    roleName: 'Salaried Employee',
    icon: '👔',
    sections: [
      {
        id: 'sec-sal-1',
        title: 'Employment & W-2 Details',
        description: 'Verify your primary employer wage information and tax withholding records.',
        questions: [
          { id: 'q-sal-1-1', title: 'Did you work for more than one employer during tax year 2024?', subtitle: 'Select yes if you received multiple W-2 forms or changed jobs.', type: 'yes_no' },
          { id: 'q-sal-1-2', title: 'Did you receive state or local income tax refunds for prior years?', subtitle: 'Applies if you itemized deductions on last year federal return.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-sal-2',
        title: 'Dependents & Deductions',
        description: 'Confirm dependent care, education, and out-of-pocket medical deductions.',
        questions: [
          { id: 'q-sal-2-1', title: 'Do you have qualifying children or family dependents to claim?', subtitle: 'Includes children under 19 or full-time students under 24.', type: 'yes_no' },
          { id: 'q-sal-2-2', title: 'Did you make out-of-pocket Traditional/Roth IRA contributions?', subtitle: 'Direct contributions not handled automatically via employer payroll.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-sal-3',
        title: 'Bank & Investment Income',
        description: 'Report bank account interest, stock dividends, or capital transaction details.',
        questions: [
          { id: 'q-sal-3-1', title: 'Did you earn bank interest or stock dividends exceeding $1,500?', subtitle: 'Form 1099-INT and 1099-DIV annual reportable interest.', type: 'yes_no' },
          { id: 'q-sal-3-2', title: 'Did you sell stocks, mutual funds, or digital assets in 2024?', subtitle: 'Capital gain or loss transactions requiring Form 8949 reporting.', type: 'yes_no' }
        ]
      }
    ]
  },
  business_owner: {
    roleName: 'Business Owner',
    icon: '💼',
    sections: [
      {
        id: 'sec-biz-1',
        title: 'Business Structure & Entity Type',
        description: 'Identify corporate structure, EIN registration, and contractor payments.',
        questions: [
          {
            id: 'q-biz-1-1',
            title: 'Select your primary legal business entity structure:',
            subtitle: 'Determines Schedule C, Form 1065, or Form 1120-S filing rules.',
            type: 'select',
            options: ['Sole Proprietorship (Schedule C)', 'Single-Member LLC', 'Multi-Member Partnership (1065)', 'S-Corporation (1120-S)']
          },
          { id: 'q-biz-1-2', title: 'Did you pay independent contractors $600+ (Form 1099-NEC)?', subtitle: 'Required if contractors performed business services during 2024.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-biz-2',
        title: 'Revenue & Gross Receipts',
        description: 'Confirm gross business receipts, merchant processing, and year-end inventory.',
        questions: [
          { id: 'q-biz-2-1', title: 'Did total business gross receipts or sales exceed $100,000?', subtitle: 'Includes cash, check, credit card, and 1099-K merchant receipts.', type: 'yes_no' },
          { id: 'q-biz-2-2', title: 'Do you hold or maintain physical inventory of goods at year-end?', subtitle: 'Requires Cost of Goods Sold (COGS) inventory valuation.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-biz-3',
        title: 'Expense Categories & GST Filings',
        description: 'Verify home office, commercial vehicle expenses, and sales tax filings.',
        questions: [
          { id: 'q-biz-3-1', title: 'Did you claim dedicated home office space or vehicle business mileage?', subtitle: 'Requires square footage or mileage log supporting documents.', type: 'yes_no' },
          { id: 'q-biz-3-2', title: 'Are all state sales tax and GST returns fully reconciled and filed?', subtitle: 'Confirms state business compliance status.', type: 'yes_no' }
        ]
      }
    ]
  },
  trader: {
    roleName: 'Trader / Investor',
    icon: '📈',
    sections: [
      {
        id: 'sec-trd-1',
        title: 'Trading Account & Broker Details',
        description: 'Verify brokerage trading accounts, crypto exchanges, and election status.',
        questions: [
          { id: 'q-trd-1-1', title: 'Did you trade across multiple brokerages or crypto exchanges?', subtitle: 'Includes Fidelity, Schwab, Robinhood, Coinbase, or DEX accounts.', type: 'yes_no' },
          { id: 'q-trd-1-2', title: 'Do you qualify for or elect Section 475(f) Mark-to-Market status?', subtitle: 'Trader Tax Status (TTS) election for ordinary gain/loss treatment.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-trd-2',
        title: 'Capital Gains & Wash Sale Confirmation',
        description: 'Reconcile 1099-B cost basis, wash sale loss disallowances, and options trades.',
        questions: [
          { id: 'q-trd-2-1', title: 'Do you have unadjusted wash sale loss disallowances on Form 1099-B?', subtitle: 'Requires matching buy/sell replacement lot calculations.', type: 'yes_no' },
          { id: 'q-trd-2-2', title: 'Did you trade equity options, futures contracts, or foreign currency?', subtitle: 'Section 1256 contracts receiving 60/40 capital gain treatment.', type: 'yes_no' }
        ]
      },
      {
        id: 'sec-trd-3',
        title: 'Dividend & Foreign Account Details',
        description: 'Confirm foreign withholding taxes, offshore trading accounts, and dividends.',
        questions: [
          { id: 'q-trd-3-1', title: 'Did you hold foreign financial accounts exceeding $10,000 (FBAR)?', subtitle: 'FinCEN Form 114 reporting for foreign brokerage or crypto accounts.', type: 'yes_no' }
        ]
      }
    ]
  }
};

export default function QuestionnaireFlow() {
  const { currentUser, activeRole } = useSession();
  const navigate = useNavigate();
  const { returnId: paramReturnId } = useParams();

  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [helpQuestionTitle, setHelpQuestionTitle] = useState('');

  // Determine current return and client role
  const clientRole: ClientRole = isClientRole(activeRole || '') ? (activeRole as ClientRole) : 'salaried_employee';
  const questionnaireConfig = ROLE_QUESTIONNAIRES[clientRole] || ROLE_QUESTIONNAIRES.salaried_employee;
  const sections = questionnaireConfig.sections;

  const targetReturnId = useMemo(() => {
    if (paramReturnId) return paramReturnId;
    if (!currentUser) return 'ret-3';
    const clients = getClients();
    const client = clients.find(c => c.userId === currentUser.id);
    if (!client) return 'ret-3';
    const returns = getReturnsByClient(client.id);
    return returns[0]?.id || 'ret-3';
  }, [currentUser, paramReturnId]);

  // Guard check: If activeRole is staff (preparer/reviewer), redirect to '/' immediately
  useEffect(() => {
    if (!isClientRole(activeRole || '')) {
      navigate('/', { replace: true });
    }
  }, [activeRole, navigate]);

  // Load existing answers & completed sections from mockDb
  useEffect(() => {
    if (targetReturnId) {
      setAnswers(getQuestionnaireAnswers(targetReturnId));
      setCompletedSections(getCompletedQuestionnaireSections(targetReturnId));
    }
  }, [targetReturnId]);

  const currentSection = sections[activeSectionIndex] || sections[0];

  // Calculate percentage completion
  const totalQuestionsCount = useMemo(() => {
    return sections.reduce((acc, sec) => acc + sec.questions.length, 0);
  }, [sections]);

  const answeredQuestionsCount = useMemo(() => {
    let count = 0;
    for (const sec of sections) {
      for (const q of sec.questions) {
        if (answers[q.id] && answers[q.id].trim() !== '') {
          count++;
        }
      }
    }
    return count;
  }, [sections, answers]);

  const overallProgressPercent = Math.round((answeredQuestionsCount / totalQuestionsCount) * 100);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    saveQuestionnaireAnswer(targetReturnId, questionId, value);
  };

  const handleSectionComplete = (nextIndex?: number) => {
    // Mark current section complete
    markQuestionnaireSectionCompleted(targetReturnId, currentSection.id);
    setCompletedSections(getCompletedQuestionnaireSections(targetReturnId));

    // Emit live notification for preparer visibility (Collaborative Model)
    if (currentUser) {
      const notifyMsg: Message = {
        id: `msg-${Date.now()}`,
        returnId: targetReturnId,
        threadId: `thread-q-${currentSection.id}`,
        senderId: currentUser.id,
        visibility: 'internal',
        content: `📋 ${currentUser.name} completed Questionnaire Section ${activeSectionIndex + 1} of ${sections.length}: "${currentSection.title}"`,
        createdAt: new Date().toISOString(),
        requiresAction: false,
        ownerOfNextAction: 'user-1' // Sarah Chen (Preparer)
      };
      addMessage(notifyMsg);
    }

    if (nextIndex !== undefined && nextIndex < sections.length) {
      setActiveSectionIndex(nextIndex);
    }
  };

  const handleOpenHelpModal = (questionTitle: string) => {
    setHelpQuestionTitle(questionTitle);
    setIsHelpModalOpen(true);
  };

  const handleFinalSubmit = () => {
    handleSectionComplete();
    alert(`🎉 Questionnaire Completed! All answers have been submitted to your tax preparer.`);
    navigate('/');
  };

  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', paddingBottom: '4rem', fontFamily: 'Inter, sans-serif' }}>
      <PersistentContextHeader title={`${questionnaireConfig.roleName} Questionnaire`} status="Active Onboarding" />

      <div style={{ padding: '0 1.25rem' }}>
        <ContextualBackLink />
      </div>

      <div style={{ padding: '0 1.25rem' }}>
        {/* Header Title & Sprintax-Style Progress Bar */}
        <div style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '1.2rem' }}>{questionnaireConfig.icon}</span>
                <h1 style={{ color: 'var(--text-primary)', fontSize: '1.4rem', margin: 0, fontWeight: 700 }}>
                  Tax Onboarding Questionnaire
                </h1>
                <span style={{
                  backgroundColor: 'rgba(99, 102, 241, 0.15)',
                  color: 'var(--accent)',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 600
                }}>
                  {questionnaireConfig.roleName} Profile
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                Answer key tax questions. Your answers automatically sync with your tax preparer in real time.
              </p>
            </div>

            {/* Stepper Percentage Badge */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 800 }}>
                {overallProgressPercent}% Complete
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                {answeredQuestionsCount} of {totalQuestionsCount} questions answered
              </div>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div style={{ height: '8px', backgroundColor: 'var(--surface-elevated)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${overallProgressPercent}%`,
              backgroundColor: overallProgressPercent === 100 ? 'var(--success)' : 'var(--accent)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* 2-Column Layout: Left Stepper Navigation Sidebar | Right Question Form */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', alignItems: 'start' }}>
          
          {/* Left Stepper Sidebar (Sprintax-Inspired Pattern) */}
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              Questionnaire Sections
            </div>

            {sections.map((sec, idx) => {
              const isActive = idx === activeSectionIndex;
              const isCompleted = completedSections.includes(sec.id);

              return (
                <div
                  key={sec.id}
                  onClick={() => {
                    handleSectionComplete(idx);
                  }}
                  style={{
                    padding: '0.85rem 1rem',
                    backgroundColor: isActive ? 'rgba(99, 102, 241, 0.15)' : 'var(--surface-elevated)',
                    border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isCompleted ? 'var(--success)' : isActive ? 'var(--accent)' : 'var(--border)',
                      color: isCompleted || isActive ? '#fff' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}>
                      {isCompleted ? '✓' : idx + 1}
                    </div>
                    <div>
                      <div style={{
                        fontSize: '0.85rem',
                        fontWeight: isActive ? 700 : 600,
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)'
                      }}>
                        {sec.title}
                      </div>
                    </div>
                  </div>

                  <span style={{ fontSize: '0.7rem', color: isCompleted ? 'var(--success)' : isActive ? 'var(--accent)' : 'var(--text-muted)' }}>
                    {isCompleted ? 'Completed' : isActive ? 'Active' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right Main Section Form Area */}
          <div style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            {/* Section Title */}
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <div style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                Section {activeSectionIndex + 1} of {sections.length}
              </div>
              <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>
                {currentSection.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                {currentSection.description}
              </p>
            </div>

            {/* Questions List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {currentSection.questions.map((q) => {
                const currentVal = answers[q.id] || '';

                return (
                  <div
                    key={q.id}
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem'
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                        {q.title}
                      </div>
                      {q.subtitle && (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                          {q.subtitle}
                        </div>
                      )}
                    </div>

                    {/* Inputs based on question type */}
                    {q.type === 'yes_no' && (
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: currentVal === 'Yes' ? 'rgba(99,102,241,0.2)' : 'var(--surface)',
                          border: currentVal === 'Yes' ? '1px solid var(--accent)' : '1px solid var(--border)',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                          fontWeight: 600,
                          fontSize: '0.85rem'
                        }}>
                          <input
                            type="radio"
                            name={q.id}
                            value="Yes"
                            checked={currentVal === 'Yes'}
                            onChange={e => handleAnswerChange(q.id, e.target.value)}
                          />
                          <span>Yes</span>
                        </label>

                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: currentVal === 'No' ? 'rgba(99,102,241,0.2)' : 'var(--surface)',
                          border: currentVal === 'No' ? '1px solid var(--accent)' : '1px solid var(--border)',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                          fontWeight: 600,
                          fontSize: '0.85rem'
                        }}>
                          <input
                            type="radio"
                            name={q.id}
                            value="No"
                            checked={currentVal === 'No'}
                            onChange={e => handleAnswerChange(q.id, e.target.value)}
                          />
                          <span>No</span>
                        </label>
                      </div>
                    )}

                    {q.type === 'select' && q.options && (
                      <select
                        value={currentVal}
                        onChange={e => handleAnswerChange(q.id, e.target.value)}
                        style={{
                          width: '100%',
                          backgroundColor: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: '6px',
                          padding: '8px 12px',
                          color: 'var(--text-primary)',
                          fontSize: '0.85rem'
                        }}
                      >
                        <option value="">-- Select option --</option>
                        {q.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {/* Question-Level Anchored Help Button (Ch02 Collaborative Pattern) */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                      <button
                        onClick={() => handleOpenHelpModal(q.title)}
                        style={{
                          backgroundColor: 'var(--surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--accent)',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>💬</span> Ask Preparer about this Question
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stepper Navigation Footer Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid var(--border)',
              paddingTop: '1.25rem',
              marginTop: '1rem'
            }}>
              <button
                disabled={activeSectionIndex === 0}
                onClick={() => {
                  handleSectionComplete(activeSectionIndex - 1);
                }}
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  color: activeSectionIndex === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: activeSectionIndex === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                ← Previous Section
              </button>

              {activeSectionIndex < sections.length - 1 ? (
                <button
                  onClick={() => handleSectionComplete(activeSectionIndex + 1)}
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 20px',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Save & Next Section →
                </button>
              ) : (
                <button
                  onClick={handleFinalSubmit}
                  style={{
                    backgroundColor: 'var(--success)',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 20px',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Complete & Submit Questionnaire ✓
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Question-Anchored Help Message Modal */}
      <NewMessageModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        onMessageSent={() => {
          alert('Message sent to your tax preparer! Check "Chats" for updates.');
        }}
        initialContent={`I have a question regarding: "${helpQuestionTitle}". Could you please clarify?`}
      />
    </div>
  );
}
