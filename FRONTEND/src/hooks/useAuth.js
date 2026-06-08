import { useState } from 'react';

export const useAuth = () => {
  const [token, setToken] = useState(() => localStorage.getItem('pintar_token'));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('pintar_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const login = (newToken, newUser) => {
    localStorage.setItem('pintar_token', newToken);
    localStorage.setItem('pintar_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('pintar_token');
    localStorage.removeItem('pintar_user');
    setToken(null);
    setUser(null);
  };

  return {
    token,
    user,
    isLoggedIn: !!token,
    login,
    logout,
  };
};
