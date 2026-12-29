import { adminFetch } from './admin-session';
import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type CachedAssetCategory =
  | 'Page / Route'
  | 'API Snapshot'
  | 'Image & Media'
  | 'Script & Style'
  | 'Font'
  | 'Document / PDF';

export interface TrackedOfflinePage {
  id: string;
  path: string;
  title: string;
  description: string;
  cachedInStorage: boolean;
  appShellCovered: boolean;
  cacheBucket?: string;
}

export interface TrackedCachedAsset {
  url: string;
  pathname: string;
  label: string;
  category: CachedAssetCategory;
  cacheBucket: string;
  isCritical: boolean;
}

export interface GlobalCacheRefreshRecord {
  id: string;
  cacheVersion: number;
  versionTag: string;
  triggeredAt: string;
  triggeredBy: string;
  reason: string;
}

export interface ServerPwaCacheStatus {
  cacheVersion: number;
  versionTag: string;
  lastForcedRefreshAt: string;
  triggeredBy: string;
  reason: string;
  refreshHistory: GlobalCacheRefreshRecord[];
}

export interface PwaCacheDiagnostics {
  serviceWorkerSupported: boolean;
  serviceWorkerActive: boolean;
  cacheBucketCount: number;
  cachedUrlsCount: number;
  isStandalone: boolean;
  isOnline: boolean;
  cacheBucketNames: string[];
  offlinePages: TrackedOfflinePage[];
  cachedAssets: TrackedCachedAsset[];
  globalState: ServerPwaCacheStatus;
}

export const PORTFOLIO_OFFLINE_PAGES: Array<{
  id: string;
  path: string;
  title: string;
  description: string;
}> = [
  {
    id: 'home',
    path: '/',
    title: 'Home & Executive Overview',
    description: 'Hero showcase, featured systems, interactive sandboxes, testimonials & A4 resume.',
  },
  {
    id: 'about',
    path: '/about',
    title: 'About & Engineering Principles',
    description: 'Academic journey, systems philosophy, and GiKPiK.tech / BuildIoT BD overview.',
  },
  {
    id: 'projects',
    path: '/projects',
    title: 'Projects & Interactive Case Studies',
    description: 'Catalog of software, AI, compiler, and ESP32 IoT systems.',
  },
  {
    id: 'experience',
    path: '/experience',
    title: 'Experience & Delivery Workflow',
    description: 'Leadership timeline, research roles, and 4-phase engineering sprint workflow.',
  },
  {
    id: 'research',
    path: '/research',
    title: 'Research & GitHub Telemetry',
    description: 'NILM harmonic disaggregation, edge AI, and live/cached GitHub repositories.',
  },
  {
    id: 'resume',
    path: '/resume',
    title: 'A4 Resume & Printable Dossier',
    description: 'Formatted 1-page A4 resume viewer and downloadable PDF CV.',
  },
  {
    id: 'contact',
    path: '/contact',
    title: 'Contact & Project Scoper',
    description: 'Direct inquiry channels, 15-minute discovery call (.ics), and fast-lane links.',
  },
];

export const CRITICAL_OFFLINE_ASSET_PATHS: string[] = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/aistudio/image_b12b8459.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/files/sm-toha-cv.pdf',
  '/api/site-config',
  '/api/github',
  '/api/testimonials',
  '/api/socials',
];

const LOCAL_CACHE_VERSION_KEY = 'sm-toha-pwa-cache-version';
export const MANUAL_OFFLINE_CACHE_PREFIX = 'sm-toha-offline-cache-v';

export function createDefaultServerPwaCacheStatus(): ServerPwaCacheStatus {
  return {
    cacheVersion: 1,
    versionTag: 'v1.0-initial',
    lastForcedRefreshAt: '2026-11-05T11:00:00.000Z',
    triggeredBy: 'System Auto-Provision',
    reason: 'Initial Workbox & offline portfolio snapshot',
    refreshHistory: [
      {
        id: 'refresh-init',
        cacheVersion: 1,
        versionTag: 'v1.0-initial',
        triggeredAt: '2026-11-05T11:00:00.000Z',
        triggeredBy: 'System Auto-Provision',
        reason: 'Initial Workbox & offline portfolio snapshot',
      },
    ],
  };
}

