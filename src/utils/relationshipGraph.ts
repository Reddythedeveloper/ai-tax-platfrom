import { getReturns, getDocuments, getMessages, getTasks } from '../data/mockDb';

export interface LinkedObject {
  id: string;
  type: 'return' | 'document' | 'message' | 'task';
  name: string;
  icon: string;
  path: string;
}

export function getLinkedObjects(objectId: string): LinkedObject[] {
  const linked: LinkedObject[] = [];
  const returns = getReturns();
  const docs = getDocuments();
  const msgs = getMessages();
  const tasks = getTasks();

  const isReturn = returns.some(r => r.id === objectId);
  const isDoc = docs.some(d => d.id === objectId);
  const isMsg = msgs.some(m => m.id === objectId);
  const isTask = tasks.some(t => t.id === objectId);

  // Helper to add unique linked objects
  const addLinked = (obj: LinkedObject) => {
    if (!linked.find(l => l.id === obj.id)) {
      linked.push(obj);
    }
  };

  if (isReturn) {
    // Objects linked to this return
    docs.filter(d => d.returnId === objectId).forEach(d => {
      addLinked({ id: d.id, type: 'document', name: d.name, icon: '📄', path: `/returns/${objectId}/review?doc=${d.id}` });
    });
    msgs.filter(m => m.returnId === objectId).forEach(m => {
      addLinked({ id: m.id, type: 'message', name: `Thread: ${m.content.substring(0, 30)}...`, icon: '💬', path: `/messages?thread=${m.threadId}` });
    });
    tasks.filter(t => t.returnId === objectId).forEach(t => {
      addLinked({ id: t.id, type: 'task', name: t.title, icon: '✅', path: `/tasks?highlight=${t.id}` });
    });
  }

  if (isDoc) {
    const doc = docs.find(d => d.id === objectId)!;
    // Link to its return
    const ret = returns.find(r => r.id === doc.returnId);
    if (ret) {
      addLinked({ id: ret.id, type: 'return', name: `${ret.taxYear} Tax Return`, icon: '📑', path: `/returns/${ret.id}/review` });
    }
    // Messages linking to this doc
    msgs.filter(m => m.linkedDocumentId === objectId).forEach(m => {
      addLinked({ id: m.id, type: 'message', name: `Thread: ${m.content.substring(0, 30)}...`, icon: '💬', path: `/messages?thread=${m.threadId}` });
    });
    // Tasks linking to this doc
    tasks.filter(t => t.linkedDocumentId === objectId).forEach(t => {
      addLinked({ id: t.id, type: 'task', name: t.title, icon: '✅', path: `/tasks?highlight=${t.id}` });
    });
  }

  if (isMsg) {
    const msg = msgs.find(m => m.id === objectId)!;
    const ret = returns.find(r => r.id === msg.returnId);
    if (ret) {
      addLinked({ id: ret.id, type: 'return', name: `${ret.taxYear} Tax Return`, icon: '📑', path: `/returns/${ret.id}/review` });
    }
    if (msg.linkedDocumentId) {
      const doc = docs.find(d => d.id === msg.linkedDocumentId);
      if (doc) addLinked({ id: doc.id, type: 'document', name: doc.name, icon: '📄', path: `/returns/${doc.returnId}/review?doc=${doc.id}` });
    }
    if (msg.linkedTaskId) {
      const task = tasks.find(t => t.id === msg.linkedTaskId);
      if (task) addLinked({ id: task.id, type: 'task', name: task.title, icon: '✅', path: `/tasks?highlight=${task.id}` });
    }
  }

  if (isTask) {
    const task = tasks.find(t => t.id === objectId)!;
    const ret = returns.find(r => r.id === task.returnId);
    if (ret) {
      addLinked({ id: ret.id, type: 'return', name: `${ret.taxYear} Tax Return`, icon: '📑', path: `/returns/${ret.id}/review` });
    }
    if (task.linkedDocumentId) {
      const doc = docs.find(d => d.id === task.linkedDocumentId);
      if (doc) addLinked({ id: doc.id, type: 'document', name: doc.name, icon: '📄', path: `/returns/${doc.returnId}/review?doc=${doc.id}` });
    }
    if (task.linkedMessageId) {
      const msg = msgs.find(m => m.id === task.linkedMessageId);
      if (msg) addLinked({ id: msg.id, type: 'message', name: `Thread: ${msg.content.substring(0, 30)}...`, icon: '💬', path: `/messages?thread=${msg.threadId}` });
    }
  }

  return linked;
}
