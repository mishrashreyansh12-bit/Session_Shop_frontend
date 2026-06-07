import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('seasonal_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('seasonal_token'));
  const [isPremium, setIsPremium] = useState(() => {
    return localStorage.getItem('seasonal_premium') === 'true';
  });

  const login = ({ user, token }) => {
    setUser(user);
    setToken(token);
    localStorage.setItem('seasonal_user', JSON.stringify(user));
    localStorage.setItem('seasonal_token', token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsPremium(false);
    localStorage.removeItem('seasonal_user');
    localStorage.removeItem('seasonal_token');
    localStorage.removeItem('seasonal_premium');
  };

  const setPremium = (status) => {
    setIsPremium(status);
    localStorage.setItem('seasonal_premium', status ? 'true' : 'false');
  };

  return (
    <AuthContext.Provider value={{ user, token, isPremium, login, logout, setPremium }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);