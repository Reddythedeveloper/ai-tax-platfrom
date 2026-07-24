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
