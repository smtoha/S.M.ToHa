import fs from 'fs';
import path from 'path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  type PortfolioAnalyticsState,
  createInitialAnalyticsState,
} from './analytics-store.js';
import {
  type CmsAuditLogState,
  createInitialAuditLogState,
} from './audit-log-store.js';

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PwaCacheRefreshEntry {
  id: string;
  cacheVersion: number;
  versionTag: string;
  triggeredAt: string;
  triggeredBy: string;
  reason: string;
}

export interface StoredPwaCacheState {
  cacheVersion: number;
  versionTag: string;
  lastForcedRefreshAt: string;
  triggeredBy: string;
  reason: string;
  refreshHistory: PwaCacheRefreshEntry[];
}

export interface StoredTestimonial {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  venture: string;
  category: string;
  rating: number;
  quote: string;
  beforeMetric: string;
  afterMetric: string;
  roiDelta: string;
  projectTag: string;
  projectUrl?: string;
  verified: boolean;
  submittedAt: string;
}

const LOCAL_FILES = {
  inquiries: '/tmp/portfolio-inquiries.json',
  siteConfig: '/tmp/portfolio-site-config.json',
  analytics: '/tmp/portfolio-analytics.json',
  auditLog: '/tmp/portfolio-audit-log.json',
  pwaCache: '/tmp/portfolio-pwa-cache.json',
  testimonials: '/tmp/portfolio-testimonials.json',
} as const;

const DEFAULT_ROW_ID = 'default';
const DEFAULT_UPLOAD_BUCKET = 'portfolio-uploads';

let cachedSupabaseClient: SupabaseClient | null = null;
let cachedSupabaseKeySignature = '';
let ensuredUploadBucket = false;

/** Check whether SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are configured. */
export function isSupabaseConfigured(): boolean {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return (
    url.length > 0 &&
    !url.includes('YOUR_PROJECT_REF') &&
    key.length > 0 &&
    !key.includes('MY_SUPABASE')
  );
}

/** Return a cached server-side Supabase admin client, or null if not configured. */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const signature = `${url}|${key}`;

  if (!cachedSupabaseClient || cachedSupabaseKeySignature !== signature) {
    cachedSupabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedSupabaseKeySignature = signature;
  }
  return cachedSupabaseClient;
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    }
  } catch {
    // Ignore local read errors
  }
  return fallback;
}

function writeJsonFile(filePath: string, value: unknown): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
  } catch {
    // Ignore write errors on read-only serverless filesystems
  }
}

function deleteFileSafe(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore unlink errors
  }
}

export function createDefaultPwaCacheState(): StoredPwaCacheState {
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
}

// Local in-memory mirrors keep dev/fallback fast when Supabase is not configured.
const memoryInquiries: StoredInquiry[] = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.inquiries, []);
  return Array.isArray(loaded) ? (loaded as StoredInquiry[]) : [];
})();

let memorySiteConfig: Record<string, unknown> | null = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.siteConfig, null);
  return loaded && typeof loaded === 'object' ? (loaded as Record<string, unknown>) : null;
})();

let memoryAnalytics: PortfolioAnalyticsState = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.analytics, null) as PortfolioAnalyticsState | null;
  return loaded && typeof loaded.totalPageViews === 'number'
    ? loaded
    : createInitialAnalyticsState();
})();

let memoryAuditLog: CmsAuditLogState = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.auditLog, null) as CmsAuditLogState | null;
  return loaded && Array.isArray(loaded.entries) ? loaded : createInitialAuditLogState();
})();

let memoryPwaCache: StoredPwaCacheState = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.pwaCache, null) as StoredPwaCacheState | null;
  return loaded && typeof loaded.cacheVersion === 'number'
    ? loaded
    : createDefaultPwaCacheState();
})();

const memoryTestimonials: StoredTestimonial[] = (() => {
  const loaded = readJsonFile<unknown>(LOCAL_FILES.testimonials, []);
  return Array.isArray(loaded) ? (loaded as StoredTestimonial[]) : [];
})();

async function readSingletonState<T>(
  table: string,
  column: 'config' | 'state',
  fallback: T
): Promise<T> {
  const client = getSupabaseClient();
  if (!client) return fallback;
  try {
    const { data, error } = await client
      .from(table)
      .select(column)
      .eq('id', DEFAULT_ROW_ID)
      .maybeSingle();
    if (error) {
      console.warn(`Supabase read warning (${table}):`, error.message);
      return fallback;
    }
    const row = data as Record<string, unknown> | null;
    if (row && row[column] !== undefined && row[column] !== null) {
      return row[column] as T;
    }
  } catch (err) {
    console.warn(`Supabase read exception (${table}):`, err);
  }
  return fallback;
}

