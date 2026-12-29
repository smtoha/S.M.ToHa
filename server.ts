import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { siteMetadata } from './src/lib/site-data.js';
import { validateContactInput } from './src/lib/validators.js';
import type { GitHubActivityPayload, GitHubCommitsPayload } from './src/types/github.js';
import {
  createGitHubService,
  buildUnavailableActivityPayload,
  isValidGitHubUsername,
} from './src/lib/github-service.js';
import {
  type PortfolioAnalyticsState,
  type TelemetryEventType,
  createInitialAnalyticsState,
  recordTelemetryEventToState,
} from './src/lib/analytics-store.js';
import {
  DEFAULT_AUDIT_ACTOR,
  createInitialAuditLogState,
  appendAuditLogEntryToState,
} from './src/lib/audit-log-store.js';
import { DEMO_TESTIMONIAL_IDS } from './src/lib/conversion-hub.js';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';
import {
  type AssistantModelMode,
  MODEL_BY_MODE,
  type ChatTurn,
  type AgentAction,
  type DynamicPortfolioRuntimeContext,
  PORTFOLIO_AGENT_TOOLS,
  buildPortfolioSystemInstruction,
  detectDeterministicAgentActions,
  detectSuggestedPages,
  buildCuratedGuideFallback,
} from './src/lib/assistant-guide.js';
import {
  isGroqConfigured,
  mapToolCallToAgentAction,
  runGroqAssistantChat,
} from './src/lib/groq-assistant.js';
import {
  type StoredInquiry,
  type PwaCacheRefreshEntry,
  type StoredPwaCacheState,
  type StoredTestimonial,
  createInquiry,
  deleteInquiryById,
  getAnalyticsState,
  getAuditLogState,
  getPwaCacheState,
  getSiteConfig,
  isSupabaseConfigured,
  listInquiries,
  listStoredTestimonials,
  resetSiteConfig,
  saveAnalyticsState,
  saveAuditLogState,
  savePwaCacheState,
  saveSiteConfig,
  saveStoredTestimonial,
  uploadCmsAsset,
} from './src/lib/supabase-store.js';

export type { StoredInquiry };

const PORT = Number(process.env.PORT) || 3000;

function isGeminiConfigured(): boolean {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  return apiKey.length > 0 && apiKey !== 'MY_GEMINI_API_KEY';
}

function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function asyncRoute(
  handler: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void>
): express.RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((err) => {
      console.error('Unhandled API error:', err);
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'Internal server error' });
      } else {
        next(err);
      }
    });
  };
}

interface CachedEntry<T> {
  payload: T;
  expiresAt: number;
}

const githubCache = new Map<string, CachedEntry<GitHubActivityPayload>>();
const githubCommitsCache = new Map<string, CachedEntry<GitHubCommitsPayload>>();

/**
 * GitHub settings come from the server environment only:
 *  - GITHUB_USERNAME: account shown on the site (defaults to the CMS value).
 *  - GITHUB_TOKEN: optional. Enables the real contribution calendar, a 60-second commit
 *    feed, and (for the token owner) private repositories in the admin import panel.
 *  - ADMIN_TOKEN: optional secret that the admin panel must send to list/import private repos.
 */
function getDefaultGitHubUsername(): string {
  const fromEnv = (process.env.GITHUB_USERNAME || '').trim();
  return isValidGitHubUsername(fromEnv) ? fromEnv : siteMetadata.githubUsername;
}

function getGitHubService() {
  return createGitHubService({
    token: process.env.GITHUB_TOKEN,
    apiRoot: process.env.GITHUB_API_URL,
  });
}

function resolveGitHubUsername(raw: unknown): string {
  const candidate = String(raw || '').trim();
  return isValidGitHubUsername(candidate) ? candidate : getDefaultGitHubUsername();
}

function timingSafeEqualString(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr);
  const b = Buffer.from(bStr);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Constant-time check of the x-admin-token header against ADMIN_TOKEN. */
function hasValidAdminToken(req: express.Request): boolean {
  const expected = (process.env.ADMIN_TOKEN || '').trim();
  if (!expected) return false;
  const provided = String(req.headers['x-admin-token'] || '').trim();
  return timingSafeEqualString(provided, expected);
}

