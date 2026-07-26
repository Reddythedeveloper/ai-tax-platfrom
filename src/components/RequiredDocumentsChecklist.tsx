import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ClientRole, Document } from '../data/schema';
import { addDocument } from '../data/mockDb';
import UploadDocumentModal from './UploadDocumentModal';

interface RequiredDocItem {
  id: string;
  title: string;
  description: string;
  docTypes: string[];
}

const ROLE_DOCUMENT_REQUIREMENTS: Record<ClientRole, { roleName: string; badgeIcon: string; docs: RequiredDocItem[] }> = {
  salaried_employee: {
    roleName: 'Salaried Employee',
    badgeIcon: '👔',
    docs: [
      { id: 'sal-w2', title: 'W-2 / Form 16', description: 'Annual wage & tax withholding statement from employer', docTypes: ['W-2', 'Form 16'] },
      { id: 'sal-bank', title: 'Bank Interest Certificates', description: '1099-INT or interest certificate from bank accounts', docTypes: ['1099-INT', 'Interest Certificate'] },
      { id: 'sal-invest', title: 'Investment Proofs', description: '1099-DIV, 80C, or retirement/brokerage contribution statements', docTypes: ['1099-DIV', '80C Proof', '401k Statement'] }
    ]
  },
  business_owner: {
    roleName: 'Business Owner',
    badgeIcon: '💼',
    docs: [
      { id: 'biz-pl', title: 'P&L Statement', description: 'Profit & Loss financial statement for the tax year', docTypes: ['P&L Statement', '1099-NEC', '1099-MISC'] },
      { id: 'biz-bs', title: 'Balance Sheet', description: 'Year-end assets, liabilities, and equity balance statement', docTypes: ['Balance Sheet'] },
      { id: 'biz-exp', title: 'Expense Receipts', description: 'Itemized business expense logs, receipts, and invoices', docTypes: ['Receipt', 'Invoice'] },
      { id: 'biz-gst', title: 'GST / Business Tax Filings', description: 'Quarterly GST filings or state tax returns', docTypes: ['GST Filing', 'State Tax Return'] }
    ]
  },
  trader: {
    roleName: 'Trader / Investor',
    badgeIcon: '📈',
    docs: [
      { id: 'trd-pnl', title: 'Broker P&L Statement', description: 'Realized gain/loss report from trading accounts', docTypes: ['1099-B', 'Broker P&L'] },
      { id: 'trd-capgains', title: 'Form 8949 / Capital Gains', description: 'Detailed schedule of short-term and long-term capital transactions', docTypes: ['Form 8949', 'Capital Gains Report'] },
      { id: 'trd-stmt', title: 'Trading Account Statements', description: 'Year-end 1099-B, 1099-DIV, or crypto exchange trade logs', docTypes: ['1099-B', 'Exchange Log', 'Account Statement'] }
    ]
  }
};

interface Props {
  clientRole: ClientRole;
  userDocuments: Document[];
  targetReturnId?: string;
  onUploadSuccess?: () => void;
  onGetStarted?: () => void;
}

