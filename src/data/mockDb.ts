import {
  seedUsers,
  seedClients,
  seedReturns,
  seedDocuments,
  seedReturnFields,
  seedTasks,
  seedMessages,
  seedAIOutputs
} from './seed';
import type { User, Client, Return, Document, ReturnField, Task, Message, AIOutput } from './schema';

let users = [...seedUsers];
let clients = [...seedClients];
let returns = [...seedReturns];
let documents = [...seedDocuments];
let returnFields = [...seedReturnFields];
let tasks = [...seedTasks];
let messages = [...seedMessages];
let aiOutputs = [...seedAIOutputs];

// Query helpers
export function getUsers(): User[] {
  return users;
}

export function getUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

export function getClients(): Client[] {
  return clients;
}

export function getClientById(id: string): Client | undefined {
  return clients.find(c => c.id === id);
}

export function getReturnsByClient(clientId: string): Return[] {
  return returns.filter(r => r.clientId === clientId);
}

export function getReturnById(id: string): Return | undefined {
  return returns.find(r => r.id === id);
}

export function getDocumentsByReturn(returnId: string): Document[] {
  return documents.filter(d => d.returnId === returnId);
}

export function getFieldsByReturn(returnId: string): ReturnField[] {
  return returnFields.filter(f => f.returnId === returnId);
}

export function getTasksByReturn(returnId: string): Task[] {
  return tasks.filter(t => t.returnId === returnId);
}

export function getTasksByUser(userId: string): Task[] {
  return tasks.filter(t => t.ownerUserId === userId);
}

export function getMessagesByReturn(returnId: string): Message[] {
  return messages.filter(m => m.returnId === returnId);
}

export function getMessagesByThread(threadId: string): Message[] {
  return messages.filter(m => m.threadId === threadId);
}

export function getAIOutputs(): AIOutput[] {
  return aiOutputs;
}

export function getAIOutputByEntity(entityId: string): AIOutput | undefined {
  return aiOutputs.find(a => a.targetEntityId === entityId);
}

export function getReturns(): Return[] {
  return returns;
}

export function getDocuments(): Document[] {
  return documents;
}

export function getTasks(): Task[] {
  return tasks;
}

export function getMessages(): Message[] {
  return messages;
}

export function getFields(): ReturnField[] {
  return returnFields;
}

// Identity resolution helpers — resolve raw IDs to display names
export function getUserName(userId: string): string {
  const user = users.find(u => u.id === userId);
  return user?.name || userId;
}

export function getUserRoleLabel(userId: string): string {
  const user = users.find(u => u.id === userId);
  if (!user) return '';
  const roleMap: Record<string, string> = {
    preparer: 'Preparer',
    reviewer: 'Reviewer',
    taxpayer: 'Client',
    admin: 'Admin',
  };
  return roleMap[user.activeRole] || user.activeRole;
}

export function getClientNameByClientId(clientId: string): string {
  const client = clients.find(c => c.id === clientId);
  if (!client) return clientId;
  const user = users.find(u => u.id === client.userId);
  return user?.name || client.userId;
}

export function getReturnsByPreparer(preparerId: string): Return[] {
  return returns.filter(r => r.assignedPreparerId === preparerId);
}

export function getTasksByClient(clientId: string): Task[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return tasks.filter(t => clientReturns.includes(t.returnId));
}

export function getDocumentsByClient(clientId: string): Document[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return documents.filter(d => clientReturns.includes(d.returnId));
}

export function getMessagesByClient(clientId: string): Message[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return messages.filter(m => clientReturns.includes(m.returnId));
}

export function updateField(fieldId: string, updates: Partial<ReturnField>): void {
  const idx = returnFields.findIndex(f => f.id === fieldId);
  if (idx !== -1) {
    returnFields[idx] = { ...returnFields[idx], ...updates };
  }
}

export function addMessage(msg: Message): void {
  messages = [msg, ...messages];
}

export function addDocument(doc: Document): void {
  documents = [doc, ...documents];
}


