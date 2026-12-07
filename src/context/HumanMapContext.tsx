import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onIdTokenChanged, signInWithPopup, signOut, User } from '@firebase/auth';
import type { AuthChangeEvent, Session, User as SupabaseUser } from '@supabase/supabase-js';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  clearPendingVerifyEmail,
  isSupabaseConfigured,
  setPendingVerifyEmail,
  setRememberSession,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';
import {
  buildAuthRedirectUrl,
  mapSupabaseAuthError,
  normalizeEmailInput,
  validateEmailAddress,
  validateFullName,
  validateNewPassword,
} from '../lib/authValidation';
import { ALL_ORGANS } from '../data/organs';

export type ThemeMode = 'dark' | 'light';
export type ColorTheme = 'obsidian' | 'midnight' | 'emerald' | 'clinical';
export type FontSizeScale = 'sm' | 'base' | 'lg';
export type AuthProviderType = 'supabase' | 'firebase' | null;

export interface CmsEntry {
  id: number;
  contentType: string;
  slug: string;
  title: string;
  data: Record<string, any>;
  updatedAt?: string;
}

export interface DbUserInfo {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  provider?: string;
  createdAt?: string | null;
}

export interface AccountProfileInfo {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  createdAt: string | null;
  role: string;
  provider: 'supabase' | 'firebase';
}

export interface AuthActionResult {
  ok: boolean;
  needsVerification?: boolean;
  email?: string;
  error?: string;
}

interface HumanMapContextValue {
  firebaseUser: User | null;
  dbUser: DbUserInfo | null;
  idToken: string | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  supabaseConfigured: boolean;
  supabaseConfigError: string | null;
  supabaseUser: SupabaseUser | null;
  supabaseSession: Session | null;
  supabaseAuthEvent: AuthChangeEvent | null;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  authProvider: AuthProviderType;
  accountProfile: AccountProfileInfo | null;
  signUpWithEmail: (params: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signInWithEmail: (params: {
    email: string;
    password: string;
    remember: boolean;
  }) => Promise<AuthActionResult>;
  resendVerificationEmail: (email: string) => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updateAccountPassword: (newPassword: string) => Promise<AuthActionResult>;
  updateAccountProfile: (fullName: string) => Promise<AuthActionResult>;
  refreshAuthSession: () => Promise<{
    verified: boolean;
    user: SupabaseUser | null;
    error?: string;
  }>;

  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
  accentColor: string;
  setAccentColor: (hex: string) => void;
  fontSize: FontSizeScale;
  setFontSize: (scale: FontSizeScale) => void;

  bookmarks: string[];
  toggleBookmark: (slug: string) => void;
  recentOrgans: string[];
  recordOrganVisit: (slug: string) => void;
  searchHistory: string[];
  recordSearchQuery: (query: string) => void;
  habitsChecked: Record<string, boolean>;
  toggleHabit: (id: string) => void;
  academyCompleted: Record<string, boolean>;
  toggleAcademyTopic: (id: string) => void;
  quizScores: Record<string, { score: number; total: number }>;
  recordQuizScore: (key: string, score: number, total: number) => void;

  siteSettings: Record<string, any>;
  customContent: CmsEntry[];
  refreshPublicContent: () => Promise<void>;

  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  aiPromptSeed: string;
  openAiWithQuestion: (question: string) => void;

  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const HumanMapContext = createContext<HumanMapContextValue | null>(null);

const LOCAL_PREFS_KEY = 'human_map_preferences_v1';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function readStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function readBoolRecord(val: unknown): Record<string, boolean> {
  if (!isPlainObject(val)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(val)) {
    if (typeof v === 'boolean') out[k] = v;
  }
  return out;
}

function readQuizScoresRecord(val: unknown): Record<string, { score: number; total: number }> {
  if (!isPlainObject(val)) return {};
  const out: Record<string, { score: number; total: number }> = {};
  for (const [k, v] of Object.entries(val)) {
    if (
      isPlainObject(v) &&
      typeof v.score === 'number' &&
      Number.isFinite(v.score) &&
      typeof v.total === 'number' &&
      Number.isFinite(v.total) &&
      v.total > 0
    ) {
      out[k] = { score: v.score, total: v.total };
    }
  }
  return out;
}

function readLocalPrefs() {
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) return {};
    const themeMode: ThemeMode = parsed.themeMode === 'light' || parsed.themeMode === 'dark' ? parsed.themeMode : 'dark';
    const colorTheme: ColorTheme =
      parsed.colorTheme === 'obsidian' ||
      parsed.colorTheme === 'midnight' ||
      parsed.colorTheme === 'emerald' ||
      parsed.colorTheme === 'clinical'
        ? parsed.colorTheme
        : 'obsidian';
    const fontSize: FontSizeScale =
      parsed.fontSize === 'sm' || parsed.fontSize === 'base' || parsed.fontSize === 'lg'
        ? parsed.fontSize
        : 'base';
    const accentColor =
      typeof parsed.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(parsed.accentColor)
        ? parsed.accentColor
        : '#FF1744';
    return {
      themeMode,
      colorTheme,
      accentColor,
      fontSize,
      bookmarks: readStringArray(parsed.bookmarks),
      recentOrgans: readStringArray(parsed.recentOrgans),
      searchHistory: readStringArray(parsed.searchHistory),
      habitsChecked: readBoolRecord(parsed.habitsChecked),
      academyCompleted: readBoolRecord(parsed.academyCompleted),
      quizScores: readQuizScoresRecord(parsed.quizScores),
    };
  } catch {
    return {};
  }
}

