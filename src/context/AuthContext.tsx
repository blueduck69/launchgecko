import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, type AccountProfile, type ProfilePatch } from '../lib/api';
import { authClient } from '../lib/auth-client';

export type PendingAction =
  | { type: 'vote'; productId: string }
  | { type: 'bookmark'; productId: string }
  | { type: 'follow'; founderId: string }
  | { type: 'comment'; productId: string }
  | { type: 'community-like'; postId: string }
  | { type: 'open-composer'; withPrompt: boolean };

const PENDING_KEY = 'lg-pending-action-v1';
const PENDING_TTL_MS = 10 * 60 * 1000;

interface AuthContextValue {
  user: AccountProfile | null;
  loading: boolean;
  pendingAction: PendingAction | null;
  signOut: () => Promise<void>;
  requireAuth: (options?: { returnTo?: string; action?: PendingAction }) => boolean;
  updateProfile: (patch: ProfilePatch) => Promise<AccountProfile>;
  refresh: () => Promise<void>;
  clearPendingAction: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password'];

/** Only same-site, non-auth paths are accepted as a post-login destination. */
export function safeReturnTo(value: string | null | undefined): string {
  if (!value) return '/';
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) return '/';
  if (trimmed.startsWith('/api') || trimmed.startsWith('/auth')) return '/';
  const path = trimmed.split(/[?#]/, 1)[0];
  if (AUTH_PAGES.includes(path)) return '/';
  return trimmed;
}

export function loginPath(returnTo?: string): string {
  const dest = safeReturnTo(returnTo);
  return dest === '/' ? '/login' : `/login?returnTo=${encodeURIComponent(dest)}`;
}

export function signupPath(returnTo?: string): string {
  const dest = safeReturnTo(returnTo);
  return dest === '/' ? '/signup' : `/signup?returnTo=${encodeURIComponent(dest)}`;
}

function readPending(): PendingAction | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingAction & { at?: number };
    if (!parsed || typeof parsed !== 'object' || typeof parsed.type !== 'string') return null;
    if (typeof parsed.at !== 'number' || Date.now() - parsed.at > PENDING_TTL_MS) {
      window.sessionStorage.removeItem(PENDING_KEY);
      return null;
    }
    const { at: _at, ...action } = parsed;
    return action as PendingAction;
  } catch {
    return null;
  }
}

function storePending(action: PendingAction): void {
  try {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...action, at: Date.now() }));
  } catch {
    // The action is still kept in memory for this page.
  }
}

function removePending(): void {
  try {
    window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(() => readPending());

  const refresh = useCallback(async () => {
    try {
      const { profile } = await api.me();
      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // The local session state is cleared even if the request fails.
    }
    setUser(null);
    navigate('/');
  }, [navigate]);

  const requireAuth = useCallback(
    (options?: { returnTo?: string; action?: PendingAction }) => {
      if (user) return true;
      if (options?.action) {
        storePending(options.action);
        setPendingAction(options.action);
      }
      const dest = safeReturnTo(options?.returnTo ?? `${location.pathname}${location.search}${location.hash}`);
      navigate(dest === '/' ? '/login' : `/login?returnTo=${encodeURIComponent(dest)}`);
      return false;
    },
    [user, navigate, location.hash, location.pathname, location.search],
  );

  const updateProfile = useCallback(async (patch: ProfilePatch) => {
    const { profile } = await api.updateMe(patch);
    setUser(profile);
    return profile;
  }, []);

  const clearPendingAction = useCallback(() => {
    removePending();
    setPendingAction(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      pendingAction,
      signOut,
      requireAuth,
      updateProfile,
      refresh,
      clearPendingAction,
    }),
    [user, loading, pendingAction, signOut, requireAuth, updateProfile, refresh, clearPendingAction],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
