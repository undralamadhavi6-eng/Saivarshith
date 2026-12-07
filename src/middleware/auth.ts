import { Request, Response, NextFunction } from 'express';
import { createClient, SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

let cachedSupabaseVerifier: SupabaseClient | null | undefined;

function getSupabaseVerifier(): SupabaseClient | null {
  if (cachedSupabaseVerifier !== undefined) {
    return cachedSupabaseVerifier;
  }
  const url = (process.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || url.startsWith('YOUR_') || anonKey.startsWith('YOUR_')) {
    cachedSupabaseVerifier = null;
    return null;
  }
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol !== 'https:' &&
      parsed.hostname !== 'localhost' &&
      parsed.hostname !== '127.0.0.1'
    ) {
      cachedSupabaseVerifier = null;
      return null;
    }
  } catch {
    cachedSupabaseVerifier = null;
    return null;
  }
  cachedSupabaseVerifier = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return cachedSupabaseVerifier;
}

export function isServerSupabaseConfigured(): boolean {
  return Boolean(getSupabaseVerifier());
}

function peekJwtIssuer(token: string): string {
  const parts = token.split('.');
  if (parts.length !== 3) return '';
  try {
    const json = Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    const parsed = JSON.parse(json) as { iss?: unknown };
    return typeof parsed.iss === 'string' ? parsed.iss : '';
  } catch {
    return '';
  }
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  supabaseUser?: SupabaseUser;
  authProvider?: 'supabase' | 'firebase';
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    displayName: string | null;
    role: string;
    createdAt?: Date | null;
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const issuer = peekJwtIssuer(token);
  const supabaseVerifier = getSupabaseVerifier();
  const looksLikeFirebase = issuer.includes('securetoken.google.com');

  if (supabaseVerifier && !looksLikeFirebase) {
    try {
      const { data, error } = await supabaseVerifier.auth.getUser(token);
      if (!error && data?.user) {
        if (!data.user.email_confirmed_at) {
          return res.status(403).json({
            error: 'EMAIL_NOT_VERIFIED',
            message: 'Please verify your email address before accessing your account.',
          });
        }
        const meta = (data.user.user_metadata || {}) as { full_name?: unknown; name?: unknown };
        const fullName =
          typeof meta.full_name === 'string'
            ? meta.full_name
            : typeof meta.name === 'string'
              ? meta.name
              : '';
        req.supabaseUser = data.user;
        req.authProvider = 'supabase';
        req.dbUser = await getOrCreateUser(
          data.user.id,
          data.user.email || '',
          fullName,
          Boolean(data.user.email_confirmed_at),
        );
        return next();
      }
      if (issuer.includes('/auth/v1')) {
        return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
      }
    } catch (error) {
      console.error('Error verifying Supabase token:', error);
      if (issuer.includes('/auth/v1')) {
        return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
      }
    }
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    if (decodedToken.email_verified === false) {
      return res.status(403).json({
        error: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email address before accessing your account.',
      });
    }
    req.user = decodedToken;
    req.authProvider = 'firebase';
    req.dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || '',
      decodedToken.name || '',
      Boolean(decodedToken.email_verified ?? true),
    );
    return next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    await requireAuth(req, res, (err?: unknown) => {
      if (err) {
        return next(err);
      }
      if (!req.dbUser || req.dbUser.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden: Administrator role required' });
      }
      return next();
    });
  } catch (err) {
    return next(err);
  }
};
