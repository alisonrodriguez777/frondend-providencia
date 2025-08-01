import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authData, setAuthData] = useState(() => {
    const storedData = localStorage.getItem('authData');
    return storedData ? JSON.parse(storedData) : null;
  });

  const login = (data, navigate) => {
    localStorage.setItem('authData', JSON.stringify(data));
    setAuthData(data);
    if (navigate) {
      if (data.user.rol === 'Administrador') {
        navigate('/admin');
      } else {
        navigate('/Home');
      }
    }
  };

  const logout = (navigate) => {
    localStorage.removeItem('authData');
    setAuthData(null);
    if (navigate) {
      navigate('/');
    }
  };

  const isAuthenticated = () => {
    return authData?.authenticated === true;
  };

  const isAdmin = () => {
    return authData?.user?.rol === 'Administrador';
  };

  return (
    <AuthContext.Provider 
      value={{ 
        authData, 
        login, 
        logout, 
        isAuthenticated, 
        isAdmin 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};