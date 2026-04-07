import React, { createContext, useState, useContext } from 'react';
import api from '../services/api';

const SESSION_KEY = 'currentUser';

function loadUser() {
  try {
    const s = localStorage.getItem(SESSION_KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

function saveUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearUser() {
  localStorage.removeItem(SESSION_KEY);
}

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const initial = loadUser();
  
  // Usuario por defecto para examen (sin autenticación)
  const defaultUser = {
    id_usuario: 1,
    usuario: 'admin',
    nombre: 'Administrador',
    rol: 'Administrador'
  };
  
  const [user, setUser] = useState(initial || defaultUser);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const login = async (usuario, password) => {
    try {
      const { data } = await api.post('/auth/login', { usuario, password });
      const u = data.user;
      const userData = {
        id_usuario: u.id_usuario,
        usuario: u.usuario,
        nombre: u.nombre,
        rol: u.rol,
      };
      setUser(userData);
      setIsAuthenticated(true);
      saveUser(userData);
      return { success: true };
    } catch (err) {
      const hasResponse = !!err?.response;
      const data = err?.response?.data;
      let msg = data?.message || err?.message || 'Error de conexión';
      if (data?.error && !import.meta.env.PROD) {
        msg = `${msg}: ${data.error}`;
      }
      if (!hasResponse && (err?.code === 'ERR_NETWORK' || err?.code === 'ECONNABORTED' || err?.message === 'Network Error')) {
        msg =
          'No hay respuesta del servidor. Inicie el backend (carpeta backend, npm run dev) en el puerto 4000 y compruebe que MySQL esté en marcha.';
      }
      return { success: false, message: String(msg) };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    clearUser();
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};
