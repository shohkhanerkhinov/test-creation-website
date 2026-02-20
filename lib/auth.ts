import crypto from 'crypto';

export interface User {
  id: string;
  email: string;
  name: string;
  surname: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

// Simple UUID v4 generator for client-side use
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Simple password hashing
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// LocalStorage helpers
const USERS_KEY = 'test_platform_users';
const SESSIONS_KEY = 'test_platform_sessions';

export function getAllUsers(): StoredUser[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getUserByEmail(email: string): StoredUser | null {
  const users = getAllUsers();
  return users.find(u => u.email === email) || null;
}

export function createUser(email: string, password: string, name: string, surname: string): User | null {
  if (getUserByEmail(email)) return null;

  const user: StoredUser = {
    id: generateUUID(),
    email,
    name,
    surname,
    passwordHash: hashPassword(password),
  };

  const users = getAllUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  return { id: user.id, email, name, surname };
}

export function authenticateUser(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) return null;

  const sessionId = generateUUID();
  const sessions = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
  sessions[sessionId] = {
    userId: user.id,
    email: user.email,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));

  localStorage.setItem('currentSessionId', sessionId);
  return { id: user.id, email: user.email, name: user.name, surname: user.surname };
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  
  const sessionId = localStorage.getItem('currentSessionId');
  if (!sessionId) return null;

  const sessions = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
  const session = sessions[sessionId];
  if (!session) return null;

  const users = getAllUsers();
  const user = users.find(u => u.id === session.userId);
  if (!user) return null;

  return { id: user.id, email: user.email, name: user.name, surname: user.surname };
}

export function logout(): void {
  if (typeof window === 'undefined') return;
  const sessionId = localStorage.getItem('currentSessionId');
  if (sessionId) {
    const sessions = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
    delete sessions[sessionId];
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  }
  localStorage.removeItem('currentSessionId');
}