async function writeSingletonState<T>(
  table: string,
  column: 'config' | 'state',
  value: T
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const { error } = await client.from(table).upsert(
      {
        id: DEFAULT_ROW_ID,
        [column]: value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      console.warn(`Supabase write warning (${table}):`, error.message);
    }
  } catch (err) {
    console.warn(`Supabase write exception (${table}):`, err);
  }
}

// --- Inquiries ---

export async function listInquiries(): Promise<StoredInquiry[]> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('portfolio_inquiries')
        .select('id, name, email, subject, message, created_at')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((row) => ({
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          subject: String(row.subject),
          message: String(row.message),
          createdAt: String(row.created_at),
        }));
      }
      if (error) console.warn('Supabase listInquiries warning:', error.message);
    } catch (err) {
      console.warn('Supabase listInquiries exception:', err);
    }
  }
  return memoryInquiries;
}

export async function createInquiry(entry: StoredInquiry): Promise<StoredInquiry[]> {
  memoryInquiries.unshift(entry);
  writeJsonFile(LOCAL_FILES.inquiries, memoryInquiries);

  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.from('portfolio_inquiries').insert({
        id: entry.id,
        name: entry.name,
        email: entry.email,
        subject: entry.subject,
        message: entry.message,
        created_at: entry.createdAt,
      });
      if (error) {
        console.warn('Supabase createInquiry warning:', error.message);
      } else {
        return listInquiries();
      }
    } catch (err) {
      console.warn('Supabase createInquiry exception:', err);
    }
  }
  return memoryInquiries;
}

export async function deleteInquiryById(
  targetId: string
): Promise<{ deleted: boolean; inquiries: StoredInquiry[] }> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('portfolio_inquiries')
        .delete()
        .eq('id', targetId)
        .select('id');
      if (!error) {
        const deleted = Array.isArray(data) && data.length > 0;
        if (deleted) {
          const idx = memoryInquiries.findIndex((item) => item.id === targetId);
          if (idx !== -1) memoryInquiries.splice(idx, 1);
          writeJsonFile(LOCAL_FILES.inquiries, memoryInquiries);
        }
        return { deleted, inquiries: await listInquiries() };
      }
      console.warn('Supabase deleteInquiryById warning:', error.message);
    } catch (err) {
      console.warn('Supabase deleteInquiryById exception:', err);
    }
  }

  const index = memoryInquiries.findIndex((item) => item.id === targetId);
  if (index === -1) {
    return { deleted: false, inquiries: memoryInquiries };
  }
  memoryInquiries.splice(index, 1);
  writeJsonFile(LOCAL_FILES.inquiries, memoryInquiries);
  return { deleted: true, inquiries: memoryInquiries };
}

// --- Site Config ---

export async function getSiteConfig(): Promise<Record<string, unknown> | null> {
  const config = await readSingletonState<Record<string, unknown> | null>(
    'portfolio_site_config',
    'config',
    memorySiteConfig
  );
  memorySiteConfig = config;
  return config;
}

export async function saveSiteConfig(
  config: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const next = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  memorySiteConfig = next;
  writeJsonFile(LOCAL_FILES.siteConfig, next);
  await writeSingletonState('portfolio_site_config', 'config', next);
  return next;
}

export async function resetSiteConfig(): Promise<void> {
  memorySiteConfig = null;
  deleteFileSafe(LOCAL_FILES.siteConfig);
  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client
        .from('portfolio_site_config')
        .delete()
        .eq('id', DEFAULT_ROW_ID);
      if (error) console.warn('Supabase resetSiteConfig warning:', error.message);
    } catch (err) {
      console.warn('Supabase resetSiteConfig exception:', err);
    }
  }
}

// --- Testimonials ---

export async function listStoredTestimonials(): Promise<StoredTestimonial[]> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('portfolio_testimonials')
        .select('data')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data
          .map((row) => row.data as StoredTestimonial)
          .filter((item) => item && typeof item.id === 'string');
      }
      if (error) console.warn('Supabase listStoredTestimonials warning:', error.message);
    } catch (err) {
      console.warn('Supabase listStoredTestimonials exception:', err);
    }
  }
  return memoryTestimonials;
}

