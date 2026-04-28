// ============================================================
// ShopVerse Demo Store - Authentication Context
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType, RegisterData } from '../types';
import { defaultUsers } from '../data/users';

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Load users from localStorage or seed defaults
    const storedUsers = localStorage.getItem('shopverse_users');
    if (!storedUsers) {
      localStorage.setItem('shopverse_users', JSON.stringify(defaultUsers));
    }
    // Restore session
    const session = localStorage.getItem('shopverse_session');
    if (session) {
      setCurrentUser(JSON.parse(session));
    }
  }, []);

  const getUsers = (): User[] => {
    const stored = localStorage.getItem('shopverse_users');
    return stored ? JSON.parse(stored) : defaultUsers;
  };

  const saveUsers = (users: User[]) => {
    localStorage.setItem('shopverse_users', JSON.stringify(users));
  };

  // ----------------------------------------------------------------
  // DEFECT #1: Login allows invalid email format (no regex validation)
  // DEFECT #2: Login is case-sensitive for passwords but not email
  // ----------------------------------------------------------------
  const login = (email: string, password: string): { success: boolean; message: string } => {
    if (!email || !password) {
      return { success: false, message: 'Email and password are required' };
    }

    const users = getUsers();
    // DEFECT #1: No email format validation — accepts "notanemail" as valid
    // DEFECT #2: Email compared case-insensitively but password is case-sensitive
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return { success: false, message: 'Invalid email or password' };
    }

    setCurrentUser(user);
    localStorage.setItem('shopverse_session', JSON.stringify(user));
    return { success: true, message: 'Login successful' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('shopverse_session');
  };

  // ----------------------------------------------------------------
  // DEFECT #3: Registration accepts passwords with fewer than 8 chars
  // DEFECT #4: No check that confirmPassword matches password server-side
  // DEFECT #5: Duplicate email check is case-sensitive (allows john@example.com and John@example.com)
  // ----------------------------------------------------------------
  const register = (data: RegisterData): { success: boolean; message: string } => {
    const users = getUsers();

    // DEFECT #5: Case-sensitive duplicate check
    const exists = users.find((u) => u.email === data.email);
    if (exists) {
      return { success: false, message: 'Email already registered' };
    }

    // DEFECT #3: Minimum password length only checked client-side, not here
    if (!data.firstName || !data.lastName) {
      return { success: false, message: 'First and last name are required' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      password: data.password, // DEFECT #24: plain text
      firstName: data.firstName,
      lastName: data.lastName,
      role: 'customer',
      phone: data.phone,
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);
    setCurrentUser(newUser);
    localStorage.setItem('shopverse_session', JSON.stringify(newUser));
    return { success: true, message: 'Registration successful' };
  };

  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    const users = getUsers();
    const updated = users.map((u) => (u.id === currentUser.id ? { ...u, ...data } : u));
    saveUsers(updated);
    const updatedUser = { ...currentUser, ...data };
    setCurrentUser(updatedUser);
    localStorage.setItem('shopverse_session', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, register, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
