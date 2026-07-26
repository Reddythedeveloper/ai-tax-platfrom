import React, { useState, useRef } from 'react';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDocumentUploaded: (fileName: string, docType: string) => void;
  initialDocTitle?: string;
  initialDocType?: string;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  onDocumentUploaded,
  initialDocTitle,
  initialDocType,
}) => {
  const [selectedFileName, setSelectedFileName] = useState<string>(
    initialDocTitle ? `${initialDocTitle.replace(/[^a-zA-Z0-9]/g, '_')}_2024.pdf` : 'Tax_Document_2024.pdf'
  );
  const [docType, setDocType] = useState<string>(initialDocType || 'W-2');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFileName(e.target.files[0].name);
    }
  };

  const handleUploadSubmit = () => {
    if (!selectedFileName.trim()) return;
    setIsUploading(true);
    
    setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(true);
      onDocumentUploaded(selectedFileName.trim(), docType);
      
      setTimeout(() => {
        setUploadSuccess(false);
        onClose();
      }, 1200);
    }, 800);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2500,
      padding: '1.5rem',
      fontFamily: 'Inter, sans-serif',
      backdropFilter: 'blur(3px)'
    }}>
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '520px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          backgroundColor: 'var(--surface-elevated)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>📁</span>
            <h3 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
              Upload Document
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {initialDocTitle && (
            <div style={{
              backgroundColor: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              color: 'var(--text-primary)',
              fontSize: '0.85rem'
            }}>
              Target requirement: <strong>{initialDocTitle}</strong>
            </div>
          )}

          {/* Upload Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: '2px dashed var(--accent)',
              borderRadius: '8px',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              backgroundColor: 'var(--surface-elevated)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: 'none' }}
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            />
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📤</div>
            <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
              Click or drag file here to upload
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              Supports PDF, PNG, JPG, or DOCX (Max 25MB)
            </div>
            {selectedFileName && (
              <div style={{
                marginTop: '1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                border: '1px solid var(--success)',
                color: 'var(--success)',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '0.8rem',
                fontWeight: 600
              }}>
                <span>📄 Selected: {selectedFileName}</span>
              </div>
            )}
          </div>

          {/* Document Type Selector */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Document Type Category
            </label>
            <select
              value={docType}
              onChange={e => setDocType(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '8px 12px',
                color: 'var(--text-primary)',
                fontSize: '0.85rem'
              }}
            >
              <option value="W-2">W-2 (Wage & Tax Statement)</option>
              <option value="1099-INT">1099-INT (Interest Income)</option>
              <option value="1099-DIV">1099-DIV (Dividends)</option>
              <option value="P&L Statement">P&L Statement (Profit & Loss)</option>
              <option value="Balance Sheet">Balance Sheet</option>
              <option value="Receipt">Expense Receipt / Invoice</option>
              <option value="GST Filing">GST / Business Tax Filing</option>
              <option value="1099-B">1099-B (Brokerage / Capital Gains)</option>
              <option value="Form 8949">Form 8949 (Capital Gains Schedule)</option>
              <option value="Other">Other Tax Document</option>
            </select>
          </div>

          {/* Success Message */}
          {uploadSuccess && (
            <div style={{
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid var(--success)',
              color: 'var(--success)',
              padding: '0.75rem',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              textAlign: 'center'
            }}>
              ✓ Document uploaded successfully! Updating checklist...
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'var(--surface-elevated)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '10px'
        }}>
          <button
            onClick={onClose}
            disabled={isUploading}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.85rem'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleUploadSubmit}
            disabled={isUploading || !selectedFileName.trim()}
            style={{
              backgroundColor: 'var(--accent)',
              color: '#fff',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: isUploading || !selectedFileName.trim() ? 'not-allowed' : 'pointer',
              opacity: isUploading || !selectedFileName.trim() ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {isUploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadDocumentModal;
