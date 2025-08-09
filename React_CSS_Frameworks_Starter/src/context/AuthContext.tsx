import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { applyTheme, ThemeName } from '../themes';

interface AuthContextType {
  token: string | null;
  username: string | null;
  theme: ThemeName;
  setTheme: (themeName: ThemeName) => void;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

interface DecodedToken {
  sub: string;
  exp: number;
}

const AuthContext = createContext<AuthContextType>(null!);
const API_URL = 'http://localhost:8000';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [username, setUsername] = useState<string | null>(null);
  const [theme, setThemeState] = useState<ThemeName>('dark_mode');
  const [isReady, setIsReady] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUsername(null);
  }, []);

  const login = useCallback((newToken: string) => {
    try {
      const decoded: DecodedToken = jwtDecode(newToken);
      if (decoded.exp * 1000 > Date.now()) {
        localStorage.setItem('token', newToken);
        setToken(newToken);
      } else {
        throw new Error("Token expired");
      }
    } catch (error) {
      console.error("Login failed:", error);
      logout();
    }
  }, [logout]);
  
  const setTheme = async (themeName: ThemeName) => {
    setThemeState(themeName);
    applyTheme(themeName);
    if (token) {
      try {
        await axios.put(`${API_URL}/users/me/theme`, { theme_name: themeName }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (error) {
        console.error("Failed to save theme", error);
      }
    }
  };

  useEffect(() => {
    const initialize = async () => {
      if (token) {
        try {
          const decoded: DecodedToken = jwtDecode(token);
          if (decoded.exp * 1000 < Date.now()) {
            logout();
            return;
          }
          const response = await axios.get(`${API_URL}/users/me`, { headers: { Authorization: `Bearer ${token}` } });
          setUsername(response.data.username);
          setThemeState(response.data.theme || 'dark_mode');
          applyTheme(response.data.theme || 'dark_mode');
        } catch (error) {
          console.error("Initialization failed, logging out.", error);
          logout();
        }
      }
      setIsReady(true);
    };
    initialize();
  }, [token, logout]);
  
  if (!isReady) {
    return <div className="h-screen w-screen bg-gray-900 flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ token, username, theme, setTheme, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);