import {
  getReturns,
  getReturnsByClient,
  getReturnsByPreparer,
  getClients,
  getDocuments,
  getDocumentsByClient,
  getMessages,
  getTasks,
  getTasksByClient,
  getClientNameByClientId,
  getUserName,
  getUserById,
} from './mockDb';
import type { User, Role } from './schema';
import { isClientRole } from './schema';

export interface GlobalSearchResult {
  id: string;
  type: 'return' | 'client' | 'document' | 'message' | 'task';
  title: string;
  subtitle: string;
  url: string;
}

export function searchGlobal(query: string, user: User, role: Role): GlobalSearchResult[] {
  if (!query || !query.trim()) return [];
  const lower = query.toLowerCase().trim();
  const results: GlobalSearchResult[] = [];

  const isClient = isClientRole(role);
  const clients = getClients();
  const myClient = isClient ? clients.find(c => c.userId === user.id) : null;
  const myClientId = myClient?.id;

  // Preparer-specific scope helpers
  const preparerReturns = role === 'preparer' ? getReturnsByPreparer(user.id) : [];
  const preparerReturnIds = new Set(preparerReturns.map(r => r.id));
  const preparerClientIds = new Set(preparerReturns.map(r => r.clientId));

  // 1. Search Clients (Staff only, scoped for preparer)
  if (!isClient) {
    const visibleClients = role === 'preparer' 
      ? clients.filter(c => preparerClientIds.has(c.id))
      : clients;

    for (const c of visibleClients) {
      const cName = getClientNameByClientId(c.id);
      const cUser = getUserById(c.userId);
      const email = cUser ? `${cUser.name.toLowerCase().replace(' ', '.')}@example.com` : '';
      if (cName.toLowerCase().includes(lower) || email.includes(lower) || c.id.toLowerCase().includes(lower)) {
        results.push({
          id: c.id,
          type: 'client',
          title: cName,
          subtitle: `Client Account · Status: ${c.onboardingStatus}`,
          url: '/clients',
        });
      }
    }
  }

  // 2. Search Returns (Strictly scoped)
  const visibleReturns = isClient && myClientId
    ? getReturnsByClient(myClientId)
    : role === 'preparer'
      ? preparerReturns
      : getReturns();

  for (const ret of visibleReturns) {
    const cName = getClientNameByClientId(ret.clientId);
    const title = `${cName} - ${ret.taxYear} Return`;
    if (title.toLowerCase().includes(lower) || ret.status.toLowerCase().includes(lower) || String(ret.taxYear).includes(lower)) {
      results.push({
        id: ret.id,
        type: 'return',
        title,
        subtitle: `Status: ${ret.status} · Year: ${ret.taxYear}`,
        url: `/returns/${ret.id}/review`,
      });
    }
  }

  // 3. Search Documents (Strictly scoped)
  const visibleDocs = isClient && myClientId
    ? getDocumentsByClient(myClientId)
    : role === 'preparer'
      ? getDocuments().filter(d => preparerReturnIds.has(d.returnId))
      : getDocuments();

  for (const doc of visibleDocs) {
    if (doc.name.toLowerCase().includes(lower) || doc.type.toLowerCase().includes(lower)) {
      results.push({
        id: doc.id,
        type: 'document',
        title: doc.name,
        subtitle: `Type: ${doc.type} · Uploaded: ${new Date(doc.uploadedAt).toLocaleDateString()}`,
        url: '/documents',
      });
    }
  }

  // 4. Search Tasks (Strictly scoped)
  const visibleTasks = isClient && myClientId
    ? getTasksByClient(myClientId)
    : role === 'preparer'
      ? getTasks().filter(t => preparerReturnIds.has(t.returnId))
      : getTasks();

  for (const task of visibleTasks) {
    if (task.title.toLowerCase().includes(lower) || task.status.toLowerCase().includes(lower) || task.ownerRole.toLowerCase().includes(lower)) {
      results.push({
        id: task.id,
        type: 'task',
        title: task.title,
        subtitle: `Status: ${task.status} · Due: ${new Date(task.dueDate).toLocaleDateString()}`,
        url: '/tasks',
      });
    }
  }

  // 5. Search Messages (Strictly scoped)
  let visibleMsgs = getMessages();
  if (isClient) {
    if (myClientId) {
      const myRetIds = new Set(getReturnsByClient(myClientId).map(r => r.id));
      visibleMsgs = visibleMsgs.filter(m => myRetIds.has(m.returnId) && m.visibility === 'client_visible');
    } else {
      visibleMsgs = [];
    }
  } else if (role === 'preparer') {
    visibleMsgs = visibleMsgs.filter(m => preparerReturnIds.has(m.returnId));
  }

  for (const msg of visibleMsgs) {
    const sender = getUserName(msg.senderId);
    if (msg.content.toLowerCase().includes(lower) || sender.toLowerCase().includes(lower)) {
      results.push({
        id: msg.id,
        type: 'message',
        title: `Message from ${sender}`,
        subtitle: msg.content.substring(0, 60) + (msg.content.length > 60 ? '...' : ''),
        url: `/messages?thread=${msg.threadId}`,
      });
    }
  }

  return results.slice(0, 15);
}
