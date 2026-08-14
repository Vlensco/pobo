'use client';

import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'admin' | 'sales' | 'design' | 'accounting' | 'qc' | 'kasir' | 'mitra';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  roleLabel: string;
  avatar?: string;
  emailNotification?: string;
}

// ── Role Permission Mapping Matrix ──────────────────────────────────────────
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    '/',
    '/master-data',
    '/pos/inhouse',
    '/orders',
    '/chat',
    '/desain',
    '/production',
    '/qc',
    '/vendor-pos',
    '/accounting',
    '/shifts',
    '/users',
    '/profile',
  ],
  sales: ['/', '/master-data', '/pos/inhouse', '/orders', '/chat', '/desain', '/production', '/qc', '/vendor-pos', '/accounting', '/users', '/profile'],
  design: ['/', '/orders', '/chat', '/desain', '/production', '/qc', '/profile'],
  accounting: ['/', '/master-data', '/orders', '/chat', '/vendor-pos', '/accounting', '/users', '/profile'],
  qc: ['/', '/orders', '/chat', '/production', '/qc', '/profile'],
  kasir: ['/', '/pos/inhouse', '/orders', '/chat', '/shifts', '/accounting', '/users', '/profile'],
  mitra: ['/', '/orders', '/chat', '/profile'],
};

export const PRESET_USERS: User[] = [
  {
    id: '1',
    name: 'test',
    username: 'admin',
    role: 'admin',
    roleLabel: 'Super Admin / Owner',
    emailNotification: 'admin@pobo.co.id',
  },
  {
    id: '2',
    name: 'Budi Sales',
    username: 'sales',
    role: 'sales',
    roleLabel: 'Sales Officer',
    emailNotification: 'sales@pobo.co.id',
  },
  {
    id: '3',
    name: 'Doni Designer',
    username: 'design',
    role: 'design',
    roleLabel: 'Lead Designer',
    emailNotification: 'design@pobo.co.id',
  },
  {
    id: '4',
    name: 'Rina Accounting',
    username: 'accounting',
    role: 'accounting',
    roleLabel: 'Finance & Accounting',
    emailNotification: 'accounting@pobo.co.id',
  },
  {
    id: '5',
    name: 'Hadi QC Inspector',
    username: 'qc',
    role: 'qc',
    roleLabel: 'QC Inspector',
    emailNotification: 'qc@pobo.co.id',
  },
  {
    id: '6',
    name: 'Siti Kasir',
    username: 'kasir',
    role: 'kasir',
    roleLabel: 'Kasir Inhouse',
    emailNotification: 'kasir@pobo.co.id',
  },
  {
    id: '7',
    name: 'Mitra Utama Konveksi',
    username: 'mitra',
    role: 'mitra',
    roleLabel: 'Mitra Partner',
    emailNotification: 'mitra@partner.com',
  },
];

interface AuthContextType {
  user: User | null;
  login: (username: string, role?: UserRole) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  canAccess: (path: string) => boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(PRESET_USERS[0]); // Default to Super Admin

  const login = (username: string, role?: UserRole) => {
    let found = PRESET_USERS.find((u) => u.username.toLowerCase() === username.toLowerCase() || u.role === role);
    if (found) {
      setUser(found);
      return true;
    }
    // Fallback default
    setUser({
      id: Date.now().toString(),
      name: username,
      username: username,
      role: role || 'admin',
      roleLabel: role ? role.toUpperCase() : 'Super Admin',
    });
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (role: UserRole) => {
    const targetUser = PRESET_USERS.find((u) => u.role === role);
    if (targetUser) {
      setUser(targetUser);
    }
  };

  const canAccess = (path: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    const allowedPaths = ROLE_PERMISSIONS[user.role] || [];
    return allowedPaths.some((allowed) => {
      if (allowed === '/') return path === '/';
      return path.startsWith(allowed);
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, switchRole, canAccess, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
