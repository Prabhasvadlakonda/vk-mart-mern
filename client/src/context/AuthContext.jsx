import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api, ADMIN_KEY, TOKEN_KEY } from "../lib/api";

const AuthContext = createContext(null);

const readAdmin = () => {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_KEY) || "null");
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState(readAdmin);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setToken(null);
    setAdmin(null);
    setChecking(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    setChecking(false);
    return data.admin;
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("vkmart:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("vkmart:unauthorized", handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return undefined;
    }

    let active = true;
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        setAdmin(data.admin);
        localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
      })
      .catch((error) => {
        if (active && error.response?.status === 401) logout();
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
    // Validate whenever a new token is issued.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      admin,
      checking,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, admin, checking, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
