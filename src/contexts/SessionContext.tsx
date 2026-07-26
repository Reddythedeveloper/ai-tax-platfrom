import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, Role } from '../data/schema';
import { getUserById, getUsers } from '../data/mockDb';

interface SessionContextValue {
  currentUser: User | null;
  activeRole: Role;
  switchRole: (role: Role) => void;
  switchUser: (userId: string) => void;
  logout: () => void;
  availableUsers: User[];
}

const SESSION_USER_KEY = 'taxflow_session_user_id';
const SESSION_ROLE_KEY = 'taxflow_session_role';

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const allUsers = getUsers();

  // Modular SessionStorage Persistence Initialization
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUserId = sessionStorage.getItem(SESSION_USER_KEY);
      if (savedUserId) {
        const found = getUserById(savedUserId);
        if (found) return found;
      }
    } catch (e) {
      console.warn('SessionStorage read error', e);
    }
    return null;
  });

  const [activeRole, setActiveRole] = useState<Role>(() => {
    try {
      const savedRole = sessionStorage.getItem(SESSION_ROLE_KEY);
      if (savedRole) return savedRole as Role;
    } catch (e) {
      console.warn('SessionStorage read error', e);
    }
    return 'preparer';
  });

  // Switch role with SessionStorage update
  const switchRole = useCallback((role: Role) => {
    if (currentUser && currentUser.roles.includes(role)) {
      setActiveRole(role);
      try {
        sessionStorage.setItem(SESSION_ROLE_KEY, role);
      } catch (e) {
        console.warn('SessionStorage write error', e);
      }
    } else {
      console.warn(`User does not have role: ${role}`);
    }
  }, [currentUser]);

  // Switch user with SessionStorage update
  const switchUser = useCallback((userId: string) => {
    const user = getUserById(userId);
    if (user) {
      setCurrentUser(user);
      setActiveRole(user.activeRole);
      try {
        sessionStorage.setItem(SESSION_USER_KEY, user.id);
        sessionStorage.setItem(SESSION_ROLE_KEY, user.activeRole);
      } catch (e) {
        console.warn('SessionStorage write error', e);
      }
    } else {
      console.warn(`User not found: ${userId}`);
    }
  }, []);

  // Logout with SessionStorage cleanup
  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(SESSION_USER_KEY);
      sessionStorage.removeItem(SESSION_ROLE_KEY);
    } catch (e) {
      console.warn('SessionStorage cleanup error', e);
    }
  }, []);

  return (
    <SessionContext.Provider value={{
      currentUser,
      activeRole,
      switchRole,
      switchUser,
      logout,
      availableUsers: allUsers,
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

export default SessionContext;
