import { createClient, SupabaseClient, SupportedStorage } from '@supabase/supabase-js';

const REMEMBER_PREF_KEY = 'hm_supabase_remember_session';
const PENDING_EMAIL_KEY = 'hm_pending_verify_email';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function isPlaceholderValue(value: string): boolean {
  const upper = value.toUpperCase();
  return !value || upper.startsWith('YOUR_') || upper.startsWith('MY_') || upper.includes('REPLACE_ME');
}

function isBrowserSafePublicKey(key: string): boolean {
  if (isPlaceholderValue(key)) return false;
  if (key.startsWith('sb_secret_')) return false;
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payloadJson = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(payloadJson) as { role?: string };
      if (payload?.role === 'service_role') return false;
    } catch {
      // Non-JSON payload; allow Supabase SDK validation
    }
  }
  return true;
}

export const isSupabaseConfigured: boolean =
  isValidHttpUrl(rawUrl) && isBrowserSafePublicKey(rawAnonKey);

export const supabaseConfigError: string | null = isSupabaseConfigured
  ? null
  : !rawUrl && !rawAnonKey
    ? 'Supabase authentication requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to be configured.'
    : !isValidHttpUrl(rawUrl)
      ? 'VITE_SUPABASE_URL is missing or invalid. Provide your Supabase project HTTPS URL.'
      : 'VITE_SUPABASE_ANON_KEY is missing, invalid, or uses a restricted secret key.';

export function getRememberSession(): boolean {
  try {
    return window.localStorage.getItem(REMEMBER_PREF_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setRememberSession(remember: boolean): void {
  try {
    window.localStorage.setItem(REMEMBER_PREF_KEY, remember ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function getPendingVerifyEmail(): string {
  try {
    return window.sessionStorage.getItem(PENDING_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function setPendingVerifyEmail(email: string): void {
  try {
    const trimmed = email.trim().toLowerCase();
    if (trimmed) {
      window.sessionStorage.setItem(PENDING_EMAIL_KEY, trimmed);
    } else {
      window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearPendingVerifyEmail(): void {
  try {
    window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
  } catch {
    // Ignore storage errors
  }
}

const rememberableAuthStorage: SupportedStorage = {
  getItem(key: string): string | null {
    try {
      const preferLocal = getRememberSession();
      const primary = preferLocal ? window.localStorage : window.sessionStorage;
      const secondary = preferLocal ? window.sessionStorage : window.localStorage;
      return primary.getItem(key) ?? secondary.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (getRememberSession()) {
        window.localStorage.setItem(key, value);
        window.sessionStorage.removeItem(key);
      } else {
        window.sessionStorage.setItem(key, value);
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage quota errors
    }
  },
  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storage: typeof window !== 'undefined' ? rememberableAuthStorage : undefined,
      },
    })
  : null;