export const RequiredDocumentsChecklist: React.FC<Props> = ({
  clientRole,
  userDocuments,
  targetReturnId = 'ret-3',
  onUploadSuccess,
  onGetStarted,
}) => {
  const navigate = useNavigate();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<RequiredDocItem | null>(null);

  const config = ROLE_DOCUMENT_REQUIREMENTS[clientRole] || ROLE_DOCUMENT_REQUIREMENTS.salaried_employee;

  // Compute status for each required document item based on user's actual uploaded documents
  const itemsWithStatus = config.docs.map(req => {
    const matchingDoc = userDocuments.find(d => 
      req.docTypes.some(type => d.type.toLowerCase().includes(type.toLowerCase()) || d.name.toLowerCase().includes(type.toLowerCase()))
    );

    let status: 'Not Uploaded' | 'Uploaded' | 'Verified' = 'Not Uploaded';
    let docName: string | undefined = undefined;

    if (matchingDoc) {
      docName = matchingDoc.name;
      status = matchingDoc.linkedFieldIds.length > 0 ? 'Verified' : 'Uploaded';
    }

    return { ...req, status, docName };
  });

  const readyCount = itemsWithStatus.filter(item => item.status !== 'Not Uploaded').length;
  const totalCount = itemsWithStatus.length;
  const progressPercent = Math.round((readyCount / totalCount) * 100);
  const isAllUploaded = readyCount === totalCount && totalCount > 0;

  const handleOpenUploadModal = (item: RequiredDocItem) => {
    setActiveItem(item);
    setIsUploadModalOpen(true);
  };

  const handleDocumentUploaded = (fileName: string, docType: string) => {
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      returnId: targetReturnId,
      name: fileName,
      type: docType,
      pageCount: 2,
      uploadedAt: new Date().toISOString(),
      linkedFieldIds: []
    };
    addDocument(newDoc);
    if (onUploadSuccess) onUploadSuccess();
  };

  const handleGetStartedClick = () => {
    if (!isAllUploaded) return;
    if (onGetStarted) {
      onGetStarted();
    } else {
      navigate('/onboarding/questionnaire');
    }
  };

  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '1.5rem',
      marginBottom: '2rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '1.2rem' }}>{config.badgeIcon}</span>
            <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: 0, fontWeight: 700 }}>
              Required Documents Checklist
            </h2>
            <span style={{
              backgroundColor: 'rgba(99,102,241,0.15)',
              color: 'var(--accent)',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'capitalize'
            }}>
              {config.roleName} Profile
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
            Upload documents specific to your {config.roleName.toLowerCase()} tax situation to complete filing.
          </p>
        </div>

        {/* Progress indicator */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 700 }}>
            {readyCount} of {totalCount} ready
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
            ({progressPercent}% complete)
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: '6px', backgroundColor: 'var(--surface-elevated)', borderRadius: '3px', overflow: 'hidden', marginBottom: '1.25rem' }}>
        <div style={{
          height: '100%',
          width: `${progressPercent}%`,
          backgroundColor: isAllUploaded ? 'var(--success)' : 'var(--accent)',
          transition: 'width 0.3s ease'
        }} />
      </div>

      {/* Checklist Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {itemsWithStatus.map(item => (
          <div key={item.id} style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '0.75rem'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>
                  {item.title}
                </div>
                {/* Status Badge */}
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  backgroundColor: item.status === 'Verified' ? 'rgba(34,197,94,0.2)' : item.status === 'Uploaded' ? 'rgba(99,102,241,0.2)' : 'rgba(107,114,128,0.2)',
                  color: item.status === 'Verified' ? 'var(--success)' : item.status === 'Uploaded' ? '#818cf8' : 'var(--text-muted)'
                }}>
                  {item.status === 'Verified' ? '✓ Verified' : item.status === 'Uploaded' ? '📄 Uploaded' : '⏳ Not Uploaded'}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0, lineHeight: 1.4 }}>
                {item.description}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}>
                {item.docName ? `Attached: ${item.docName}` : `Needs: ${item.docTypes[0]}`}
              </span>
              <button
                onClick={() => {
                  if (item.status === 'Not Uploaded') {
                    handleOpenUploadModal(item);
                  } else {
                    navigate('/documents');
                  }
                }}
                style={{
                  backgroundColor: item.status === 'Not Uploaded' ? 'var(--accent)' : 'var(--surface)',
                  border: item.status === 'Not Uploaded' ? 'none' : '1px solid var(--border)',
                  color: item.status === 'Not Uploaded' ? '#fff' : 'var(--accent)',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {item.status === 'Not Uploaded' ? 'Upload +' : 'View →'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Action Footer with Get Started Button */}
      <div style={{
        marginTop: '1.5rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '0.85rem', color: isAllUploaded ? 'var(--success)' : 'var(--text-secondary)', fontWeight: 500 }}>
          {isAllUploaded 
            ? '✓ All required documents uploaded! You can now click Get Started.'
            : `Upload ${totalCount - readyCount} remaining document${totalCount - readyCount > 1 ? 's' : ''} to enable Get Started.`}
        </div>

        <button
          disabled={!isAllUploaded}
          onClick={handleGetStartedClick}
          style={{
            backgroundColor: isAllUploaded ? 'var(--success)' : 'var(--surface-elevated)',
            color: isAllUploaded ? '#fff' : 'var(--text-muted)',
            border: isAllUploaded ? 'none' : '1px solid var(--border)',
            padding: '8px 20px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: isAllUploaded ? 'pointer' : 'not-allowed',
            opacity: isAllUploaded ? 1 : 0.6,
            transition: 'all 0.2s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
          title={isAllUploaded ? 'Click to proceed' : `Upload all ${totalCount} required documents to unlock`}
        >
          <span>{isAllUploaded ? '🚀' : '🔒'}</span>
          <span>{isAllUploaded ? 'Get Started →' : `Get Started (${readyCount}/${totalCount} Ready)`}</span>
        </button>
      </div>

      {/* Upload Document Modal Popup */}
      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onDocumentUploaded={handleDocumentUploaded}
        initialDocTitle={activeItem?.title}
        initialDocType={activeItem?.docTypes[0]}
      />
    </div>
  );
};

export default RequiredDocumentsChecklist;