/**
 * Pure helper to classify any cached URL into a human-readable category and label.
 */
export function classifyCachedAssetUrl(rawUrl: string): {
  pathname: string;
  label: string;
  category: CachedAssetCategory;
  isCritical: boolean;
} {
  let pathname = rawUrl;
  let host = '';
  try {
    const parsed = new URL(rawUrl, 'http://localhost:3000');
    pathname = parsed.pathname + (parsed.search || '');
    host = parsed.host;
  } catch {
    pathname = rawUrl;
  }

  const cleanPath = pathname.split('?')[0] || '/';
  const lower = cleanPath.toLowerCase();

  const isCritical =
    CRITICAL_OFFLINE_ASSET_PATHS.includes(cleanPath) ||
    PORTFOLIO_OFFLINE_PAGES.some((p) => p.path === cleanPath);

  if (
    host.includes('fonts.googleapis.com') ||
    host.includes('fonts.gstatic.com') ||
    /\.(woff2?|ttf|otf|eot)$/i.test(lower)
  ) {
    const seg = cleanPath.split('/').filter(Boolean).pop() || 'Google Web Font';
    return {
      pathname: host && !host.includes('localhost') ? `${host}${cleanPath}` : cleanPath,
      label: `Font · ${seg}`,
      category: 'Font',
      isCritical,
    };
  }

  if (lower.startsWith('/api/')) {
    return {
      pathname: cleanPath,
      label: `API Snapshot (${cleanPath})`,
      category: 'API Snapshot',
      isCritical: true,
    };
  }

  if (/\.(pdf)$/i.test(lower)) {
    const seg = cleanPath.split('/').filter(Boolean).pop() || 'Document.pdf';
    return {
      pathname: cleanPath,
      label: `PDF Dossier (${seg})`,
      category: 'Document / PDF',
      isCritical: true,
    };
  }

  if (/\.(png|jpe?g|webp|svg|gif|ico|avif)$/i.test(lower)) {
    const seg = cleanPath.split('/').filter(Boolean).pop() || cleanPath;
    return {
      pathname: cleanPath,
      label: `Image Asset (${seg})`,
      category: 'Image & Media',
      isCritical,
    };
  }

  if (
    /\.(js|mjs|ts|tsx|css|webmanifest|json)$/i.test(lower) ||
    lower.startsWith('/src/') ||
    lower.startsWith('/node_modules/') ||
    lower.startsWith('/@vite')
  ) {
    const seg = cleanPath.split('/').filter(Boolean).pop() || cleanPath;
    return {
      pathname: cleanPath,
      label: `Bundle / Manifest (${seg})`,
      category: 'Script & Style',
      isCritical,
    };
  }

  const matchedPage = PORTFOLIO_OFFLINE_PAGES.find((p) => p.path === cleanPath);
  if (matchedPage || cleanPath === '/index.html') {
    return {
      pathname: cleanPath,
      label: matchedPage ? `Page: ${matchedPage.title}` : 'SPA Entry Shell (/index.html)',
      category: 'Page / Route',
      isCritical: true,
    };
  }

  return {
    pathname: cleanPath,
    label: cleanPath,
    category: 'Page / Route',
    isCritical,
  };
}

/**
 * Pure helper to build the 7-page offline status matrix from a list of cached pathnames.
 */
export function buildOfflinePagesMatrix(
  cachedEntries: Array<{ pathname: string; cacheBucket: string }>,
  serviceWorkerActive: boolean
): TrackedOfflinePage[] {
  const hasRootOrIndex = cachedEntries.some(
    (e) => e.pathname === '/' || e.pathname === '/index.html'
  );
  const appShellCovered = serviceWorkerActive || hasRootOrIndex;

  return PORTFOLIO_OFFLINE_PAGES.map((page) => {
    const directHit = cachedEntries.find(
      (e) => e.pathname === page.path || (page.path === '/' && e.pathname === '/index.html')
    );
    return {
      id: page.id,
      path: page.path,
      title: page.title,
      description: page.description,
      cachedInStorage: Boolean(directHit),
      appShellCovered,
      cacheBucket: directHit?.cacheBucket || (appShellCovered ? 'SPA App-Shell Router' : undefined),
    };
  });
}

