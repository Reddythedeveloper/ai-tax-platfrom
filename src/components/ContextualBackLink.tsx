import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getReturns, getDocuments, getMessages, getTasks } from '../data/mockDb';

export default function ContextualBackLink() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fromId = searchParams.get('from');

  if (!fromId) return null;

  let objectName = 'Previous Screen';
  const returns = getReturns();
  const docs = getDocuments();
  const msgs = getMessages();
  const tasks = getTasks();

  const ret = returns.find(r => r.id === fromId);
  if (ret) {
    objectName = `${ret.taxYear} Tax Return`;
  } else {
    const doc = docs.find(d => d.id === fromId);
    if (doc) {
      objectName = doc.name;
    } else {
      const msg = msgs.find(m => m.id === fromId);
      if (msg) {
        objectName = `Message Thread`;
      } else {
        const task = tasks.find(t => t.id === fromId);
        if (task) {
          objectName = task.title;
        }
      }
    }
  }

  return (
    <div 
      onClick={() => navigate(-1)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        color: 'var(--accent)',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: 500,
        marginBottom: '1rem',
      }}
    >
      <span>←</span> Back to {objectName}
    </div>
  );
}
