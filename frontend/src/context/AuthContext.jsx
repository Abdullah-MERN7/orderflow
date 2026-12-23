import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
const USER_KEY = "orderflow_user";
const TOKEN_KEY = "orderflow_token";
const REFRESH_KEY = "orderflow_refresh_token";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener("orderflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("orderflow:unauthorized", handleUnauthorized);
  }, []);

  const saveSession = useCallback((data) => {
    const nextUser = {
      _id: data.id || data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    if (data.accessToken) localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    return saveSession(data.data);
  };

  const register = async (details) => {
    await api.post("/auth/register", details);
    return login({ email: details.email, password: details.password });
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    try {
      if (refreshToken) await api.post("/auth/logout", { refreshToken });
    } finally {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({ user, login, register, logout, saveSession }),
    [user, saveSession],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
