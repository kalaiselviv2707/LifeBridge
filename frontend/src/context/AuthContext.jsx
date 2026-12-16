import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lifebridge_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('lifebridge_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('lifebridge_token')));

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/profile');
        setUser(res.data.user);
        localStorage.setItem('lifebridge_user', JSON.stringify(res.data.user));
        connectSocket(token);
      } catch (_err) {
        localStorage.removeItem('lifebridge_token');
        localStorage.removeItem('lifebridge_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: jwtToken, user: userData } = res.data;
    localStorage.setItem('lifebridge_token', jwtToken);
    localStorage.setItem('lifebridge_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    connectSocket(jwtToken);
    return userData;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token: jwtToken, user: userData } = res.data;
    localStorage.setItem('lifebridge_token', jwtToken);
    localStorage.setItem('lifebridge_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    connectSocket(jwtToken);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('lifebridge_token');
    localStorage.removeItem('lifebridge_user');
    setToken(null);
    setUser(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
