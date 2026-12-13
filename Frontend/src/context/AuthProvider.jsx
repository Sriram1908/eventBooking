import { useCallback, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/auth";
import { clearSession, loadSession, saveSession, setUnauthorizedHandler } from "../api/client";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession); // restores the login after a refresh

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout); // an expired token now signs the user out
    return () => setUnauthorizedHandler(() => {});
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials);
    saveSession(result);
    setSession(result);
    return result.user;
  }, []);

  const register = useCallback(
    async (details) => {
      await authApi.register(details);
      return login({ email: details.email, password: details.password }); // sign in right away
    },
    [login]
  );

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      isAdmin: session?.user?.role === "ADMIN",
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}