import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { registerDevicePushToken } from "@/services/lessonNotifications";

import { STORAGE_KEYS } from "@/constants/storageKeys";
import { usePersistedState } from "@/hooks/usePersistedState";
import type {
  AuthContextValue,
  AuthSession,
  LoginPayload,
  RegisterPayload,
} from "@/interfaces/auth/auth.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { loginRequest, registerRequest } from "@/services/api/authApi";
import { classifyErrorKey } from "@/services/networkErrors";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession, isLoaded] =
    usePersistedState<AuthSession | null>(STORAGE_KEYS.auth.session, null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authErrorKey, setAuthErrorKey] = useState<TranslationKey | null>(null);

  const clearAuthError = useCallback(() => setAuthErrorKey(null), []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<boolean> => {
      setAuthLoading(true);
      setAuthErrorKey(null);
      try {
        const nextSession = await loginRequest(payload);
        setSession(nextSession);
        return true;
      } catch (err) {
        setAuthErrorKey(classifyErrorKey(err, "auth.invalidCredentials"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [setSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<boolean> => {
      setAuthLoading(true);
      setAuthErrorKey(null);
      try {
        const nextSession = await registerRequest(payload);
        setSession(nextSession);
        return true;
      } catch (err) {
        setAuthErrorKey(classifyErrorKey(err, "auth.invalidInput"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [setSession],
  );

  const logout = useCallback(async () => {
    setAuthErrorKey(null);
    setSession(null);
  }, [setSession]);

  const user = session?.user ?? null;
  const token = session?.token ?? null;

  useEffect(() => {
    if (token) {
      void registerDevicePushToken(token);
    }
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoaded,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === "admin",
      isTeacher: user?.role === "teacher",
      authLoading,
      authErrorKey,
      clearAuthError,
      login,
      register,
      logout,
    }),
    [
      user,
      token,
      isLoaded,
      authLoading,
      authErrorKey,
      clearAuthError,
      login,
      register,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