/* ---------------- Admin sessions ----------------
 * The admin passcode lives only in the ADMIN_PASSCODE environment variable.
 * A correct passcode returns a signed session token (valid 12 hours). Every
 * private route below checks that token, so nobody can read inquiries or
 * change the site without the passcode.
 */
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function getAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function adminSessionKey(passcode: string): Buffer {
  return crypto.createHash('sha256').update(`admin-session:${passcode}`).digest();
}

function signAdminSession(expiresAt: number, passcode: string): string {
  return crypto.createHmac('sha256', adminSessionKey(passcode)).update(String(expiresAt)).digest('hex');
}

function createAdminSessionToken(passcode: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
  return { token: `${expiresAt}.${signAdminSession(expiresAt, passcode)}`, expiresAt };
}

function hasValidAdminSession(req: express.Request): boolean {
  const passcode = getAdminPasscode();
  if (!passcode) return false;
  const header = String(req.headers.authorization || '');
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  const [expRaw, signature] = token.split('.');
  const expiresAt = Number(expRaw);
  if (!signature || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  return timingSafeEqualString(signature, signAdminSession(expiresAt, passcode));
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (hasValidAdminSession(req)) {
    next();
    return;
  }
  res.status(401).json({ ok: false, error: 'Admin sign-in required.' });
}

function sanitizePublicSiteConfig(config: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!config || typeof config !== 'object') return config;
  const copy = { ...config };
  delete copy.adminPasscode;
  return copy;
}

function createRateLimiter(maxRequests: number, windowMs: number): express.RequestHandler {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req, res, next) => {
    const ip =
      String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    const entry = buckets.get(ip);
    if (!entry || entry.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }
    next();
  };
}

