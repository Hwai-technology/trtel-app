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
import {
  loginRequest,
  refreshSessionRequest,
  registerRequest,
  verifyCurrentSession,
} from "@/services/api/authApi";
import { authenticateWithBiometrics } from "@/services/biometricService";
import { AppNetworkError, classifyErrorKey } from "@/services/networkErrors";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession, sessionLoaded] =
    usePersistedState<AuthSession | null>(STORAGE_KEYS.auth.session, null);
  const [guestMode, setGuestMode, guestLoaded] = usePersistedState<boolean>(
    STORAGE_KEYS.auth.guestMode,
    false,
  );
  const [biometricEnabled, setBiometricEnabled, bioFlagLoaded] =
    usePersistedState<boolean>(STORAGE_KEYS.auth.biometricEnabled, false);
  const [biometricSession, setBiometricSession, bioSessionLoaded] =
    usePersistedState<AuthSession | null>(
      STORAGE_KEYS.auth.biometricSession,
      null,
    );
  const [preferredAuthRoute, setPreferredAuthRoute] = useState<
    "login" | "register"
  >("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authErrorKey, setAuthErrorKey] = useState<TranslationKey | null>(null);

  const isLoaded =
    sessionLoaded && guestLoaded && bioFlagLoaded && bioSessionLoaded;
  const clearAuthError = useCallback(() => setAuthErrorKey(null), []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<boolean> => {
      setAuthLoading(true);
      setAuthErrorKey(null);
      try {
        const nextSession = await loginRequest(payload);
        setSession(nextSession);
        setGuestMode(false);
        setPreferredAuthRoute("login");
        if (biometricEnabled) {
          setBiometricSession(nextSession);
        }
        return true;
      } catch (err) {
        setAuthErrorKey(classifyErrorKey(err, "auth.invalidCredentials"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [biometricEnabled, setBiometricSession, setGuestMode, setSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<boolean> => {
      setAuthLoading(true);
      setAuthErrorKey(null);
      try {
        const nextSession = await registerRequest(payload);
        setSession(nextSession);
        setGuestMode(false);
        setPreferredAuthRoute("login");
        if (biometricEnabled) {
          setBiometricSession(nextSession);
        }
        return true;
      } catch (err) {
        setAuthErrorKey(classifyErrorKey(err, "auth.invalidInput"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [biometricEnabled, setBiometricSession, setGuestMode, setSession],
  );

  const logout = useCallback(async () => {
    setAuthErrorKey(null);
    if (biometricEnabled && session) {
      setBiometricSession(session);
    }
    setGuestMode(false);
    setPreferredAuthRoute("login");
    setSession(null);
  }, [biometricEnabled, session, setBiometricSession, setGuestMode, setSession]);

  const enterGuestMode = useCallback(() => {
    setAuthErrorKey(null);
    setGuestMode(true);
  }, [setGuestMode]);

  const exitGuestMode = useCallback(
    (target: "login" | "register" = "login") => {
      setAuthErrorKey(null);
      setPreferredAuthRoute(target);
      setGuestMode(false);
    },
    [setGuestMode],
  );

  const enableBiometrics = useCallback(() => {
    setBiometricEnabled(true);
    if (session) {
      setBiometricSession(session);
    }
  }, [session, setBiometricEnabled, setBiometricSession]);

  const disableBiometrics = useCallback(() => {
    setBiometricEnabled(false);
    setBiometricSession(null);
  }, [setBiometricEnabled, setBiometricSession]);

  const loginWithBiometric = useCallback(
    async (promptTitle: string, cancelLabel?: string): Promise<boolean> => {
      if (!biometricEnabled || !biometricSession?.token) {
        setAuthErrorKey("biometric.sessionExpired");
        return false;
      }

      setAuthErrorKey(null);
      const verified = await authenticateWithBiometrics(promptTitle, cancelLabel);
      if (!verified) {
        setAuthErrorKey("biometric.failed");
        return false;
      }

      setAuthLoading(true);
      try {
        const refreshed = await refreshSessionRequest(biometricSession.token);
        setSession(refreshed);
        setGuestMode(false);
        setPreferredAuthRoute("login");
        setBiometricSession(refreshed);
        return true;
      } catch (err) {
        if (err instanceof AppNetworkError && err.status === 401) {
          setBiometricSession(null);
          setAuthErrorKey("biometric.sessionExpired");
        } else {
          setAuthErrorKey(classifyErrorKey(err, "biometric.failed"));
        }
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [
      biometricEnabled,
      biometricSession,
      setBiometricSession,
      setGuestMode,
      setSession,
    ],
  );

  const user = session?.user ?? null;
  const token = session?.token ?? null;
  const isAuthenticated = Boolean(user && token);
  const isGuest = !isAuthenticated && guestMode;
  const canAccessApp = isAuthenticated || isGuest;

  useEffect(() => {
    if (token) {
      void registerDevicePushToken(token);
    }
  }, [token]);

  // Verify cached session against /auth/me on startup & token change so stale/invalidated
  // accounts (e.g., after reseed, revocation, or role update) never stay in a broken state.
  useEffect(() => {
    if (!isLoaded || !token) return;
    let cancelled = false;

    void verifyCurrentSession(token).then((result) => {
      if (cancelled) return;
      if (result.status === "valid") {
        const live = result.user;
        if (
          !user ||
          user.id !== live.id ||
          user.name !== live.name ||
          user.email !== live.email ||
          user.role !== live.role ||
          (user.phone ?? "") !== (live.phone ?? "")
        ) {
          const synced: AuthSession = { token, user: live };
          setSession(synced);
          if (biometricEnabled) {
            setBiometricSession(synced);
          }
        }
      } else if (result.status === "unauthorized") {
        setSession(null);
        if (biometricSession?.token === token) {
          setBiometricSession(null);
        }
        setAuthErrorKey("auth.sessionExpired");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    biometricEnabled,
    biometricSession,
    isLoaded,
    setBiometricSession,
    setSession,
    token,
    user,
  ]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoaded,
      isAuthenticated,
      isGuest,
      canAccessApp,
      preferredAuthRoute,
      isAdmin: user?.role === "admin",
      isTeacher: user?.role === "teacher",
      authLoading,
      authErrorKey,
      biometricEnabled,
      biometricAccountEmail: biometricSession?.user?.email ?? null,
      hasBiometricSession: Boolean(biometricSession?.token),
      clearAuthError,
      login,
      register,
      logout,
      enterGuestMode,
      exitGuestMode,
      enableBiometrics,
      disableBiometrics,
      loginWithBiometric,
    }),
    [
      user,
      token,
      isLoaded,
      isAuthenticated,
      isGuest,
      canAccessApp,
      preferredAuthRoute,
      authLoading,
      authErrorKey,
      biometricEnabled,
      biometricSession,
      clearAuthError,
      login,
      register,
      logout,
      enterGuestMode,
      exitGuestMode,
      enableBiometrics,
      disableBiometrics,
      loginWithBiometric,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
