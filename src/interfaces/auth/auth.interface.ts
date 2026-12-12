import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type UserRole = "admin" | "teacher" | "student";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: Exclude<UserRole, "admin">;
  locale?: "ar" | "en";
}

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoaded: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  canAccessApp: boolean;
  preferredAuthRoute: "login" | "register";
  isAdmin: boolean;
  isTeacher: boolean;
  authLoading: boolean;
  authErrorKey: TranslationKey | null;
  biometricEnabled: boolean;
  biometricAccountEmail: string | null;
  hasBiometricSession: boolean;
  clearAuthError: () => void;
  login: (payload: LoginPayload) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  enterGuestMode: () => void;
  exitGuestMode: (target?: "login" | "register") => void;
  enableBiometrics: () => void;
  disableBiometrics: () => void;
  loginWithBiometric: (
    promptTitle: string,
    cancelLabel?: string,
  ) => Promise<boolean>;
}
