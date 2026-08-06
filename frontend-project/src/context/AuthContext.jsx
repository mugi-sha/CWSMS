import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('cwsms_user')); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cwsms_token'));

  function saveAuth(tok, usr) {
    localStorage.setItem('cwsms_token', tok);
    localStorage.setItem('cwsms_user',  JSON.stringify(usr));
    setToken(tok);
    setUser(usr);
  }

  function clearAuth() {
    localStorage.removeItem('cwsms_token');
    localStorage.removeItem('cwsms_user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, saveAuth, clearAuth, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
