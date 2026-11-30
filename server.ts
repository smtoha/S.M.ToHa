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
  type CmsAuditLogState,
  DEFAULT_AUDIT_ACTOR,
  createInitialAuditLogState,
  appendAuditLogEntryToState,
} from './src/lib/audit-log-store.js';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';
import {
  type AssistantModelMode,
  MODEL_BY_MODE,
  type ChatTurn,
  type AgentAction,
  type SuggestedPageId,
  type DynamicPortfolioRuntimeContext,
  GIKPIK_PROJECT_BRIEFS,
  PORTFOLIO_AGENT_TOOLS,
  resolveProjectFromText,
  buildPortfolioSystemInstruction,
  detectDeterministicAgentActions,
  detectSuggestedPages,
  buildCuratedGuideFallback,
} from './src/lib/assistant-guide.js';

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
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

/** Constant-time check of the x-admin-token header against ADMIN_TOKEN. */
function hasValidAdminToken(req: express.Request): boolean {
  const expected = (process.env.ADMIN_TOKEN || '').trim();
  if (!expected) return false;
  const provided = String(req.headers['x-admin-token'] || '').trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

const INQUIRIES_FILE = '/tmp/portfolio-inquiries.json';
const SITE_CONFIG_FILE = '/tmp/portfolio-site-config.json';
const ANALYTICS_FILE = '/tmp/portfolio-analytics.json';
const AUDIT_LOG_FILE = '/tmp/portfolio-audit-log.json';
const PWA_CACHE_FILE = '/tmp/portfolio-pwa-cache.json';

interface PwaCacheRefreshEntry {
  id: string;
  cacheVersion: number;
  versionTag: string;
  triggeredAt: string;
  triggeredBy: string;
  reason: string;
}

interface StoredPwaCacheState {
  cacheVersion: number;
  versionTag: string;
  lastForcedRefreshAt: string;
  triggeredBy: string;
  reason: string;
  refreshHistory: PwaCacheRefreshEntry[];
}

const inquiries: StoredInquiry[] = (() => {
  try {
    if (fs.existsSync(INQUIRIES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore read errors
  }
  return [];
})();

let storedSiteConfig: Record<string, unknown> | null = (() => {
  try {
    if (fs.existsSync(SITE_CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SITE_CONFIG_FILE, 'utf-8'));
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore read errors
  }
  return null;
})();

let storedAnalytics: PortfolioAnalyticsState = (() => {
  try {
    if (fs.existsSync(ANALYTICS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ANALYTICS_FILE, 'utf-8'));
      if (parsed && typeof parsed.totalPageViews === 'number') {
        return parsed as PortfolioAnalyticsState;
      }
    }
  } catch {
    // Ignore read errors
  }
  return createInitialAnalyticsState();
})();

let storedAuditLog: CmsAuditLogState = (() => {
  try {
    if (fs.existsSync(AUDIT_LOG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUDIT_LOG_FILE, 'utf-8'));
      if (parsed && Array.isArray(parsed.entries)) {
        return parsed as CmsAuditLogState;
      }
    }
  } catch {
    // Ignore read errors
  }
  return createInitialAuditLogState();
})();

let storedPwaCacheState: StoredPwaCacheState = (() => {
  try {
    if (fs.existsSync(PWA_CACHE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(PWA_CACHE_FILE, 'utf-8'));
      if (parsed && typeof parsed.cacheVersion === 'number') {
        return parsed as StoredPwaCacheState;
      }
    }
  } catch {
    // Ignore read errors
  }
  const initialTime = new Date().toISOString();
  return {
    cacheVersion: 1,
    versionTag: 'v1.0-initial',
    lastForcedRefreshAt: initialTime,
    triggeredBy: 'System Auto-Provision',
    reason: 'Initial Workbox & offline portfolio snapshot',
    refreshHistory: [
      {
        id: 'refresh-init',
        cacheVersion: 1,
        versionTag: 'v1.0-initial',
        triggeredAt: initialTime,
        triggeredBy: 'System Auto-Provision',
        reason: 'Initial Workbox & offline portfolio snapshot',
      },
    ],
  };
})();

/** Create the Express app with all API routes (reused by both local dev/prod server and Vercel serverless). */
export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const uploadsStaticDir = path.resolve(process.cwd(), 'public', 'uploads');
  try {
    fs.mkdirSync(uploadsStaticDir, { recursive: true });
  } catch {
    // Ignore read-only filesystem errors (e.g., Vercel serverless runtime)
  }
  app.use('/uploads', express.static(uploadsStaticDir));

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

  // API: Contact Form Delivery
  app.post('/api/contact', (req, res) => {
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

    inquiries.unshift(entry);
    try {
      fs.writeFileSync('/tmp/portfolio-inquiries.json', JSON.stringify(inquiries, null, 2));
    } catch {
      // Ignore write errors in restricted environments
    }

    res.status(201).json({
      ok: true,
      inquiry: entry,
      totalInquiries: inquiries.length,
    });
  });

  app.get('/api/contact', (_req, res) => {
    res.json({
      ok: true,
      inquiries,
    });
  });

  app.delete('/api/contact/:id', (req, res) => {
    const targetId = String(req.params.id || '').trim();
    const index = inquiries.findIndex((item) => item.id === targetId);
    if (index === -1) {
      res.status(404).json({ ok: false, error: 'Inquiry not found' });
      return;
    }
    inquiries.splice(index, 1);
    try {
      fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries, null, 2));
    } catch {
      // Ignore write errors
    }
    res.json({ ok: true, inquiries });
  });

  // API: Client Testimonials & Endorsements
  app.get('/api/testimonials', (_req, res) => {
    const cmsTestimonials =
      storedSiteConfig && Array.isArray((storedSiteConfig as Record<string, unknown>).testimonials)
        ? ((storedSiteConfig as Record<string, unknown>).testimonials as unknown[])
        : [];
    res.json({
      ok: true,
      testimonials: cmsTestimonials,
    });
  });

  app.post('/api/testimonials', (req, res) => {
    const body = req.body || {};
    const clientName = String(body.clientName || '').trim();
    const organization = String(body.organization || '').trim();
    const quote = String(body.quote || '').trim();
    if (!clientName || !organization || quote.length < 10) {
      res.status(400).json({ ok: false, error: 'Invalid testimonial submission' });
      return;
    }
    const entry = {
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
    res.status(201).json({
      ok: true,
      testimonial: entry,
    });
  });

  // API: Admin CMS Site Configuration Persistence
  app.get('/api/site-config', (_req, res) => {
    res.json({
      ok: true,
      config: storedSiteConfig,
    });
  });

  app.put('/api/site-config', (req, res) => {
    const incoming = req.body?.config;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid site configuration payload' });
      return;
    }
    storedSiteConfig = {
      ...(incoming as Record<string, unknown>),
      updatedAt: new Date().toISOString(),
    };
    try {
      fs.writeFileSync(SITE_CONFIG_FILE, JSON.stringify(storedSiteConfig, null, 2));
    } catch {
      // Ignore write errors in restricted environments
    }
    res.json({
      ok: true,
      config: storedSiteConfig,
    });
  });

  app.post('/api/site-config/reset', (_req, res) => {
    storedSiteConfig = null;
    try {
      if (fs.existsSync(SITE_CONFIG_FILE)) {
        fs.unlinkSync(SITE_CONFIG_FILE);
      }
    } catch {
      // Ignore unlink errors
    }
    res.json({
      ok: true,
      config: null,
    });
  });

  // API: Offline Management & Global Cache Refresh Broadcast for All Users
  app.get('/api/pwa/cache-status', (_req, res) => {
    res.json({
      ok: true,
      status: storedPwaCacheState,
    });
  });

  app.post('/api/pwa/force-refresh', (req, res) => {
    const nextVersion = (storedPwaCacheState.cacheVersion || 1) + 1;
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

    storedPwaCacheState = {
      cacheVersion: nextVersion,
      versionTag,
      lastForcedRefreshAt: nowIso,
      triggeredBy,
      reason,
      refreshHistory: [entry, ...(storedPwaCacheState.refreshHistory || [])].slice(0, 20),
    };

    try {
      fs.writeFileSync(PWA_CACHE_FILE, JSON.stringify(storedPwaCacheState, null, 2));
    } catch {
      // Ignore write errors
    }

    storedAuditLog = appendAuditLogEntryToState(
      storedAuditLog,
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

    res.json({
      ok: true,
      status: storedPwaCacheState,
    });
  });

  // API: Portfolio Analytics & Telemetry
  app.get('/api/analytics', (_req, res) => {
    res.json({
      ok: true,
      analytics: storedAnalytics,
    });
  });

  app.post('/api/analytics/event', (req, res) => {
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

    storedAnalytics = recordTelemetryEventToState(storedAnalytics, {
      type: rawType,
      targetId,
      label,
      detail,
    });

    try {
      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(storedAnalytics, null, 2));
    } catch {
      // Ignore write errors
    }

    res.json({
      ok: true,
      analytics: storedAnalytics,
    });
  });

  app.post('/api/analytics/reset', (_req, res) => {
    storedAnalytics = createInitialAnalyticsState();
    try {
      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(storedAnalytics, null, 2));
    } catch {
      // Ignore write errors
    }
    res.json({
      ok: true,
      analytics: storedAnalytics,
    });
  });

  // API: CMS Security & Change Audit Log
  app.get('/api/cms/audit', (_req, res) => {
    res.json({
      ok: true,
      auditLog: storedAuditLog,
    });
  });

  app.post('/api/cms/audit', (req, res) => {
    const mutation = req.body?.mutation;
    const actor = req.body?.actor || DEFAULT_AUDIT_ACTOR;
    if (!mutation || typeof mutation.summary !== 'string') {
      res.status(400).json({ ok: false, error: 'Invalid audit mutation payload' });
      return;
    }
    storedAuditLog = appendAuditLogEntryToState(storedAuditLog, mutation, actor);
    try {
      fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify(storedAuditLog, null, 2));
    } catch {
      // Ignore write errors
    }
    res.json({
      ok: true,
      auditLog: storedAuditLog,
    });
  });

  app.post('/api/cms/audit/reset', (_req, res) => {
    storedAuditLog = createInitialAuditLogState();
    try {
      fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify(storedAuditLog, null, 2));
    } catch {
      // Ignore write errors
    }
    res.json({
      ok: true,
      auditLog: storedAuditLog,
    });
  });

  // API: Admin Image Upload Handler
  app.post('/api/cms/upload', (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const filename = typeof req.body?.filename === 'string' ? req.body.filename.trim() : 'upload.webp';
    if (!dataUrl.startsWith('data:image/')) {
      res.status(400).json({ ok: false, error: 'Invalid image data URL' });
      return;
    }
    try {
      const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (matches && matches[2]) {
        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1].replace(/[^a-z0-9]/gi, '') || 'png';
        const safeBase = filename
          .replace(/\.[^/.]+$/, '')
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 40) || 'asset';
        const finalName = `${safeBase}-${Date.now().toString(36)}.${ext}`;
        const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
        fs.mkdirSync(uploadsDir, { recursive: true });
        const filePath = path.join(uploadsDir, finalName);
        fs.writeFileSync(filePath, Buffer.from(matches[2], 'base64'));
        res.json({
          ok: true,
          url: `/uploads/${finalName}`,
        });
        return;
      }
    } catch {
      // Fallback to returning the optimized data URL directly
    }
    res.json({
      ok: true,
      url: dataUrl,
    });
  });

  app.get('/api/socials', (_req, res) => {
    const meta = {
      ...siteMetadata,
      ...((storedSiteConfig as Record<string, any> | null)?.siteMetadata || {}),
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
  });

  // API: Multi-turn Gemini AI Assistant for Newcomers & Interactive Agent
  app.post('/api/assistant/chat', async (req, res) => {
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

    const cmsObj = (storedSiteConfig || {}) as Record<string, any>;
    const ghPayload = Array.from(githubCache.values())[0]?.payload;
    const runtimeContext: DynamicPortfolioRuntimeContext = {
      currentPage,
      currentTheme,
      history: rawHistory,
      liveProjects: Array.isArray(cmsObj.projects) ? cmsObj.projects : undefined,
      liveMetadata: cmsObj.siteMetadata && typeof cmsObj.siteMetadata === 'object' ? cmsObj.siteMetadata : undefined,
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

    const ai = getGeminiClient();

    if (ai) {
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
              const args = (fc.args || {}) as Record<string, unknown>;
              if (fc.name === 'navigate_portfolio' && typeof args.page === 'string') {
                const page = args.page.toLowerCase() as SuggestedPageId;
                toolActions.push({
                  type: 'navigate',
                  page,
                  label: `Navigated to ${page.charAt(0).toUpperCase() + page.slice(1)} Page`,
                });
              } else if (fc.name === 'filter_projects') {
                const category = typeof args.category === 'string' ? args.category : 'All';
                const tag = typeof args.tag === 'string' ? args.tag : null;
                const searchQuery = typeof args.searchQuery === 'string' ? args.searchQuery : '';
                toolActions.push({
                  type: 'filter_projects',
                  category,
                  tag,
                  searchQuery,
                  label: tag
                    ? `Filtered Projects by Tag "${tag}"`
                    : searchQuery
                      ? `Searched Projects for "${searchQuery}"`
                      : `Filtered Projects (${category})`,
                });
              } else if (fc.name === 'open_project_case_study' && typeof args.projectId === 'string') {
                const matched = resolveProjectFromText(args.projectId, runtimeContext.liveProjects);
                const projId = matched?.id || args.projectId.toLowerCase();
                const projName = matched?.name || args.projectId;
                toolActions.push({
                  type: 'open_case_study',
                  projectId: projId,
                  projectName: projName,
                  label: `Opened "${projName}" Case Study & Architecture`,
                });
              } else if (fc.name === 'set_theme_mode' && typeof args.theme === 'string') {
                const themeVal =
                  args.theme === 'dark' || args.theme === 'light' ? args.theme : 'toggle';
                toolActions.push({
                  type: 'set_theme',
                  theme: themeVal,
                  label: `Switched Theme (${themeVal})`,
                });
              } else if (fc.name === 'set_language_mode' && typeof args.language === 'string') {
                const langVal = args.language === 'bn' ? 'bn' : 'en';
                toolActions.push({
                  type: 'set_language',
                  language: langVal,
                  label:
                    langVal === 'bn'
                      ? 'Switched Language to Bangla (বাংলা)'
                      : 'Switched Language to English',
                });
              } else if (fc.name === 'open_contact_modal') {
                toolActions.push({
                  type: 'open_contact',
                  label: 'Opened Direct Contact Modal',
                });
              } else if (fc.name === 'prefill_project_quote' && typeof args.packageId === 'string') {
                const pkgId = GIKPIK_PROJECT_BRIEFS[args.packageId] ? args.packageId : 'web-app';
                const brief = GIKPIK_PROJECT_BRIEFS[pkgId];
                toolActions.push({
                  type: 'prefill_gikpik_brief',
                  packageId: pkgId,
                  subject: brief.subject[language],
                  message: brief.message[language],
                  label: `Pre-filled ${brief.label[language]}`,
                });
              } else if (fc.name === 'start_interactive_tour') {
                toolActions.push({
                  type: 'start_tour',
                  label: 'Started 6-Step Interactive Portfolio Tour',
                });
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
          return;
        } catch (err) {
          console.warn(`Gemini model ${candidateModel} call warning:`, err);
        }
      }
    }

    // Dynamic portfolio guide fallback if API key is not configured or quota is reached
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
  });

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