export async function fetchGlobalCacheState(): Promise<ServerPwaCacheStatus> {
  try {
    const res = await fetch('/api/pwa/cache-status');
    const data = await res.json();
    if (data?.ok && data.status) {
      return data.status as ServerPwaCacheStatus;
    }
  } catch {
    // Fallback when offline
  }
  return createDefaultServerPwaCacheStatus();
}

export async function warmCriticalOfflineCache(cacheVersion = 1): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  const bucketName = `${MANUAL_OFFLINE_CACHE_PREFIX}${cacheVersion}`;
  let warmedCount = 0;

  try {
    const cache = await window.caches.open(bucketName);
    const urlsToWarm = [
      ...PORTFOLIO_OFFLINE_PAGES.map((p) => p.path),
      ...CRITICAL_OFFLINE_ASSET_PATHS,
    ];
    const uniqueUrls = Array.from(new Set(urlsToWarm));

    await Promise.all(
      uniqueUrls.map(async (url) => {
        try {
          const response = await fetch(url, { cache: 'reload' });
          if (response.ok) {
            await cache.put(url, response.clone());
            warmedCount += 1;
          }
        } catch {
          // Ignore individual asset warm error when offline
        }
      })
    );
  } catch {
    // Ignore cache storage errors
  }

  return warmedCount;
}

export async function inspectPwaCacheDiagnostics(): Promise<PwaCacheDiagnostics> {
  const globalState = await fetchGlobalCacheState();

  if (typeof window === 'undefined') {
    return {
      serviceWorkerSupported: false,
      serviceWorkerActive: false,
      cacheBucketCount: 0,
      cachedUrlsCount: 0,
      isStandalone: false,
      isOnline: true,
      cacheBucketNames: [],
      offlinePages: buildOfflinePagesMatrix([], false),
      cachedAssets: [],
      globalState,
    };
  }

  const serviceWorkerSupported = 'serviceWorker' in navigator;
  let serviceWorkerActive = false;
  if (serviceWorkerSupported) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      serviceWorkerActive = regs.some((r) => Boolean(r.active || r.waiting || r.installing));
    } catch {
      serviceWorkerActive = false;
    }
  }

  let cacheBucketNames: string[] = [];
  const cachedAssets: TrackedCachedAsset[] = [];

  if ('caches' in window) {
    try {
      cacheBucketNames = await window.caches.keys();
      // If no cache buckets exist yet, warm the initial snapshot automatically so the inventory is populated
      if (cacheBucketNames.length === 0 && navigator.onLine) {
        await warmCriticalOfflineCache(globalState.cacheVersion);
        cacheBucketNames = await window.caches.keys();
      }

      for (const bucket of cacheBucketNames) {
        const cache = await window.caches.open(bucket);
        const reqs = await cache.keys();
        for (const req of reqs) {
          const classified = classifyCachedAssetUrl(req.url);
          cachedAssets.push({
            url: req.url,
            pathname: classified.pathname,
            label: classified.label,
            category: classified.category,
            cacheBucket: bucket,
            isCritical: classified.isCritical,
          });
        }
      }
    } catch {
      // Ignore cache API errors
    }
  }

  const dedupedAssetsMap = new Map<string, TrackedCachedAsset>();
  for (const item of cachedAssets) {
    const key = `${item.cacheBucket}::${item.pathname}`;
    if (!dedupedAssetsMap.has(key)) {
      dedupedAssetsMap.set(key, item);
    }
  }
  const uniqueAssets = Array.from(dedupedAssetsMap.values());

  const offlinePages = buildOfflinePagesMatrix(
    uniqueAssets.map((a) => ({ pathname: a.pathname, cacheBucket: a.cacheBucket })),
    serviceWorkerActive
  );

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

  return {
    serviceWorkerSupported,
    serviceWorkerActive,
    cacheBucketCount: cacheBucketNames.length,
    cachedUrlsCount: uniqueAssets.length,
    isStandalone,
    isOnline: navigator.onLine,
    cacheBucketNames,
    offlinePages,
    cachedAssets: uniqueAssets,
    globalState,
  };
}

