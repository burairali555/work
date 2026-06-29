import { createContext, useContext, useState, ReactNode } from 'react';

export type Role = 'student' | 'instructor' | 'admin';

interface UserContextType {
  userId: number;
  role: Role;
  setRole: (role: Role) => void;
  setUserId: (id: number) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('student');
  const [userId, setUserId] = useState<number>(1);

  return (
    <UserContext.Provider value={{ userId, role, setRole, setUserId }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