export async function saveStoredTestimonial(entry: StoredTestimonial): Promise<StoredTestimonial> {
  const idx = memoryTestimonials.findIndex((item) => item.id === entry.id);
  if (idx >= 0) {
    memoryTestimonials[idx] = entry;
  } else {
    memoryTestimonials.unshift(entry);
  }
  writeJsonFile(LOCAL_FILES.testimonials, memoryTestimonials);

  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.from('portfolio_testimonials').upsert(
        {
          id: entry.id,
          data: entry,
          created_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) console.warn('Supabase saveStoredTestimonial warning:', error.message);
    } catch (err) {
      console.warn('Supabase saveStoredTestimonial exception:', err);
    }
  }
  return entry;
}

// --- Analytics ---

export async function getAnalyticsState(): Promise<PortfolioAnalyticsState> {
  const state = await readSingletonState<PortfolioAnalyticsState>(
    'portfolio_analytics',
    'state',
    memoryAnalytics
  );
  memoryAnalytics = state;
  return state;
}

export async function saveAnalyticsState(
  state: PortfolioAnalyticsState
): Promise<PortfolioAnalyticsState> {
  memoryAnalytics = state;
  writeJsonFile(LOCAL_FILES.analytics, state);
  await writeSingletonState('portfolio_analytics', 'state', state);
  return state;
}

// --- Audit Log ---

export async function getAuditLogState(): Promise<CmsAuditLogState> {
  const state = await readSingletonState<CmsAuditLogState>(
    'portfolio_audit_log',
    'state',
    memoryAuditLog
  );
  memoryAuditLog = state;
  return state;
}

export async function saveAuditLogState(state: CmsAuditLogState): Promise<CmsAuditLogState> {
  memoryAuditLog = state;
  writeJsonFile(LOCAL_FILES.auditLog, state);
  await writeSingletonState('portfolio_audit_log', 'state', state);
  return state;
}

// --- PWA Cache State ---

export async function getPwaCacheState(): Promise<StoredPwaCacheState> {
  const state = await readSingletonState<StoredPwaCacheState>(
    'portfolio_pwa_cache',
    'state',
    memoryPwaCache
  );
  memoryPwaCache = state;
  return state;
}

export async function savePwaCacheState(
  state: StoredPwaCacheState
): Promise<StoredPwaCacheState> {
  memoryPwaCache = state;
  writeJsonFile(LOCAL_FILES.pwaCache, state);
  await writeSingletonState('portfolio_pwa_cache', 'state', state);
  return state;
}

// --- CMS Media Uploads (Supabase Storage -> Local Disk -> Data URL fallback) ---

export async function uploadCmsAsset(params: {
  dataUrl: string;
  finalName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ url: string; storage: 'supabase' | 'local' | 'inline' }> {
  const client = getSupabaseClient();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || '').trim() || DEFAULT_UPLOAD_BUCKET;

  if (client) {
    try {
      if (!ensuredUploadBucket) {
        const { data: buckets } = await client.storage.listBuckets();
        const exists = Array.isArray(buckets) && buckets.some((b) => b.name === bucket);
        if (!exists) {
          await client.storage.createBucket(bucket, { public: true });
        }
        ensuredUploadBucket = true;
      }

      const objectPath = `cms/${params.finalName}`;
      const { error: uploadError } = await client.storage
        .from(bucket)
        .upload(objectPath, params.buffer, {
          contentType: params.mimeType,
          upsert: true,
        });

      if (!uploadError) {
        const { data: publicUrlData } = client.storage.from(bucket).getPublicUrl(objectPath);
        if (publicUrlData?.publicUrl) {
          return { url: publicUrlData.publicUrl, storage: 'supabase' };
        }
      } else {
        console.warn('Supabase storage upload warning:', uploadError.message);
      }
    } catch (err) {
      console.warn('Supabase storage upload exception:', err);
    }
  }

  try {
    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });
    const filePath = path.join(uploadsDir, params.finalName);
    fs.writeFileSync(filePath, params.buffer);
    return { url: `/uploads/${params.finalName}`, storage: 'local' };
  } catch {
    // Fallback to inline optimized data URL on read-only serverless runtimes
    return { url: params.dataUrl, storage: 'inline' };
  }
}