export async function clearPwaCachesAndReload(reWarm = true, version = 1): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  try {
    const keys = await window.caches.keys();
    await Promise.all(keys.map((k) => window.caches.delete(k)));
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
    }
    if (reWarm && navigator.onLine) {
      await warmCriticalOfflineCache(version);
    }
    return keys.length;
  } catch {
    return 0;
  }
}

/**
 * Forces a global cache refresh for ALL portfolio users by bumping the server's
 * cacheVersion and immediately purging + re-warming local caches.
 */
export async function forceGlobalCacheRefreshForAllUsers(params?: {
  reason?: string;
  triggeredBy?: string;
}): Promise<{
  ok: boolean;
  status: ServerPwaCacheStatus;
  purgedBuckets: number;
  warmedAssets: number;
}> {
  let nextStatus = createDefaultServerPwaCacheStatus();
  try {
    const res = await adminFetch('/api/pwa/force-refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason:
          params?.reason?.trim() ||
          'Admin forced global cache invalidation & offline asset refresh for all users',
        triggeredBy: params?.triggeredBy || 'S.M. Toha (Admin)',
      }),
    });
    const data = await res.json();
    if (data?.ok && data.status) {
      nextStatus = data.status as ServerPwaCacheStatus;
    }
  } catch {
    // Fallback local increment if offline
    nextStatus = {
      ...nextStatus,
      cacheVersion: nextStatus.cacheVersion + 1,
      versionTag: `v1.${nextStatus.cacheVersion + 1}-local`,
      lastForcedRefreshAt: new Date().toISOString(),
    };
  }

  const purgedBuckets = await clearPwaCachesAndReload(false, nextStatus.cacheVersion);
  const warmedAssets = await warmCriticalOfflineCache(nextStatus.cacheVersion);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCAL_CACHE_VERSION_KEY, String(nextStatus.cacheVersion));
    } catch {
      // Ignore storage error
    }
    window.dispatchEvent(
      new CustomEvent('sm-toha-cache-refreshed', { detail: { status: nextStatus } })
    );
  }

  return {
    ok: true,
    status: nextStatus,
    purgedBuckets,
    warmedAssets,
  };
}

/**
 * Hook mounted in the root app that checks the server's global cacheVersion
 * and automatically purges + refreshes the client's offline cache whenever
 * the Admin triggers "Force Cache Refresh for All Users".
 */
export function useGlobalPwaCacheSync() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const syncCacheVersion = async () => {
      if (!navigator.onLine) return;
      try {
        const status = await fetchGlobalCacheState();
        if (cancelled) return;
        const storedRaw = window.localStorage.getItem(LOCAL_CACHE_VERSION_KEY);
        const storedVersion = storedRaw ? Number(storedRaw) : 0;

        if (storedVersion !== status.cacheVersion) {
          await clearPwaCachesAndReload(true, status.cacheVersion);
          window.localStorage.setItem(LOCAL_CACHE_VERSION_KEY, String(status.cacheVersion));
          window.dispatchEvent(
            new CustomEvent('sm-toha-cache-refreshed', { detail: { status } })
          );
        }
      } catch {
        // Ignore network errors
      }
    };

    syncCacheVersion();
    const handleFocus = () => syncCacheVersion();
    window.addEventListener('focus', handleFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleFocus);
    };
  }, []);
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent;
    const isIOSDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice && !isStandalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === 'accepted';
  }, [deferredPrompt]);

  return {
    canInstall: !!deferredPrompt,
    isInstalled,
    isIOS,
    triggerInstall,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleSimulateOffline = (e: Event) => {
      const custom = e as CustomEvent<{ offline?: boolean }>;
      if (typeof custom.detail?.offline === 'boolean') {
        setSimulatedOffline(custom.detail.offline);
      } else {
        setSimulatedOffline((prev) => !prev);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('sm-toha-simulate-offline', handleSimulateOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('sm-toha-simulate-offline', handleSimulateOffline);
    };
  }, []);

  return isOnline && !simulatedOffline;
}