export const HumanMapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => readLocalPrefs(), []);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [supabaseAuthEvent, setSupabaseAuthEvent] = useState<AuthChangeEvent | null>(null);
  const [dbUser, setDbUser] = useState<DbUserInfo | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [firebaseInitialized, setFirebaseInitialized] = useState(false);
  const [supabaseInitialized, setSupabaseInitialized] = useState(!supabase);
  const [authError, setAuthError] = useState<string | null>(null);
  const signInInFlightRef = useRef(false);
  const supabaseActiveRef = useRef(false);
  const hydratedUidRef = useRef<string | null>(null);

  const authLoading = !firebaseInitialized || !supabaseInitialized;

  const [themeMode, setThemeModeState] = useState<ThemeMode>(initial.themeMode || 'dark');
  const [colorTheme, setColorThemeState] = useState<ColorTheme>(initial.colorTheme || 'obsidian');
  const [accentColor, setAccentColorState] = useState<string>(initial.accentColor || '#FF1744');
  const [fontSize, setFontSizeState] = useState<FontSizeScale>(initial.fontSize || 'base');

  const [bookmarks, setBookmarks] = useState<string[]>(initial.bookmarks || []);
  const [recentOrgans, setRecentOrgans] = useState<string[]>(initial.recentOrgans || []);
  const [searchHistory, setSearchHistory] = useState<string[]>(initial.searchHistory || []);
  const [habitsChecked, setHabitsChecked] = useState<Record<string, boolean>>(initial.habitsChecked || {});
  const [academyCompleted, setAcademyCompleted] = useState<Record<string, boolean>>(initial.academyCompleted || {});
  const [quizScores, setQuizScores] = useState<Record<string, { score: number; total: number }>>(initial.quizScores || {});

  const idTokenRef = useRef<string | null>(idToken);
  idTokenRef.current = idToken;
  const bookmarksRef = useRef(bookmarks);
  bookmarksRef.current = bookmarks;
  const recentOrgansRef = useRef(recentOrgans);
  recentOrgansRef.current = recentOrgans;
  const searchHistoryRef = useRef(searchHistory);
  searchHistoryRef.current = searchHistory;
  const habitsCheckedRef = useRef(habitsChecked);
  habitsCheckedRef.current = habitsChecked;
  const academyCompletedRef = useRef(academyCompleted);
  academyCompletedRef.current = academyCompleted;
  const quizScoresRef = useRef(quizScores);
  quizScoresRef.current = quizScores;

  const [siteSettings, setSiteSettings] = useState<Record<string, any>>({});
  const [customContent, setCustomContent] = useState<CmsEntry[]>([]);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiPromptSeed, setAiPromptSeed] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync DOM root theme & font size
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.theme = colorTheme;
    root.style.setProperty('--hm-accent', accentColor);
    root.style.setProperty('--hm-accent-soft', `${accentColor}26`);
    root.style.fontSize = fontSize === 'sm' ? '14px' : fontSize === 'lg' ? '18px' : '16px';
  }, [themeMode, colorTheme, accentColor, fontSize]);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_PREFS_KEY,
        JSON.stringify({
          themeMode,
          colorTheme,
          accentColor,
          fontSize,
          bookmarks,
          recentOrgans,
          searchHistory,
          habitsChecked,
          academyCompleted,
          quizScores,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [themeMode, colorTheme, accentColor, fontSize, bookmarks, recentOrgans, searchHistory, habitsChecked, academyCompleted, quizScores]);

  const hydrateLearningProfile = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/user/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const payload = await res.json();
      if (payload.user) setDbUser(payload.user);
      if (payload.profile) {
        const p = payload.profile;
        if (p.themeMode === 'dark' || p.themeMode === 'light') setThemeModeState(p.themeMode);
        if (p.colorTheme) setColorThemeState(p.colorTheme);
        if (p.accentColor) setAccentColorState(p.accentColor);
        if (p.fontSize === 'sm' || p.fontSize === 'base' || p.fontSize === 'lg') setFontSizeState(p.fontSize);
        try {
          if (p.bookmarksJson) {
            const parsed = JSON.parse(p.bookmarksJson);
            if (Array.isArray(parsed)) setBookmarks(parsed);
          }
          if (p.recentOrgansJson) {
            const parsed = JSON.parse(p.recentOrgansJson);
            if (Array.isArray(parsed)) setRecentOrgans(parsed);
          }
          if (p.searchHistoryJson) {
            const parsed = JSON.parse(p.searchHistoryJson);
            if (Array.isArray(parsed)) setSearchHistory(parsed);
          }
          if (p.habitsProgressJson) {
            const parsed = JSON.parse(p.habitsProgressJson);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) setHabitsChecked(parsed);
          }
          if (p.academyProgressJson) {
            const parsed = JSON.parse(p.academyProgressJson);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) setAcademyCompleted(parsed);
          }
          if (p.quizScoresJson) {
            const parsed = JSON.parse(p.quizScoresJson);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) setQuizScores(parsed);
          }
        } catch {
          // ignore malformed json
        }
      }
    } catch {
      // Ignore network error during auth bootstrap
    }
  }, []);

  const syncProfileToServer = useCallback(
    async (token: string, patch: Record<string, string>) => {
      try {
        await fetch('/api/user/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patch),
        });
      } catch {
        // Non-blocking background sync
      }
    },
    [],
  );

  const refreshPublicContent = useCallback(async () => {
    try {
      const res = await fetch('/api/public/content');
      if (!res.ok) return;
      const data = await res.json();
      setSiteSettings(data.settings || {});
      setCustomContent(Array.isArray(data.customContent) ? data.customContent : []);
    } catch {
      // Offline/fallback silently
    }
  }, []);

  useEffect(() => {
    refreshPublicContent();
  }, [refreshPublicContent]);

  // Supabase Auth subscription & initial session restoration (singleton)
  useEffect(() => {
    if (!supabase) {
      setSupabaseInitialized(true);
      return;
    }

    let mounted = true;

    const applySupabaseSession = async (session: Session | null, event?: AuthChangeEvent) => {
      if (!mounted) return;
      if (event) setSupabaseAuthEvent(event);

      const user = session?.user ?? null;
      supabaseActiveRef.current = Boolean(user);
      setSupabaseSession(session);
      setSupabaseUser(user);

      if (user && session?.access_token && user.email_confirmed_at) {
        clearPendingVerifyEmail();
        setIdToken(session.access_token);
        if (event !== 'TOKEN_REFRESHED' || hydratedUidRef.current !== user.id) {
          hydratedUidRef.current = user.id;
          await hydrateLearningProfile(session.access_token);
        }
      } else if (user && !user.email_confirmed_at) {
        if (user.email) setPendingVerifyEmail(user.email);
        setIdToken(null);
        setDbUser(null);
        hydratedUidRef.current = null;
      } else if (!auth.currentUser) {
        setIdToken(null);
        setDbUser(null);
        hydratedUidRef.current = null;
      }
    };

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!mounted) return;
        if (!error) {
          await applySupabaseSession(data.session ?? null, 'INITIAL_SESSION');
        }
      })
      .finally(() => {
        if (mounted) setSupabaseInitialized(true);
      });

    const { data: subscriptionData } = supabase.auth.onAuthStateChange((event, session) => {
      void applySupabaseSession(session, event);
    });

    return () => {
      mounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, [hydrateLearningProfile]);

  // Existing Firebase Auth subscription (onIdTokenChanged keeps idToken fresh past 1h expiration)
  useEffect(() => {
    let mounted = true;
    const unsub = onIdTokenChanged(auth, async (user) => {
      if (!mounted) return;
      setFirebaseUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          if (!mounted) return;
          setIdToken(token);
          if (hydratedUidRef.current !== user.uid) {
            hydratedUidRef.current = user.uid;
            await hydrateLearningProfile(token);
          }
        } catch {
          // Ignore network error during auth bootstrap
        }
      } else if (!supabaseActiveRef.current) {
        setIdToken(null);
        setDbUser(null);
        hydratedUidRef.current = null;
      }
      if (mounted) setFirebaseInitialized(true);
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, [hydrateLearningProfile]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (signInInFlightRef.current) return;
    signInInFlightRef.current = true;
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string } | null)?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked. Please allow popups for this site and try again.');
        return;
      }
      setAuthError('Unable to complete Google sign-in right now. Please try again.');
    } finally {
      signInInFlightRef.current = false;
    }
  }, []);

  const signUpWithEmail = useCallback(
    async ({
      fullName,
      email,
      password,
    }: {
      fullName: string;
      email: string;
      password: string;
    }): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          ok: false,
          error: supabaseConfigError || 'Supabase authentication is not configured yet.',
        };
      }

      const nameErr = validateFullName(fullName);
      if (nameErr) return { ok: false, error: nameErr };

      const emailErr = validateEmailAddress(email);
      if (emailErr) return { ok: false, error: emailErr };

      const passErr = validateNewPassword(password);
      if (passErr) return { ok: false, error: passErr };

      const cleanEmail = normalizeEmailInput(email);
      const cleanName = fullName.trim();

      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName },
            emailRedirectTo: buildAuthRedirectUrl('/verify-email'),
          },
        });

        if (error) {
          return { ok: false, error: mapSupabaseAuthError(error, 'register') };
        }

        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return {
            ok: false,
            error: 'An account with this email address already exists. Sign in instead or reset your password.',
          };
        }

        const verifiedImmediately = Boolean(data.user?.email_confirmed_at);
        if (!verifiedImmediately) {
          setPendingVerifyEmail(cleanEmail);
        } else {
          clearPendingVerifyEmail();
        }

        return {
          ok: true,
          needsVerification: !verifiedImmediately,
          email: cleanEmail,
        };
      } catch (err) {
        return { ok: false, error: mapSupabaseAuthError(err, 'register') };
      }
    },
    [],
  );

  const signInWithEmail = useCallback(
    async ({
      email,
      password,
      remember,
    }: {
      email: string;
      password: string;
      remember: boolean;
    }): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          ok: false,
          error: supabaseConfigError || 'Supabase authentication is not configured yet.',
        };
      }

      const emailErr = validateEmailAddress(email);
      if (emailErr) return { ok: false, error: emailErr };

      if (!password) {
        return { ok: false, error: 'Password is required.' };
      }

      const cleanEmail = normalizeEmailInput(email);
      setRememberSession(remember);

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          const msg = (error.message || '').toLowerCase();
          if (msg.includes('email not confirmed')) {
            setPendingVerifyEmail(cleanEmail);
            return {
              ok: false,
              needsVerification: true,
              email: cleanEmail,
              error: mapSupabaseAuthError(error, 'login'),
            };
          }
          return { ok: false, error: mapSupabaseAuthError(error, 'login') };
        }

        if (data.user && !data.user.email_confirmed_at) {
          setPendingVerifyEmail(cleanEmail);
          await supabase.auth.signOut();
          return {
            ok: false,
            needsVerification: true,
            email: cleanEmail,
            error: 'Your email address has not been verified yet. Please verify your email before signing in.',
          };
        }

        clearPendingVerifyEmail();
        return { ok: true, email: cleanEmail };
      } catch (err) {
        return { ok: false, error: mapSupabaseAuthError(err, 'login') };
      }
    },
    [],
  );

  const resendVerificationEmail = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: supabaseConfigError || 'Supabase authentication is not configured yet.',
      };
    }

    const emailErr = validateEmailAddress(email);
    if (emailErr) return { ok: false, error: emailErr };

    const cleanEmail = normalizeEmailInput(email);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: {
          emailRedirectTo: buildAuthRedirectUrl('/verify-email'),
        },
      });
      if (error) {
        return { ok: false, error: mapSupabaseAuthError(error, 'verify') };
      }
      setPendingVerifyEmail(cleanEmail);
      return { ok: true, email: cleanEmail };
    } catch (err) {
      return { ok: false, error: mapSupabaseAuthError(err, 'verify') };
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: supabaseConfigError || 'Supabase authentication is not configured yet.',
      };
    }

    const emailErr = validateEmailAddress(email);
    if (emailErr) return { ok: false, error: emailErr };

    const cleanEmail = normalizeEmailInput(email);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: buildAuthRedirectUrl('/reset-password'),
      });
      if (error) {
        return { ok: false, error: mapSupabaseAuthError(error, 'recovery') };
      }
      return { ok: true, email: cleanEmail };
    } catch (err) {
      return { ok: false, error: mapSupabaseAuthError(err, 'recovery') };
    }
  }, []);

  const updateAccountPassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: supabaseConfigError || 'Supabase authentication is not configured yet.',
      };
    }

    const passErr = validateNewPassword(newPassword);
    if (passErr) return { ok: false, error: passErr };

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { ok: false, error: mapSupabaseAuthError(error, 'update') };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapSupabaseAuthError(err, 'update') };
    }
  }, []);

  const updateAccountProfile = useCallback(
    async (fullName: string): Promise<AuthActionResult> => {
      const nameErr = validateFullName(fullName);
      if (nameErr) return { ok: false, error: nameErr };

      const cleanName = fullName.trim();

      if (supabase && supabaseUser) {
        try {
          const { data, error } = await supabase.auth.updateUser({
            data: { full_name: cleanName },
          });
          if (error) {
            return { ok: false, error: mapSupabaseAuthError(error, 'update') };
          }
          if (data.user) {
            setSupabaseUser(data.user);
          }
          const { error: profileErr } = await supabase.from('profiles').upsert(
            {
              id: supabaseUser.id,
              full_name: cleanName,
              email: supabaseUser.email || '',
            },
            { onConflict: 'id' },
          );
          if (
            profileErr &&
            profileErr.code !== '42P01' &&
            profileErr.code !== 'PGRST205'
          ) {
            console.warn('Supabase profiles sync warning:', profileErr.message);
          }
        } catch (err) {
          return { ok: false, error: mapSupabaseAuthError(err, 'update') };
        }
      }

      if (idToken) {
        try {
          const res = await fetch('/api/account/profile', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ fullName: cleanName }),
          });
          if (res.ok) {
            const payload = await res.json();
            if (payload.user) {
              setDbUser(payload.user);
            }
          }
        } catch {
          // Keep Supabase metadata update if Cloud SQL sync is offline
        }
      } else {
        setDbUser((prev) => (prev ? { ...prev, displayName: cleanName } : prev));
      }

      return { ok: true };
    },
    [idToken, supabaseUser],
  );

  const refreshAuthSession = useCallback(async () => {
    if (!supabase) {
      return { verified: false, user: null, error: supabaseConfigError || undefined };
    }
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const { data: userData, error } = await supabase.auth.getUser();
      if (error) {
        return { verified: false, user: null, error: mapSupabaseAuthError(error, 'verify') };
      }
      const latestUser = userData.user ?? null;
      setSupabaseUser(latestUser);
      if (sessionData.session) {
        setSupabaseSession(sessionData.session);
      }
      if (latestUser && latestUser.email_confirmed_at && sessionData.session?.access_token) {
        clearPendingVerifyEmail();
        setIdToken(sessionData.session.access_token);
        await hydrateLearningProfile(sessionData.session.access_token);
      }
      return {
        verified: Boolean(latestUser?.email_confirmed_at),
        user: latestUser,
      };
    } catch (err) {
      return { verified: false, user: null, error: mapSupabaseAuthError(err, 'verify') };
    }
  }, [hydrateLearningProfile]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    clearPendingVerifyEmail();
    hydratedUidRef.current = null;
    supabaseActiveRef.current = false;

    let signOutFailed = false;
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        signOutFailed = true;
      }
    }
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch {
        signOutFailed = true;
      }
    }

    setSupabaseUser(null);
    setSupabaseSession(null);
    setSupabaseAuthEvent(null);
    setFirebaseUser(null);
    setIdToken(null);
    setDbUser(null);

    if (signOutFailed) {
      setAuthError('Unable to reach auth server cleanly during sign out. Local session cleared.');
    }
  }, []);

  const authProvider: AuthProviderType = useMemo(() => {
    if (supabaseUser) return 'supabase';
    if (firebaseUser) return 'firebase';
    return null;
  }, [supabaseUser, firebaseUser]);

  const isAuthenticated = Boolean(supabaseUser || firebaseUser);
  const isEmailVerified = Boolean(
    (firebaseUser && firebaseUser.emailVerified !== false) ||
      (supabaseUser && Boolean(supabaseUser.email_confirmed_at)),
  );

  const accountProfile: AccountProfileInfo | null = useMemo(() => {
    if (supabaseUser) {
      const meta = (supabaseUser.user_metadata || {}) as { full_name?: unknown; name?: unknown };
      const metaName =
        typeof meta.full_name === 'string'
          ? meta.full_name
          : typeof meta.name === 'string'
            ? meta.name
            : '';
      return {
        id: supabaseUser.id,
        fullName: dbUser?.displayName || metaName || (supabaseUser.email?.split('@')[0] ?? 'Learner'),
        email: supabaseUser.email || dbUser?.email || '',
        emailVerified: Boolean(supabaseUser.email_confirmed_at),
        createdAt: supabaseUser.created_at || dbUser?.createdAt || null,
        role: dbUser?.role || 'student',
        provider: 'supabase',
      };
    }
    if (firebaseUser) {
      return {
        id: firebaseUser.uid,
        fullName:
          dbUser?.displayName ||
          firebaseUser.displayName ||
          (firebaseUser.email?.split('@')[0] ?? 'Learner'),
        email: firebaseUser.email || dbUser?.email || '',
        emailVerified: firebaseUser.emailVerified !== false,
        createdAt: firebaseUser.metadata?.creationTime || dbUser?.createdAt || null,
        role: dbUser?.role || 'student',
        provider: 'firebase',
      };
    }
    return null;
  }, [supabaseUser, firebaseUser, dbUser]);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setThemeModeState(mode);
      let nextColorTheme: ColorTheme | undefined;
      if (mode === 'light' && colorTheme !== 'clinical') {
        nextColorTheme = 'clinical';
        setColorThemeState('clinical');
      } else if (mode === 'dark' && colorTheme === 'clinical') {
        nextColorTheme = 'obsidian';
        setColorThemeState('obsidian');
      }
      if (idToken) {
        syncProfileToServer(
          idToken,
          nextColorTheme ? { themeMode: mode, colorTheme: nextColorTheme } : { themeMode: mode },
        );
      }
    },
    [idToken, syncProfileToServer, colorTheme],
  );

  const setColorTheme = useCallback(
    (theme: ColorTheme) => {
      setColorThemeState(theme);
      const nextMode: ThemeMode = theme === 'clinical' ? 'light' : 'dark';
      setThemeModeState(nextMode);
      if (idToken) syncProfileToServer(idToken, { colorTheme: theme, themeMode: nextMode });
    },
    [idToken, syncProfileToServer],
  );

  const setAccentColor = useCallback(
    (hex: string) => {
      setAccentColorState(hex);
      if (idToken) syncProfileToServer(idToken, { accentColor: hex });
    },
    [idToken, syncProfileToServer],
  );

  const setFontSize = useCallback(
    (scale: FontSizeScale) => {
      setFontSizeState(scale);
      if (idToken) syncProfileToServer(idToken, { fontSize: scale });
    },
    [idToken, syncProfileToServer],
  );

  const toggleBookmark = useCallback(
    (slug: string) => {
      const prev = bookmarksRef.current;
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      bookmarksRef.current = next;
      setBookmarks(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { bookmarksJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const recordOrganVisit = useCallback(
    (slug: string) => {
      if (!ALL_ORGANS.some((o) => o.slug === slug)) return;
      const prev = recentOrgansRef.current;
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 8);
      recentOrgansRef.current = next;
      setRecentOrgans(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { recentOrgansJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const recordSearchQuery = useCallback(
    (query: string) => {
      const clean = query.trim();
      if (!clean) return;
      const prev = searchHistoryRef.current;
      const next = [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      searchHistoryRef.current = next;
      setSearchHistory(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { searchHistoryJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const toggleHabit = useCallback(
    (id: string) => {
      const prev = habitsCheckedRef.current;
      const next = { ...prev, [id]: !prev[id] };
      habitsCheckedRef.current = next;
      setHabitsChecked(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { habitsProgressJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const toggleAcademyTopic = useCallback(
    (id: string) => {
      const prev = academyCompletedRef.current;
      const next = { ...prev, [id]: !prev[id] };
      academyCompletedRef.current = next;
      setAcademyCompleted(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { academyProgressJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const recordQuizScore = useCallback(
    (key: string, score: number, total: number) => {
      const prev = quizScoresRef.current;
      const existing = prev[key];
      const prevPct = existing && existing.total > 0 ? existing.score / existing.total : -1;
      const nextPct = total > 0 ? score / total : 0;
      const best = existing && prevPct > nextPct ? existing : { score, total };
      const next = { ...prev, [key]: best };
      quizScoresRef.current = next;
      setQuizScores(next);
      if (idTokenRef.current) {
        syncProfileToServer(idTokenRef.current, { quizScoresJson: JSON.stringify(next) });
      }
    },
    [syncProfileToServer],
  );

  const openAiWithQuestion = useCallback((question: string) => {
    setAiPromptSeed(question);
    setAiOpen(true);
  }, []);

  return (
    <HumanMapContext.Provider
      value={{
        firebaseUser,
        dbUser,
        idToken,
        authLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
        supabaseConfigured: isSupabaseConfigured,
        supabaseConfigError,
        supabaseUser,
        supabaseSession,
        supabaseAuthEvent,
        isAuthenticated,
        isEmailVerified,
        authProvider,
        accountProfile,
        signUpWithEmail,
        signInWithEmail,
        resendVerificationEmail,
        requestPasswordReset,
        updateAccountPassword,
        updateAccountProfile,
        refreshAuthSession,
        themeMode,
        setThemeMode,
        colorTheme,
        setColorTheme,
        accentColor,
        setAccentColor,
        fontSize,
        setFontSize,
        bookmarks,
        toggleBookmark,
        recentOrgans,
        recordOrganVisit,
        searchHistory,
        recordSearchQuery,
        habitsChecked,
        toggleHabit,
        academyCompleted,
        toggleAcademyTopic,
        quizScores,
        recordQuizScore,
        siteSettings,
        customContent,
        refreshPublicContent,
        aiOpen,
        setAiOpen,
        aiPromptSeed,
        openAiWithQuestion,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </HumanMapContext.Provider>
  );
};

export function useHumanMap() {
  const ctx = useContext(HumanMapContext);
  if (!ctx) throw new Error('useHumanMap must be used inside HumanMapProvider');
  return ctx;
}