/** Create the Express app with all API routes (reused by both local dev/prod server and Vercel serverless). */
export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const publicWriteLimiter = createRateLimiter(25, 60_000);
  const authVerifyLimiter = createRateLimiter(12, 60_000);

  const uploadsStaticDir = path.resolve(process.cwd(), 'public', 'uploads');
  try {
    fs.mkdirSync(uploadsStaticDir, { recursive: true });
  } catch {
    // Ignore read-only filesystem errors (e.g., Vercel serverless runtime)
  }
  app.use('/uploads', express.static(uploadsStaticDir));

  // API: Service health & integration status (exposes boolean flags only, never secrets)
  app.get('/api/health', (_req, res) => {
    const groqConfigured = isGroqConfigured();
    const geminiConfigured = isGeminiConfigured();
    const providerPref = (process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
    const activeProvider =
      providerPref === 'gemini'
        ? geminiConfigured
          ? 'gemini'
          : groqConfigured
            ? 'groq'
            : 'curated-guide'
        : groqConfigured
          ? 'groq'
          : geminiConfigured
            ? 'gemini'
            : 'curated-guide';

    res.json({
      ok: true,
      ai: {
        groqConfigured,
        geminiConfigured,
        activeProvider,
      },
      supabase: {
        configured: isSupabaseConfigured(),
      },
    });
  });

  // API: GitHub profile, repositories and the real contribution calendar
  app.get('/api/github', async (req, res) => {
    const username = resolveGitHubUsername(req.query.username);
    const forceRefresh = req.query.refresh === '1';
    const now = Date.now();
    const cacheKey = username.toLowerCase();
    const cached = githubCache.get(cacheKey);
    if (!forceRefresh && cached && cached.expiresAt > now) {
      res.json(cached.payload);
      return;
    }

    const service = getGitHubService();
    const ttlMs = (service.hasToken ? 5 : 10) * 60 * 1000;
    let payload: GitHubActivityPayload;
    try {
      payload = await service.getActivity(username);
    } catch {
      payload = buildUnavailableActivityPayload(username);
    }

    // If GitHub is unreachable or rate-limited, keep serving the last real data we had
    if (payload.source === 'unavailable' && cached && cached.payload.source === 'live') {
      githubCache.set(cacheKey, { payload: cached.payload, expiresAt: now + 60 * 1000 });
      res.json(cached.payload);
      return;
    }

    githubCache.set(cacheKey, {
      payload,
      expiresAt: now + (payload.source === 'live' ? ttlMs : 60 * 1000),
    });
    res.json(payload);
  });

  // API: Latest commits (each with a direct github.com link) for the live commit feed
  app.get('/api/github/commits', async (req, res) => {
    const username = resolveGitHubUsername(req.query.username);
    const now = Date.now();
    const cacheKey = username.toLowerCase();
    const cached = githubCommitsCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      res.json(cached.payload);
      return;
    }

    const service = getGitHubService();
    let payload: GitHubCommitsPayload;
    try {
      payload = await service.getRecentCommits(username, 12);
    } catch {
      payload = {
        username,
        commits: [],
        source: 'unavailable',
        fetchedAt: new Date().toISOString(),
        refreshIntervalSec: 600,
      };
    }

    if (payload.source === 'unavailable' && cached && cached.payload.source === 'live') {
      githubCommitsCache.set(cacheKey, { payload: cached.payload, expiresAt: now + 60 * 1000 });
      res.json(cached.payload);
      return;
    }

    githubCommitsCache.set(cacheKey, {
      payload,
      expiresAt: now + (payload.source === 'live' ? payload.refreshIntervalSec * 1000 : 60 * 1000),
    });
    res.json(payload);
  });

  // API (admin): repositories available to import. Private ones need ADMIN_TOKEN + GITHUB_TOKEN.
  app.get('/api/github/repos', async (req, res) => {
    const username = resolveGitHubUsername(req.query.username);
    const includePrivate = hasValidAdminToken(req);
    try {
      const payload = await getGitHubService().listRepos(username, includePrivate);
      res.status(payload.source === 'live' ? 200 : 502).json({
        ...payload,
        privateUnlocked: includePrivate,
        serverHasToken: Boolean(process.env.GITHUB_TOKEN),
      });
    } catch {
      res.status(502).json({
        username,
        repos: [],
        includesPrivate: false,
        source: 'unavailable',
        error: 'GitHub request failed.',
      });
    }
  });

  // API (admin): build a portfolio project from one repository's real data
  app.get('/api/github/import', async (req, res) => {
    const username = resolveGitHubUsername(req.query.username);
    const repoInput = String(req.query.repo || '').trim();
    if (!repoInput || repoInput.length > 200) {
      res.status(400).json({ ok: false, error: 'Missing ?repo=owner/name' });
      return;
    }
    try {
      const result = await getGitHubService().importRepo(
        repoInput,
        username,
        hasValidAdminToken(req)
      );
      if (result.ok === false) {
        res.status(result.status).json({ ok: false, error: result.error });
        return;
      }
      res.json({ ok: true, project: result.project });
    } catch {
      res.status(502).json({ ok: false, error: 'GitHub request failed.' });
    }
  });

  // API: Contact Form Delivery (backed by Supabase when configured, /tmp fallback locally)
  app.post(
    '/api/contact',
    publicWriteLimiter,
    asyncRoute(async (req, res) => {
      const validation = validateContactInput(req.body || {});
      if (!validation.valid || !validation.sanitized) {
        res.status(400).json({
          ok: false,
          errors: validation.errors,
        });
        return;
      }

      const entry: StoredInquiry = {
        id: `inq_${Date.now().toString(36)}`,
        ...validation.sanitized,
        createdAt: new Date().toISOString(),
      };

      const allInquiries = await createInquiry(entry);
      res.status(201).json({
        ok: true,
        inquiry: entry,
        totalInquiries: allInquiries.length,
      });
    })
  );

  app.get(
    '/api/contact',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      const allInquiries = await listInquiries();
      res.json({
        ok: true,
        inquiries: allInquiries,
      });
    })
  );

  app.delete(
    '/api/contact/:id',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const targetId = String(req.params.id || '').trim();
      const result = await deleteInquiryById(targetId);
      if (!result.deleted) {
        res.status(404).json({ ok: false, error: 'Inquiry not found' });
        return;
      }
      res.json({ ok: true, inquiries: result.inquiries });
    })
  );

  // API: Client Testimonials & Endorsements
  app.get(
    '/api/testimonials',
    asyncRoute(async (_req, res) => {
      const [config, storedRows] = await Promise.all([
        getSiteConfig(),
        listStoredTestimonials(),
      ]);
      const cmsTestimonials =
        config && Array.isArray(config.testimonials)
          ? (config.testimonials as unknown[]).filter(
              (item) =>
                !item ||
                typeof item !== 'object' ||
                typeof (item as { id?: unknown }).id !== 'string' ||
                !DEMO_TESTIMONIAL_IDS.has((item as { id: string }).id)
            )
          : [];
      const seenIds = new Set(
        storedRows.map((item) => item.id).filter((id): id is string => typeof id === 'string')
      );
      const merged = [
        ...storedRows,
        ...cmsTestimonials.filter(
          (item) =>
            !item ||
            typeof item !== 'object' ||
            typeof (item as { id?: unknown }).id !== 'string' ||
            !seenIds.has((item as { id: string }).id)
        ),
      ];
      res.json({
        ok: true,
        testimonials: merged,
      });
    })
  );

  app.post(
    '/api/testimonials',
    publicWriteLimiter,
    asyncRoute(async (req, res) => {
      const body = req.body || {};
      const clientName = String(body.clientName || '').trim();
      const organization = String(body.organization || '').trim();
      const quote = String(body.quote || '').trim();
      if (!clientName || !organization || quote.length < 10) {
        res.status(400).json({ ok: false, error: 'Invalid testimonial submission' });
        return;
      }
      const entry: StoredTestimonial = {
        id: String(body.id || `proof-${Date.now().toString(36)}`),
        clientName,
        role: String(body.role || 'Engineering Partner').trim(),
        organization,
        venture: body.venture === 'BuildIoT BD' ? 'BuildIoT BD' : 'GiKPiK.tech',
        category: ['Web', 'AI', 'IoT', 'Research'].includes(body.category) ? body.category : 'Web',
        rating: Number(body.rating) >= 1 && Number(body.rating) <= 5 ? Number(body.rating) : 5,
        quote,
        beforeMetric: String(body.beforeMetric || 'Manual legacy process').trim(),
        afterMetric: String(body.afterMetric || 'Automated production system').trim(),
        roiDelta: String(body.roiDelta || 'Verified Production Impact').trim(),
        projectTag: String(body.projectTag || 'Engineering Sprint').trim(),
        projectUrl: typeof body.projectUrl === 'string' ? body.projectUrl.trim() : undefined,
        verified: true,
        submittedAt: new Date().toISOString().slice(0, 10),
      };
      await saveStoredTestimonial(entry);
      res.status(201).json({
        ok: true,
        testimonial: entry,
      });
    })
  );

  // API: Admin Passcode Verification (keeps passcode off public GET /api/site-config)
  app.post(
    '/api/admin/verify',
    authVerifyLimiter,
    asyncRoute(async (req, res) => {
      const provided = String(req.body?.passcode || '').trim();
      if (!provided) {
        res.status(400).json({ ok: false, error: 'Passcode is required.' });
        return;
      }
      const configuredPasscode = getAdminPasscode();
      if (!configuredPasscode) {
        res.status(503).json({
          ok: false,
          error: 'The admin passcode is not set on the server. Add ADMIN_PASSCODE to the hosting settings.',
        });
        return;
      }

      if (!timingSafeEqualString(provided, configuredPasscode)) {
        res.status(401).json({ ok: false, error: 'Incorrect passcode.' });
        return;
      }
      const session = createAdminSessionToken(configuredPasscode);
      res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    })
  );

  // API: Admin CMS Site Configuration Persistence
  app.get(
    '/api/site-config',
    asyncRoute(async (_req, res) => {
      const config = await getSiteConfig();
      res.json({
        ok: true,
        config: sanitizePublicSiteConfig(config),
      });
    })
  );

  app.put(
    '/api/site-config',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const incoming = req.body?.config;
      if (!incoming || typeof incoming !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid site configuration payload' });
        return;
      }
      const payload = { ...(incoming as Record<string, unknown>) };
      // The passcode lives in ADMIN_PASSCODE only, never in saved site content.
      delete payload.adminPasscode;
      const saved = await saveSiteConfig(payload);
      res.json({
        ok: true,
        config: sanitizePublicSiteConfig(saved),
      });
    })
  );

  app.post(
    '/api/site-config/reset',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      await resetSiteConfig();
      res.json({
        ok: true,
        config: null,
      });
    })
  );

  // API: Offline Management & Global Cache Refresh Broadcast for All Users
  app.get(
    '/api/pwa/cache-status',
    asyncRoute(async (_req, res) => {
      const status = await getPwaCacheState();
      res.json({
        ok: true,
        status,
      });
    })
  );

  app.post(
    '/api/pwa/force-refresh',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const current = await getPwaCacheState();
      const nextVersion = (current.cacheVersion || 1) + 1;
      const nowIso = new Date().toISOString();
      const versionTag = `v${nextVersion}.0-${Date.now().toString(36).slice(-5)}`;
      const triggeredBy =
        typeof req.body?.triggeredBy === 'string' && req.body.triggeredBy.trim()
          ? req.body.triggeredBy.trim()
          : 'S.M. Toha (Admin)';
      const reason =
        typeof req.body?.reason === 'string' && req.body.reason.trim()
          ? req.body.reason.trim()
          : 'Forced global offline cache refresh for all users';

      const entry: PwaCacheRefreshEntry = {
        id: `refresh-${Date.now().toString(36)}`,
        cacheVersion: nextVersion,
        versionTag,
        triggeredAt: nowIso,
        triggeredBy,
        reason,
      };

      const nextPwaState: StoredPwaCacheState = {
        cacheVersion: nextVersion,
        versionTag,
        lastForcedRefreshAt: nowIso,
        triggeredBy,
        reason,
        refreshHistory: [entry, ...(current.refreshHistory || [])].slice(0, 20),
      };

      await savePwaCacheState(nextPwaState);

      const currentAudit = await getAuditLogState();
      const nextAudit = appendAuditLogEntryToState(
        currentAudit,
        {
          action: 'UPDATE',
          section: 'Security & System',
          targetLabel: 'Global PWA Offline Cache',
          fieldPath: 'pwa.cacheVersion',
          summary: `Forced global PWA cache refresh (${versionTag}): ${reason}`,
          nextValue: versionTag,
        },
        DEFAULT_AUDIT_ACTOR
      );
      await saveAuditLogState(nextAudit);

      res.json({
        ok: true,
        status: nextPwaState,
      });
    })
  );

  // API: Portfolio Analytics & Telemetry
  app.get(
    '/api/analytics',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      const analytics = await getAnalyticsState();
      res.json({
        ok: true,
        analytics,
      });
    })
  );

  app.post(
    '/api/analytics/event',
    asyncRoute(async (req, res) => {
      const rawType = String(req.body?.type || '').trim() as TelemetryEventType;
      const validTypes: TelemetryEventType[] = [
        'page_view',
        'case_study_open',
        'arch_node_inspect',
        'repo_click',
      ];
      if (!validTypes.includes(rawType)) {
        res.status(400).json({ ok: false, error: 'Invalid telemetry event type' });
        return;
      }
      const targetId = String(req.body?.targetId || 'unknown').trim();
      const label = String(req.body?.label || targetId).trim();
      const detail = typeof req.body?.detail === 'string' ? req.body.detail.trim() : undefined;

      const currentAnalytics: PortfolioAnalyticsState = await getAnalyticsState();
      const updated = recordTelemetryEventToState(currentAnalytics, {
        type: rawType,
        targetId,
        label,
        detail,
      });
      await saveAnalyticsState(updated);

      res.json({
        ok: true,
        analytics: updated,
      });
    })
  );

  app.post(
    '/api/analytics/reset',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      const resetState = createInitialAnalyticsState();
      await saveAnalyticsState(resetState);
      res.json({
        ok: true,
        analytics: resetState,
      });
    })
  );

  // API: CMS Security & Change Audit Log
  app.get(
    '/api/cms/audit',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      const auditLog = await getAuditLogState();
      res.json({
        ok: true,
        auditLog,
      });
    })
  );

  app.post(
    '/api/cms/audit',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const mutation = req.body?.mutation;
      const actor = req.body?.actor || DEFAULT_AUDIT_ACTOR;
      if (!mutation || typeof mutation.summary !== 'string') {
        res.status(400).json({ ok: false, error: 'Invalid audit mutation payload' });
        return;
      }
      const currentAudit = await getAuditLogState();
      const updated = appendAuditLogEntryToState(currentAudit, mutation, actor);
      await saveAuditLogState(updated);
      res.json({
        ok: true,
        auditLog: updated,
      });
    })
  );

  app.post(
    '/api/cms/audit/reset',
    requireAdmin,
    asyncRoute(async (_req, res) => {
      const resetAudit = createInitialAuditLogState();
      await saveAuditLogState(resetAudit);
      res.json({
        ok: true,
        auditLog: resetAudit,
      });
    })
  );

  // API: Admin Image Upload Handler (Supabase Storage -> Local Disk -> Data URL fallback)
  app.post(
    '/api/cms/upload',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      const filename =
        typeof req.body?.filename === 'string' ? req.body.filename.trim() : 'upload.webp';
      if (!dataUrl.startsWith('data:image/')) {
        res.status(400).json({ ok: false, error: 'Invalid image data URL' });
        return;
      }
      const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (matches && matches[2]) {
        const rawSubtype = matches[1].toLowerCase();
        const ext =
          rawSubtype === 'jpeg' ? 'jpg' : rawSubtype.replace(/[^a-z0-9]/gi, '') || 'png';
        const mimeType = `image/${rawSubtype}`;
        const safeBase =
          filename
            .replace(/\.[^/.]+$/, '')
            .replace(/[^a-zA-Z0-9_-]/g, '-')
            .slice(0, 40) || 'asset';
        const finalName = `${safeBase}-${Date.now().toString(36)}.${ext}`;
        const result = await uploadCmsAsset({
          dataUrl,
          finalName,
          mimeType,
          buffer: Buffer.from(matches[2], 'base64'),
        });
        res.json({
          ok: true,
          url: result.url,
          storage: result.storage,
        });
        return;
      }
      res.json({
        ok: true,
        url: dataUrl,
        storage: 'inline',
      });
    })
  );

  app.get(
    '/api/socials',
    asyncRoute(async (_req, res) => {
      const config = await getSiteConfig();
      const meta = {
        ...siteMetadata,
        ...((config as Record<string, any> | null)?.siteMetadata || {}),
      };
      const cachedGithub = githubCache.get(String(meta.githubUsername || '').toLowerCase());
      // Only GitHub exposes a follower count we can verify; other platforms show no number.
      const ghFollowers =
        cachedGithub?.payload?.source === 'live' ? cachedGithub.payload.profile.followers : null;

      res.json({
        ok: true,
        socials: [
          {
            id: 'github',
            label: 'GitHub',
            url: meta.githubUrl,
            followers: ghFollowers ?? 0,
            formattedFollowers: ghFollowers === null ? '' : String(ghFollowers),
          },
          {
            id: 'linkedin',
            label: 'LinkedIn',
            url: meta.linkedinUrl,
            followers: 0,
            formattedFollowers: '',
          },
          {
            id: 'twitter',
            label: 'Twitter',
            url: meta.twitterUrl,
            followers: 0,
            formattedFollowers: '',
          },
        ],
      });
    })
  );

  // API: Multi-turn AI Assistant (Groq primary -> Gemini fallback -> curated guide)
  app.post(
    '/api/assistant/chat',
    publicWriteLimiter,
    asyncRoute(async (req, res) => {
      const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const mode: AssistantModelMode =
        req.body?.mode === 'fast' || req.body?.mode === 'complex' ? req.body.mode : 'general';
      const language: 'en' | 'bn' = req.body?.language === 'bn' ? 'bn' : 'en';
      const currentPage = typeof req.body?.currentPage === 'string' ? req.body.currentPage : 'home';
      const currentTheme = typeof req.body?.currentTheme === 'string' ? req.body.currentTheme : 'light';
      const rawHistory: ChatTurn[] = Array.isArray(req.body?.history) ? req.body.history : [];

      if (!rawMessage) {
        res.status(400).json({
          ok: false,
          error: 'Message is required.',
        });
        return;
      }

      const cmsObj = ((await getSiteConfig()) || {}) as Record<string, any>;
      const ghPayload = Array.from(githubCache.values())[0]?.payload;
      const runtimeContext: DynamicPortfolioRuntimeContext = {
        currentPage,
        currentTheme,
        history: rawHistory,
        liveProjects: Array.isArray(cmsObj.projects) ? cmsObj.projects : undefined,
        liveMetadata:
          cmsObj.siteMetadata && typeof cmsObj.siteMetadata === 'object'
            ? cmsObj.siteMetadata
            : undefined,
        githubStats: ghPayload
          ? {
              publicRepos: ghPayload.profile?.public_repos,
              followers: ghPayload.profile?.followers,
              totalStars: ghPayload.totalStars,
              topRepos: (ghPayload.topRepositories || []).slice(0, 5).map((r) => ({
                name: r.name,
                stars: r.stargazers_count,
                language: r.language,
                description: r.description,
              })),
            }
          : undefined,
      };

      const requestedModel = MODEL_BY_MODE[mode] || 'gemini-3.8-flash';
      const systemInstruction = buildPortfolioSystemInstruction(
        language,
        currentPage,
        currentTheme,
        runtimeContext
      );
      const deterministicActions = detectDeterministicAgentActions(rawMessage);

      const tryGroq = async (): Promise<boolean> => {
        const groqResult = await runGroqAssistantChat({
          mode,
          language,
          systemInstruction,
          history: rawHistory,
          message: rawMessage,
          liveProjects: runtimeContext.liveProjects,
        });
        if (!groqResult) return false;

        const mergedActions =
          groqResult.toolActions.length > 0 ? groqResult.toolActions : deterministicActions;
        runtimeContext.executedActions = mergedActions;

        const replyText =
          groqResult.replyText ||
          buildCuratedGuideFallback(rawMessage, language, runtimeContext);

        res.json({
          ok: true,
          reply: replyText,
          model: groqResult.modelUsed,
          modelUsed: groqResult.modelUsed,
          actions: mergedActions,
          agentActions: mergedActions,
          suggestedPages: detectSuggestedPages(rawMessage, replyText),
          source: 'groq',
        });
        return true;
      };

      const tryGemini = async (): Promise<boolean> => {
        const ai = getGeminiClient();
        if (!ai) return false;

        const formattedHistory = rawHistory
          .filter(
            (turn) =>
              turn &&
              (turn.role === 'user' || turn.role === 'model') &&
              typeof turn.text === 'string' &&
              turn.text.trim().length > 0
          )
          .slice(-16)
          .map((turn) => ({
            role: turn.role,
            parts: [{ text: turn.text.trim() }],
          }));

        const modelsToTry = Array.from(
          new Set([requestedModel, 'gemini-3.8-flash', 'gemini-flash-latest'])
        );

        for (const candidateModel of modelsToTry) {
          try {
            const chat = ai.chats.create({
              model: candidateModel,
              history: formattedHistory,
              config: {
                systemInstruction,
                tools: [{ functionDeclarations: PORTFOLIO_AGENT_TOOLS }],
              },
            });

            const response: GenerateContentResponse = await Promise.race([
              chat.sendMessage({
                message: rawMessage,
              }),
              new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('Gemini request timeout')), 6500)
              ),
            ]);

            const toolActions: AgentAction[] = [];
            const functionCalls = response.functionCalls;
            if (Array.isArray(functionCalls)) {
              for (const fc of functionCalls) {
                const action = mapToolCallToAgentAction(
                  fc.name || '',
                  (fc.args || {}) as Record<string, unknown>,
                  language,
                  runtimeContext.liveProjects
                );
                if (action) {
                  toolActions.push(action);
                }
              }
            }

            const mergedActions = toolActions.length > 0 ? toolActions : deterministicActions;
            runtimeContext.executedActions = mergedActions;

            const replyText =
              response.text?.trim() ||
              buildCuratedGuideFallback(rawMessage, language, runtimeContext);

            res.json({
              ok: true,
              reply: replyText,
              model: candidateModel,
              modelUsed: candidateModel,
              actions: mergedActions,
              agentActions: mergedActions,
              suggestedPages: detectSuggestedPages(rawMessage, replyText),
              source: 'gemini',
            });
            return true;
          } catch (err) {
            console.warn(`Gemini model ${candidateModel} call warning:`, err);
          }
        }
        return false;
      };

      const preferred = (process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
      const providers = preferred === 'gemini' ? [tryGemini, tryGroq] : [tryGroq, tryGemini];
      for (const invokeProvider of providers) {
        if (await invokeProvider()) {
          return;
        }
      }

      // Dynamic portfolio guide fallback if no AI key is configured or quota is reached
      runtimeContext.executedActions = deterministicActions;
      const fallbackReply = buildCuratedGuideFallback(rawMessage, language, runtimeContext);
      res.json({
        ok: true,
        reply: fallbackReply,
        model: requestedModel === 'gemini-4-argon' ? 'gemini-3.8-flash' : requestedModel,
        modelUsed: requestedModel === 'gemini-4-argon' ? 'gemini-3.8-flash' : requestedModel,
        actions: deterministicActions,
        agentActions: deterministicActions,
        suggestedPages: detectSuggestedPages(rawMessage, fallbackReply),
        source: 'curated-guide',
      });
    })
  );

  return app;
}

async function startServer() {
  const app = createApiApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`S.M. Toha Portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
