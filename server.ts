import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { buildAssistantSystemInstruction } from './src/data/siteKnowledge.ts';
import { requireAuth, requireAdmin, AuthRequest, isServerSupabaseConfigured } from './src/middleware/auth.ts';
import {
  deleteCustomContentBySlug,
  getAllCustomContent,
  getAllSiteSettings,
  getUserProfile,
  updateUserDisplayName,
  upsertCustomContent,
  upsertSiteSetting,
  upsertUserProfile,
} from './src/db/users.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const AI_MODEL_ID = 'gemini-4-hydrogen';
const AI_FALLBACK_MODEL_ID = 'gemini-3.1-flash-lite';

function isTransientGeminiError(err: any): boolean {
  const raw = String(err?.message || '');
  const status = typeof err?.status === 'number' ? err.status : 0;
  return (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    raw.includes('"code":503') ||
    raw.includes('"code": 503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('overloaded') ||
    raw.includes('fetch failed')
  );
}

function waitAbortable(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

const TEXT_ATTACHMENT_MIMES = new Set([
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

const MAX_ATTACHMENTS_PER_REQ = 3;
const MAX_ATTACHMENT_BYTES = 4.5 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 30;
const aiRateBuckets = new Map<string, number[]>();

function checkRateLimitBucket(
  buckets: Map<string, number[]>,
  req: express.Request,
  maxReq: number,
): { allowed: boolean; retryAfterSec?: number } {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (buckets.get(clientIp) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= maxReq) {
    const oldest = timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    buckets.set(clientIp, timestamps);
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  buckets.set(clientIp, timestamps);
  if (buckets.size > 500) {
    for (const [key, list] of buckets.entries()) {
      if (list.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        buckets.delete(key);
      }
    }
  }
  return { allowed: true };
}

function checkAiRateLimit(req: express.Request): { allowed: boolean; retryAfterSec?: number } {
  return checkRateLimitBucket(aiRateBuckets, req, RATE_LIMIT_MAX_REQ);
}

const mutationRateBuckets = new Map<string, number[]>();
function checkMutationRateLimit(req: express.Request): { allowed: boolean; retryAfterSec?: number } {
  return checkRateLimitBucket(mutationRateBuckets, req, 60);
}

function getGeminiClient(): GoogleGenAI | null {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiErrorMessage(err: any): { status: number; code: string; message: string } {
  let rawMsg = String(err?.message || '');
  let parsedCode = typeof err?.status === 'number' ? err.status : 0;
  let parsedStatusText = '';
  let parsedApiMsg = '';

  for (let depth = 0; depth < 3; depth++) {
    const candidate = (parsedApiMsg || rawMsg).trim();
    if (!candidate.startsWith('{')) break;
    try {
      const obj = JSON.parse(candidate);
      const inner = obj?.error || obj;
      if (typeof inner?.code === 'number') parsedCode = inner.code;
      if (typeof inner?.status === 'string') parsedStatusText = inner.status;
      if (typeof inner?.message === 'string') {
        parsedApiMsg = inner.message;
        rawMsg = inner.message;
      } else {
        break;
      }
    } catch {
      break;
    }
  }

  const status = parsedCode || (typeof err?.status === 'number' ? err.status : 500);

  if (status === 400 && (rawMsg.includes('API_KEY_INVALID') || parsedApiMsg.toLowerCase().includes('api key'))) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'Your Gemini API key appears invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 401 || parsedStatusText === 'UNAUTHENTICATED') {
    return {
      status: 401,
      code: 'UNAUTHENTICATED',
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 403 || parsedStatusText === 'PERMISSION_DENIED' || rawMsg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Permission denied by Gemini API. Please check your API key permissions in Settings > Secrets.',
    };
  }
  if (status === 429 || parsedStatusText === 'RESOURCE_EXHAUSTED' || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Gemini API rate quota reached. Please wait a moment or check your billing quota in Settings > Secrets.',
    };
  }
  if (status === 404 || parsedStatusText === 'NOT_FOUND' || rawMsg.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'Requested Gemini model is currently unavailable. Please retry in a moment.',
    };
  }
  const safeDetail = (parsedApiMsg || rawMsg)
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]')
    .slice(0, 180)
    .trim();

  if (status === 503 || parsedStatusText === 'UNAVAILABLE') {
    return {
      status: 503,
      code: 'AI_UNAVAILABLE',
      message: safeDetail
        ? `Gemini AI service is temporarily busy (${safeDetail}). Please retry in a few seconds.`
        : 'Gemini AI service is temporarily busy. Please retry in a few seconds.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: 'AI_SERVICE_ERROR',
    message: safeDetail
      ? `HUMAN MAP AI error (${status || 'network'}): ${safeDetail}`
      : 'Unable to reach HUMAN MAP AI right now. Please try again in a moment.',
  };
}

function buildSafeHistory(history: unknown) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-12)
    .filter(
      (item: any) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0,
    )
    .map((item: any) => ({
      role: item.role as 'user' | 'model',
      parts: [{ text: item.text.slice(0, 4000) }],
    }));
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use('/api/ai', express.json({ limit: '24mb' }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'human-map' });
  });

  app.get('/api/auth/status', (_req, res) => {
    res.json({
      supabaseConfigured: isServerSupabaseConfigured(),
    });
  });

  app.get('/api/ai/status', (_req, res) => {
    res.json({
      configured: Boolean(getGeminiClient()),
      model: AI_MODEL_ID,
    });
  });

  app.post('/api/ai/chat/stream', async (req, res) => {
    const rate = checkAiRateLimit(req);
    if (!rate.allowed) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: `Too many requests. Please wait ${rate.retryAfterSec}s before sending another message.`,
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'AI_KEY_MISSING',
        message: 'GEMINI_API_KEY is not configured in Settings > Secrets. Add your key there to activate live AI responses.',
      });
    }

    const {
      message = '',
      history = [],
      attachments = [],
      personalization = {},
      activePath = '/',
    } = req.body || {};

    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 8000) : '';
    const rawAttachments = Array.isArray(attachments) ? attachments : [];

    if (rawAttachments.length > MAX_ATTACHMENTS_PER_REQ) {
      return res.status(400).json({
        error: 'TOO_MANY_ATTACHMENTS',
        message: `You can attach up to ${MAX_ATTACHMENTS_PER_REQ} files per message.`,
      });
    }

    const userParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    for (const att of rawAttachments) {
      if (!att || typeof att !== 'object') {
        return res.status(400).json({ error: 'INVALID_ATTACHMENT', message: 'Invalid attachment format.' });
      }
      const mimeType = typeof att.mimeType === 'string' ? att.mimeType.trim().toLowerCase() : '';
      const rawName = typeof att.name === 'string' ? att.name : 'attachment';
      const name =
        rawName.replace(/[\x00-\x1f\x7f`]+/g, ' ').trim().slice(0, 120) || 'attachment';
      const base64Data = typeof att.base64Data === 'string' ? att.base64Data.replace(/\s+/g, '') : '';

      if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
        return res.status(400).json({
          error: 'UNSUPPORTED_FILE_TYPE',
          message: `Unsupported file type for "${name}". Allowed: PNG, JPEG, WEBP, GIF, PDF, TXT, MD, CSV, JSON.`,
        });
      }
      if (!base64Data || !/^[A-Za-z0-9+/=]+$/.test(base64Data)) {
        return res.status(400).json({
          error: 'INVALID_ATTACHMENT_DATA',
          message: `Invalid encoded content in "${name}".`,
        });
      }
      const decodedBytes = Buffer.byteLength(base64Data, 'base64');
      if (decodedBytes <= 0 || decodedBytes > MAX_ATTACHMENT_BYTES) {
        return res.status(400).json({
          error: 'FILE_TOO_LARGE',
          message: `"${name}" exceeds the 4 MB attachment size limit.`,
        });
      }

      if (TEXT_ATTACHMENT_MIMES.has(mimeType)) {
        const textContent = Buffer.from(base64Data, 'base64').toString('utf8').slice(0, 24000);
        const maxBacktickRun = (textContent.match(/`{3,}/g) || []).reduce(
          (maxLen, run) => Math.max(maxLen, run.length),
          2,
        );
        const fence = '`'.repeat(maxBacktickRun + 1);
        userParts.push({
          text: `\n[Attached file: ${name} (${mimeType})]\n${fence}\n${textContent}\n${fence}`,
        });
      } else {
        userParts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }
    }

    if (!cleanMessage && userParts.length === 0) {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Please enter a message or attach a supported file.',
      });
    }

    userParts.push({
      text: cleanMessage || 'Please analyze the attached file(s) clearly and connect insights to human anatomy or medical study where applicable.',
    });

    const p = personalization && typeof personalization === 'object' ? personalization : {};
    const answerLength =
      p.answerLength === 'concise' || p.answerLength === 'comprehensive' ? p.answerLength : 'balanced';
    const studyDepth = p.studyDepth === 'mbbs' ? 'mbbs' : 'standard';

    const systemInstruction = buildAssistantSystemInstruction({
      language: typeof p.language === 'string' ? p.language : 'English',
      answerLength,
      studyDepth,
      userName: typeof p.userName === 'string' ? p.userName : '',
      activePath: typeof activePath === 'string' ? activePath : '/',
      customInstructions: typeof p.customInstructions === 'string' ? p.customInstructions : '',
    });

    const contents = [
      ...buildSafeHistory(history),
      {
        role: 'user' as const,
        parts: userParts,
      },
    ];

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    const abortController = new AbortController();
    let clientDisconnected = false;

    res.on('close', () => {
      if (!res.writableEnded && !res.writableFinished) {
        clientDisconnected = true;
        abortController.abort();
      }
    });

    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, 55_000);

    const writeEvent = (payload: Record<string, unknown>) => {
      if (clientDisconnected || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const thinkingLevel =
        answerLength === 'comprehensive' || studyDepth === 'mbbs' || rawAttachments.length > 0
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW;

      const attempts: Array<{ model: string; level: ThinkingLevel; delayMs: number }> = [
        { model: AI_MODEL_ID, level: thinkingLevel, delayMs: 0 },
        { model: AI_MODEL_ID, level: thinkingLevel, delayMs: 550 },
        { model: AI_FALLBACK_MODEL_ID, level: ThinkingLevel.LOW, delayMs: 900 },
      ];

      let emittedAnyText = false;
      let usedModel = AI_MODEL_ID;
      let lastError: any = null;

      for (let i = 0; i < attempts.length; i++) {
        if (clientDisconnected || abortController.signal.aborted) break;
        const attempt = attempts[i];
        if (attempt.delayMs > 0) {
          await waitAbortable(attempt.delayMs, abortController.signal);
        }
        try {
          usedModel = attempt.model;
          const stream = await ai.models.generateContentStream({
            model: attempt.model,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: attempt.level },
              abortSignal: abortController.signal,
            },
          });

          for await (const chunk of stream) {
            if (clientDisconnected || abortController.signal.aborted) break;
            const deltaText = chunk?.text;
            if (deltaText) {
              emittedAnyText = true;
              writeEvent({ type: 'delta', text: deltaText });
            }
          }

          if (emittedAnyText || clientDisconnected || abortController.signal.aborted) {
            lastError = null;
            break;
          }
        } catch (err: any) {
          lastError = err;
          if (emittedAnyText || !isTransientGeminiError(err) || i === attempts.length - 1) {
            throw err;
          }
        }
      }

      if (lastError && !emittedAnyText) {
        throw lastError;
      }

      if (!clientDisconnected && !abortController.signal.aborted) {
        if (!emittedAnyText) {
          writeEvent({
            type: 'error',
            code: 'EMPTY_MODEL_RESPONSE',
            message: 'HUMAN MAP AI returned an empty response. Please try rephrasing or retry.',
          });
        } else {
          writeEvent({ type: 'done', model: usedModel });
        }
      }
    } catch (error: any) {
      if (!clientDisconnected) {
        if (abortController.signal.aborted) {
          writeEvent({
            type: 'error',
            code: 'REQUEST_ABORTED',
            message: 'Response generation was interrupted or timed out. Please retry.',
          });
        } else {
          console.error('Gemini Stream API error:', error);
          const mapped = mapGeminiErrorMessage(error);
          writeEvent({ type: 'error', code: mapped.code, message: mapped.message });
        }
      }
    } finally {
      clearTimeout(timeoutId);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/ai/tutor', async (req, res) => {
    const rate = checkAiRateLimit(req);
    if (!rate.allowed) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
    }

    try {
      const { message, history = [], level = 'standard', organContext = '' } = req.body || {};
      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Please enter a valid medical question.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI_KEY_MISSING',
          message: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
      }

      const systemInstruction = buildAssistantSystemInstruction({
        studyDepth: level === 'mbbs' ? 'mbbs' : 'standard',
        activePath: typeof organContext === 'string' ? organContext : '/',
      });

      const contents = [
        ...buildSafeHistory(history),
        {
          role: 'user' as const,
          parts: [{ text: message.trim().slice(0, 4000) }],
        },
      ];

      const tutorAttempts = [
        { model: AI_MODEL_ID, delayMs: 0 },
        { model: AI_MODEL_ID, delayMs: 500 },
        { model: AI_FALLBACK_MODEL_ID, delayMs: 800 },
      ];

      let response: any = null;
      let usedModel = AI_MODEL_ID;
      for (let i = 0; i < tutorAttempts.length; i++) {
        if (tutorAttempts[i].delayMs > 0) {
          await waitAbortable(tutorAttempts[i].delayMs);
        }
        try {
          usedModel = tutorAttempts[i].model;
          response = await ai.models.generateContent({
            model: usedModel,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          break;
        } catch (err: any) {
          if (!isTransientGeminiError(err) || i === tutorAttempts.length - 1) {
            throw err;
          }
        }
      }

      const replyText = response?.text || 'I could not generate a response for that query. Please try rephrasing.';
      res.json({
        reply: replyText,
        model: usedModel,
      });
    } catch (error: any) {
      console.error('Gemini API error:', error);
      const mapped = mapGeminiErrorMessage(error);
      res.status(mapped.status).json({
        error: mapped.code,
        message: mapped.message,
      });
    }
  });

  app.get('/api/public/content', async (_req, res) => {
    try {
      const [settingsRows, contentRows] = await Promise.all([
        getAllSiteSettings(),
        getAllCustomContent(),
      ]);

      const settings: Record<string, unknown> = {};
      for (const row of settingsRows) {
        try {
          settings[row.key] = JSON.parse(row.valueJson);
        } catch {
          settings[row.key] = row.valueJson;
        }
      }

      const customContent = contentRows.map((row) => {
        let data: unknown = {};
        try {
          data = JSON.parse(row.dataJson);
        } catch {
          data = {};
        }
        return {
          id: row.id,
          contentType: row.contentType,
          slug: row.slug,
          title: row.title,
          data,
          updatedAt: row.updatedAt,
        };
      });

      res.json({ settings, customContent });
    } catch (error: any) {
      console.error('Failed to load public content:', error);
      res.status(500).json({ error: 'Failed to load site content' });
    }
  });

  app.get('/api/user/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const profile = await getUserProfile(req.dbUser.id);
      res.json({
        user: {
          uid: req.dbUser.uid,
          email: req.dbUser.email,
          displayName: req.dbUser.displayName,
          role: req.dbUser.role,
          provider: req.authProvider || 'firebase',
          createdAt: req.dbUser.createdAt || null,
        },
        profile,
      });
    } catch (error: any) {
      console.error('GET /api/user/profile error:', error);
      res.status(500).json({ error: 'Failed to load profile' });
    }
  });

  const VALID_THEME_MODES = new Set(['dark', 'light']);
  const VALID_COLOR_THEMES = new Set(['obsidian', 'midnight', 'emerald', 'clinical']);
  const VALID_FONT_SIZES = new Set(['sm', 'base', 'lg']);
  const PROFILE_JSON_FIELDS = [
    'bookmarksJson',
    'recentOrgansJson',
    'searchHistoryJson',
    'habitsProgressJson',
    'academyProgressJson',
    'quizScoresJson',
  ] as const;

  app.put('/api/user/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rate = checkMutationRateLimit(req);
      if (!rate.allowed) {
        return res.status(429).json({
          error: 'RATE_LIMITED',
          message: `Too many requests. Please wait ${rate.retryAfterSec}s and try again.`,
        });
      }
      if (!req.dbUser) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const body = req.body || {};
      const patch: Record<string, string> = {};

      if (body.themeMode !== undefined) {
        if (typeof body.themeMode !== 'string' || !VALID_THEME_MODES.has(body.themeMode)) {
          return res.status(400).json({ error: 'Invalid themeMode' });
        }
        patch.themeMode = body.themeMode;
      }
      if (body.colorTheme !== undefined) {
        if (typeof body.colorTheme !== 'string' || !VALID_COLOR_THEMES.has(body.colorTheme)) {
          return res.status(400).json({ error: 'Invalid colorTheme' });
        }
        patch.colorTheme = body.colorTheme;
      }
      if (body.fontSize !== undefined) {
        if (typeof body.fontSize !== 'string' || !VALID_FONT_SIZES.has(body.fontSize)) {
          return res.status(400).json({ error: 'Invalid fontSize' });
        }
        patch.fontSize = body.fontSize;
      }
      if (body.accentColor !== undefined) {
        if (typeof body.accentColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(body.accentColor)) {
          return res.status(400).json({ error: 'Invalid accentColor' });
        }
        patch.accentColor = body.accentColor;
      }

      for (const field of PROFILE_JSON_FIELDS) {
        if (body[field] !== undefined) {
          if (typeof body[field] !== 'string' || body[field].length > 100000) {
            return res.status(400).json({ error: `Invalid ${field}` });
          }
          try {
            const parsed = JSON.parse(body[field]);
            if (typeof parsed !== 'object' || parsed === null) {
              return res.status(400).json({ error: `Invalid ${field} structure` });
            }
          } catch {
            return res.status(400).json({ error: `Malformed JSON in ${field}` });
          }
          patch[field] = body[field];
        }
      }

      const updated = await upsertUserProfile(req.dbUser.id, patch);
      res.json({ profile: updated });
    } catch (error: any) {
      console.error('PUT /api/user/profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  app.get('/api/account/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const profile = await getUserProfile(req.dbUser.id);
      res.json({
        user: {
          uid: req.dbUser.uid,
          email: req.dbUser.email,
          displayName: req.dbUser.displayName,
          role: req.dbUser.role,
          provider: req.authProvider || 'firebase',
          createdAt: req.dbUser.createdAt || null,
        },
        profile,
      });
    } catch (error: any) {
      console.error('GET /api/account/profile error:', error);
      res.status(500).json({ error: 'Failed to load account profile' });
    }
  });

  app.put('/api/account/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rate = checkMutationRateLimit(req);
      if (!rate.allowed) {
        return res.status(429).json({
          error: 'RATE_LIMITED',
          message: `Too many requests. Please wait ${rate.retryAfterSec}s and try again.`,
        });
      }
      if (!req.dbUser) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const { fullName } = req.body || {};
      if (typeof fullName !== 'string') {
        return res.status(400).json({ error: 'Full name is required.' });
      }
      const cleanName = fullName.trim();
      if (cleanName.length < 2 || cleanName.length > 100) {
        return res.status(400).json({
          error: 'Full name must be between 2 and 100 characters.',
        });
      }
      const updated = await updateUserDisplayName(req.dbUser.id, cleanName);
      res.json({
        user: updated
          ? {
              uid: updated.uid,
              email: updated.email,
              displayName: updated.displayName,
              role: updated.role,
              provider: req.authProvider || 'firebase',
              createdAt: updated.createdAt || null,
            }
          : null,
      });
    } catch (error: any) {
      console.error('PUT /api/account/profile error:', error);
      res.status(500).json({ error: 'Failed to update account profile' });
    }
  });

  app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { key, value } = req.body || {};
      const cleanKey = typeof key === 'string' ? key.trim() : '';
      if (!cleanKey || !/^[A-Za-z0-9._-]{1,80}$/.test(cleanKey)) {
        return res.status(400).json({ error: 'Invalid setting key' });
      }
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return res.status(400).json({ error: 'Setting value must be a JSON object' });
      }

      const safeValue: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        safeValue[k] = v;
      }

      if (cleanKey === 'homepage') {
        for (const textField of ['headline', 'subtitle', 'announcement']) {
          if (safeValue[textField] !== undefined && typeof safeValue[textField] !== 'string') {
            return res.status(400).json({ error: `homepage.${textField} must be a string` });
          }
          if (typeof safeValue[textField] === 'string') {
            safeValue[textField] = (safeValue[textField] as string).slice(0, 500);
          }
        }
      } else if (cleanKey === 'dailyFact') {
        if (safeValue.text !== undefined && typeof safeValue.text !== 'string') {
          return res.status(400).json({ error: 'dailyFact.text must be a string' });
        }
        if (typeof safeValue.text === 'string') {
          safeValue.text = safeValue.text.slice(0, 1000);
        }
      }

      const valueJson = JSON.stringify(safeValue);
      if (valueJson.length > 50_000) {
        return res.status(400).json({ error: 'Setting payload exceeds size limit' });
      }
      const saved = await upsertSiteSetting(
        cleanKey,
        valueJson,
        req.dbUser?.email || 'admin',
      );
      res.json({ setting: saved });
    } catch (error: any) {
      console.error('PUT /api/admin/settings error:', error);
      res.status(500).json({ error: 'Failed to save setting' });
    }
  });

  const ALLOWED_CONTENT_TYPES = new Set(['article', 'video', 'organ_override', 'image']);
  const CMS_TEXT_FIELDS = new Set([
    'summary',
    'description',
    'category',
    'tagline',
    'introduction',
    'channel',
    'duration',
    'youtubeId',
  ]);
  const CMS_STRING_ARRAY_FIELDS = new Set(['relatedOrgans', 'extraFacts']);

  app.post('/api/admin/content', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { contentType, slug, title, data } = req.body || {};
      if (
        typeof contentType !== 'string' ||
        typeof slug !== 'string' ||
        typeof title !== 'string' ||
        !slug.trim() ||
        !title.trim()
      ) {
        return res.status(400).json({ error: 'contentType, slug, and title are required' });
      }
      const cleanType = contentType.trim();
      if (!ALLOWED_CONTENT_TYPES.has(cleanType)) {
        return res.status(400).json({ error: 'Invalid contentType' });
      }
      const cleanSlug = slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
      if (!cleanSlug || !/[a-z0-9]/.test(cleanSlug)) {
        return res.status(400).json({ error: 'Slug must include alphanumeric characters' });
      }
      const cleanTitle = title.trim().slice(0, 200);
      const safeData: Record<string, unknown> = {};
      if (data !== undefined && (data === null || typeof data !== 'object' || Array.isArray(data))) {
        return res.status(400).json({ error: 'Content data must be a JSON object' });
      }
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
          if (k === 'url' || k === 'imageUrl' || k === 'link' || k === 'href') {
            if (typeof v !== 'string') {
              return res.status(400).json({ error: `${k} must be a URL string` });
            }
            const trimmedUrl = v.trim();
            if (trimmedUrl && !/^(https?:\/\/|\/(?!\/))/i.test(trimmedUrl)) {
              return res.status(400).json({ error: `Invalid URL scheme in ${k}` });
            }
            safeData[k] = trimmedUrl;
            continue;
          }
          if (CMS_TEXT_FIELDS.has(k)) {
            if (typeof v !== 'string') {
              return res.status(400).json({ error: `${k} must be a string` });
            }
            safeData[k] = v.slice(0, 4000);
            continue;
          }
          if (CMS_STRING_ARRAY_FIELDS.has(k)) {
            if (!Array.isArray(v) || !v.every((item) => typeof item === 'string')) {
              return res.status(400).json({ error: `${k} must be an array of strings` });
            }
            safeData[k] = v.map((item) => item.trim().slice(0, 500)).filter(Boolean).slice(0, 50);
            continue;
          }
          safeData[k] = v;
        }
      }
      if (cleanType === 'video') {
        const rawYt = typeof safeData.youtubeId === 'string' ? safeData.youtubeId.trim() : '';
        const ytMatch =
          rawYt.match(/^[A-Za-z0-9_-]{11}$/)?.[0] ||
          rawYt.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/)?.[1] ||
          '';
        if (!ytMatch) {
          return res.status(400).json({ error: 'Valid 11-character YouTube video ID or URL is required' });
        }
        safeData.youtubeId = ytMatch;
      }
      const dataJson = JSON.stringify(safeData);
      if (dataJson.length > 100_000) {
        return res.status(400).json({ error: 'Content payload exceeds size limit' });
      }

      const saved = await upsertCustomContent({
        contentType: cleanType,
        slug: cleanSlug,
        title: cleanTitle,
        dataJson,
        createdBy: req.dbUser?.email || 'admin',
      });
      res.json({ content: saved });
    } catch (error: any) {
      console.error('POST /api/admin/content error:', error);
      res.status(500).json({ error: 'Failed to save content' });
    }
  });

  app.delete('/api/admin/content/:slug', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const slug = typeof req.params.slug === 'string' ? req.params.slug.trim() : '';
      if (!slug || !/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(slug)) {
        return res.status(400).json({ error: 'Invalid slug' });
      }
      const deletedRow = await deleteCustomContentBySlug(slug);
      if (!deletedRow) {
        return res.status(404).json({ error: 'Content entry not found' });
      }
      res.json({ deleted: true, slug });
    } catch (error: any) {
      console.error('DELETE /api/admin/content error:', error);
      res.status(500).json({ error: 'Failed to delete content' });
    }
  });

  app.use('/api', (err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!err) return next();
    if (err.type === 'entity.too.large') {
      return res.status(413).json({
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the maximum allowed size.',
      });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({
        error: 'INVALID_JSON',
        message: 'Malformed JSON request body.',
      });
    }
    console.error('Unhandled API error:', err);
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const repoArchivePath = path.resolve(
      __dirname,
      '.aistudio',
      'artifacts',
      'brain',
      '8de78781-41b7-4001-9b7d-e3cd4aa8709f',
      'human-map-bioverse-repo.zip',
    );
    app.get('/api/export-repo.zip', (_req, res) => {
      if (!fs.existsSync(repoArchivePath)) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Repository archive not found.' });
      }
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="human-map-bioverse-repo.zip"');
      res.setHeader('Cache-Control', 'no-store');
      return res.sendFile(repoArchivePath);
    });
  }

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUMAN MAP server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
