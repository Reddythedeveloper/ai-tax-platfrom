import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { User, Role } from '../data/schema';
import { getUserById, getUsers } from '../data/mockDb';
interface SessionContextValue {
  currentUser: User;
  activeRole: Role;
  switchRole: (role: Role) => void;
  switchUser: (userId: string) => void;
  availableUsers: User[];
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  // Default to first user in seed data
  const allUsers = getUsers();
  const [currentUser, setCurrentUser] = useState<User>(allUsers[0]);
  const [activeRole, setActiveRole] = useState<Role>(allUsers[0].activeRole);

  const switchRole = useCallback((role: Role) => {
    if (currentUser.roles.includes(role)) {
      setActiveRole(role);
    } else {
      console.warn(`User ${currentUser.name} does not have role: ${role}`);
    }
  }, [currentUser]);

  const switchUser = useCallback((userId: string) => {
    const user = getUserById(userId);
    if (user) {
      setCurrentUser(user);
      setActiveRole(user.activeRole);
    } else {
      console.warn(`User not found: ${userId}`);
    }
  }, []);

  return (
    <SessionContext.Provider value={{
      currentUser,
      activeRole,
      switchRole,
      switchUser,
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
