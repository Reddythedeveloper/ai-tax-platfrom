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

  const isClient = role === 'taxpayer' || role === 'business_owner';
  const clients = getClients();
  const myClient = isClient ? clients.find(c => c.userId === user.id) : null;
  const myClientId = myClient?.id;

  // 1. Search Clients (Staff only)
  if (!isClient) {
    for (const c of clients) {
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

  // 2. Search Returns
  const allReturns = isClient && myClientId
    ? getReturnsByClient(myClientId)
    : role === 'preparer'
      ? getReturnsByPreparer(user.id)
      : getReturns();

  for (const ret of allReturns) {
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

  // 3. Search Documents
  const allDocs = isClient && myClientId
    ? getDocumentsByClient(myClientId)
    : getDocuments();

  for (const doc of allDocs) {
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

  // 4. Search Tasks
  const allTasks = isClient && myClientId
    ? getTasksByClient(myClientId)
    : getTasks();

  for (const task of allTasks) {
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

  // 5. Search Messages
  let allMsgs = getMessages();
  if (isClient) {
    if (myClientId) {
      const myRetIds = new Set(getReturnsByClient(myClientId).map(r => r.id));
      allMsgs = allMsgs.filter(m => myRetIds.has(m.returnId) && m.visibility === 'client_visible');
    } else {
      allMsgs = [];
    }
  } else if (role === 'preparer') {
    const myRetIds = new Set(getReturnsByPreparer(user.id).map(r => r.id));
    allMsgs = allMsgs.filter(m => myRetIds.has(m.returnId));
  }

  for (const msg of allMsgs) {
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

  return results.slice(0, 15); // Limit to top 15 results
}
