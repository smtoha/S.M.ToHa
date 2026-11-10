import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  WifiOff,
  CheckCircle2,
  Smartphone,
  Share,
  PlusSquare,
  X,
  RefreshCw,
  HardDrive,
  Sparkles,
  Globe,
  FileText,
  Database,
  Image as ImageIcon,
  Code2,
  Search,
  ShieldCheck,
  Clock,
  Zap,
} from 'lucide-react';
import {
  usePWAInstall,
  useOnlineStatus,
  useGlobalPwaCacheSync,
  inspectPwaCacheDiagnostics,
  forceGlobalCacheRefreshForAllUsers,
  warmCriticalOfflineCache,
  PwaCacheDiagnostics,
  CachedAssetCategory,
} from '../lib/pwa-utils';
import { useLanguage } from '../context/language-context';

interface PWAInstallButtonProps {
  variant?: 'header' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const { language } = useLanguage();
  const [showModal, setShowModal] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canInstall) {
      const accepted = await triggerInstall();
      if (!accepted) {
        setShowModal(true);
      }
      return;
    }
    setShowModal(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label={language === 'bn' ? 'অ্যাপ ইনস্টল করুন' : 'Install Portfolio App'}
          title={
            language === 'bn'
              ? 'অফলাইনে ব্যবহারের জন্য অ্যাপ হিসেবে ইনস্টল করুন'
              : 'Install S.M. Toha Portfolio as an offline-ready app'
          }
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#26211D] border border-[#E0D6C7] dark:border-[#383029] text-[11px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70] shrink-0" />
          <span className="hidden xl:inline">
            {language === 'bn' ? 'অ্যাপ ইনস্টল' : 'Install App'}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 text-[#D89D70] hover:text-[#F4EEE5] font-semibold transition-colors cursor-pointer"
        >
          <Smartphone className="w-3 h-3 text-[#D89D70]" />
          <span>{language === 'bn' ? 'অ্যাপ ইনস্টল (PWA)' : 'Install App (Offline PWA)'}</span>
        </button>
      )}

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171512]/75 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-[#FBF7F0] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] border border-[#DFD5C7] dark:border-[#342C25] rounded-2xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="SM Toha App Icon"
                  className="w-12 h-12 rounded-xl border border-[#D89D70]/50 object-cover shrink-0"
                />
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    OFFLINE-READY PORTFOLIO PWA
                  </span>
                  <h3
                    id="pwa-install-modal-title"
                    className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]"
                  >
                    {language === 'bn'
                      ? 'S.M. Toha অ্যাপ ইনস্টল করুন'
                      : 'Install S.M. Toha Portfolio App'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-[#171512] dark:text-[#F5EFE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#5A534A] dark:text-[#B8AFA4] leading-relaxed mb-4">
              {language === 'bn'
                ? 'ইন্টারনেট ছাড়াই প্রজেক্ট কেস স্টাডি, রিজিউমি এবং স্যান্ডবক্স ব্রাউজ করতে আপনার ডিভাইসে ইনস্টল করুন।'
                : 'Install this portfolio on your home screen or desktop for instant standalone launch and full offline access to projects, case studies, and the A4 Resume viewer.'}
            </p>

            {canInstall ? (
              <button
                type="button"
                onClick={async () => {
                  await triggerInstall();
                  setShowModal(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {language === 'bn' ? 'এখনই ইনস্টল করুন' : 'Install Standalone App Now'}
                </span>
              </button>
            ) : isIOS ? (
              <div className="p-4 rounded-xl bg-[#F4EEE5] dark:bg-[#241F1B] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5 text-xs">
                <div className="font-bold text-[#6E452F] dark:text-[#D89D70]">
                  iOS / Safari Installation Steps:
                </div>
                <div className="flex items-center gap-2 text-[#3E3933] dark:text-[#D6CCC0]">
                  <Share className="w-4 h-4 text-[#B86B35] shrink-0" />
                  <span>
                    1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#3E3933] dark:text-[#D6CCC0]">
                  <PlusSquare className="w-4 h-4 text-[#B86B35] shrink-0" />
                  <span>
                    2. Scroll down and select <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F4EEE5] dark:bg-[#241F1B] border border-[#E2D8C8] dark:border-[#342C25] space-y-2 text-xs text-[#3E3933] dark:text-[#D6CCC0]">
                <div className="font-bold text-[#6E452F] dark:text-[#D89D70]">
                  Desktop / Mobile Browser Installation:
                </div>
                <p>
                  Click the <strong>Install App</strong> icon in your browser&apos;s address bar
                  (Chrome / Edge / Brave) or open the browser menu and select{' '}
                  <strong>Install S.M. Toha Portfolio</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  useGlobalPwaCacheSync();
  const isOnline = useOnlineStatus();
  const { language } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#B86B35] text-[#FBF7F0] text-xs font-bold py-2 px-4 flex items-center justify-center gap-2 shadow-sm z-50"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {language === 'bn'
          ? 'অফলাইন মোড — ক্যাশ করা পোর্টফোলিও ও রিজিউমি দেখছেন। সংযোগ ফিরলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।'
          : 'You are currently offline — Viewing cached portfolio & A4 resume. Live updates will resume when reconnected.'}
      </span>
      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent('sm-toha-simulate-offline', { detail: { offline: false } })
          )
        }
        className="ml-2 px-2 py-0.5 rounded bg-[#171512]/25 hover:bg-[#171512]/40 text-[10px] uppercase tracking-wider cursor-pointer"
      >
        {language === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
      </button>
    </div>
  );
};

interface AdminPwaStatusCardProps {
  onShowToast?: (msg: string) => void;
}

const ASSET_CATEGORIES: Array<'All' | CachedAssetCategory> = [
  'All',
  'Page / Route',
  'API Snapshot',
  'Image & Media',
  'Document / PDF',
  'Script & Style',
  'Font',
];

export const AdminPwaStatusCard: React.FC<AdminPwaStatusCardProps> = ({ onShowToast }) => {
  const [diag, setDiag] = useState<PwaCacheDiagnostics | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [forcingGlobalRefresh, setForcingGlobalRefresh] = useState(false);
  const [warmingCache, setWarmingCache] = useState(false);
  const [broadcastReason, setBroadcastReason] = useState(
    'Updated portfolio projects, testimonials & printable A4 resume snapshot'
  );
  const [selectedAssetCategory, setSelectedAssetCategory] = useState<
    'All' | CachedAssetCategory
  >('All');
  const [assetSearch, setAssetSearch] = useState('');
  const isOnline = useOnlineStatus();

  const loadDiagnostics = async () => {
    setRefreshing(true);
    const res = await inspectPwaCacheDiagnostics();
    setDiag(res);
    setRefreshing(false);
  };

  useEffect(() => {
    loadDiagnostics();
    const handleCacheRefreshed = () => {
      loadDiagnostics();
    };
    window.addEventListener('sm-toha-cache-refreshed', handleCacheRefreshed);
    return () => {
      window.removeEventListener('sm-toha-cache-refreshed', handleCacheRefreshed);
    };
  }, []);

  const handleForceRefreshAllUsers = async () => {
    setForcingGlobalRefresh(true);
    const result = await forceGlobalCacheRefreshForAllUsers({
      reason: broadcastReason,
      triggeredBy: 'S.M. Toha (Admin)',
    });
    await loadDiagnostics();
    setForcingGlobalRefresh(false);
    onShowToast?.(
      `Broadcasted Global Cache Refresh (${result.status.versionTag}) to all users — Purged ${result.purgedBuckets} bucket(s) & re-cached ${result.warmedAssets} core assets.`
    );
  };

  const handleWarmAllOfflineAssets = async () => {
    setWarmingCache(true);
    const version = diag?.globalState.cacheVersion || 1;
    const count = await warmCriticalOfflineCache(version);
    await loadDiagnostics();
    setWarmingCache(false);
    onShowToast?.(`Verified & cached ${count} offline pages and critical portfolio assets.`);
  };

  const filteredAssets = useMemo(() => {
    const list = diag?.cachedAssets || [];
    return list.filter((asset) => {
      const matchesCat =
        selectedAssetCategory === 'All' || asset.category === selectedAssetCategory;
      const q = assetSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        asset.pathname.toLowerCase().includes(q) ||
        asset.label.toLowerCase().includes(q) ||
        asset.cacheBucket.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [diag?.cachedAssets, selectedAssetCategory, assetSearch]);

  const offlineReadyPagesCount = useMemo(() => {
    if (!diag?.offlinePages) return 0;
    return diag.offlinePages.filter((p) => p.cachedInStorage || p.appShellCovered).length;
  }, [diag?.offlinePages]);

  const renderCategoryIcon = (category: CachedAssetCategory) => {
    switch (category) {
      case 'Page / Route':
        return <Globe className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />;
      case 'API Snapshot':
        return <Database className="w-3.5 h-3.5 text-[#2E6B47] dark:text-[#4EA470]" />;
      case 'Image & Media':
        return <ImageIcon className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />;
      case 'Document / PDF':
        return <FileText className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#F87171]" />;
      default:
        return <Code2 className="w-3.5 h-3.5 text-[#7A7269] dark:text-[#9E9489]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Primary Offline Management & Global Cache Refresh Control Center */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              OFFLINE MANAGEMENT · WORKBOX &amp; GLOBAL CACHE CONTROL
            </span>
            <h2 className="text-base sm:text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2 mt-0.5">
              <HardDrive className="w-5 h-5 text-[#6B4423] dark:text-[#D89D70]" />
              <span>Offline Management &amp; Global User Cache Refresh</span>
            </h2>
            <p className="text-xs text-[#5A534A] dark:text-[#B8AFA4] mt-1 max-w-2xl">
              Track every portfolio page, API snapshot, and static asset cached for offline
              viewing, or broadcast a mandatory cache invalidation &amp; refresh across all
              visitor devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('sm-toha-simulate-offline'));
                onShowToast?.('Toggled Offline Indicator banner preview.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4EEE5] dark:bg-[#26211D] border border-[#DDD2C2] dark:border-[#3A312A] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] cursor-pointer"
            >
              <WifiOff className="w-3.5 h-3.5 text-[#B86B35]" />
              <span>{isOnline ? 'Preview Offline Banner' : 'Exit Offline Preview'}</span>
            </button>

            <button
              type="button"
              disabled={warmingCache}
              onClick={handleWarmAllOfflineAssets}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFE7DA] dark:bg-[#2B241E] border border-[#DDD2C2] dark:border-[#3E342B] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />
              <span>
                {warmingCache ? 'Pre-Caching Assets…' : 'Pre-Warm All Offline Assets'}
              </span>
            </button>

            <button
              type="button"
              onClick={loadDiagnostics}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4EEE5] dark:bg-[#26211D] border border-[#DDD2C2] dark:border-[#3A312A] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Rescan Cache</span>
            </button>
          </div>
        </div>

        {/* Summary Telemetry Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          <div className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7A7269] dark:text-[#9E9489]">
              Service Worker Engine
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              <CheckCircle2 className="w-4 h-4 text-[#2E6B47] dark:text-[#4EA470]" />
              <span>
                {diag?.serviceWorkerActive
                  ? 'Active (Auto-Update)'
                  : diag?.serviceWorkerSupported
                    ? 'Registered & Ready'
                    : 'Browser Restricted'}
              </span>
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1">
              Workbox NetworkFirst + CacheFirst
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7A7269] dark:text-[#9E9489]">
              Offline Pages Coverage
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] tabular-nums">
              <Sparkles className="w-4 h-4 text-[#B86B35] dark:text-[#D89D70]" />
              <span>
                {offlineReadyPagesCount} / {diag?.offlinePages.length || 7} Pages Ready
              </span>
            </div>
            <div className="text-[11px] text-[#2E6B47] dark:text-[#4EA470] mt-1">
              Direct Storage + SPA App-Shell
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7A7269] dark:text-[#9E9489]">
              Tracked Cached Assets
            </div>
            <div className="mt-1 text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] tabular-nums">
              {diag
                ? `${diag.cachedUrlsCount} Assets · ${diag.cacheBucketCount} Buckets`
                : 'Inspecting…'}
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1">
              Pages, APIs, Fonts, Images &amp; CV PDF
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7A7269] dark:text-[#9E9489]">
              Global Cache Version
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] font-mono">
              <ShieldCheck className="w-4 h-4 text-[#2E6B47] dark:text-[#4EA470]" />
              <span>{diag?.globalState.versionTag || 'v1.0-initial'}</span>
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1 truncate">
              Broadcast v{diag?.globalState.cacheVersion || 1} Active for All Users
            </div>
          </div>
        </div>

        {/* Force Cache Refresh for All Users Action Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#191614] dark:bg-[#151210] text-[#F5EFE6] border border-[#342C25] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#4EA470] animate-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D89D70]">
                GLOBAL CACHE INVALIDATION &amp; BROADCAST
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              Force Cache Refresh for All Users
            </h3>
            <p className="text-xs text-[#B8AFA4] max-w-2xl">
              Increments the global server cache version (
              <code className="font-mono text-[#D89D70]">
                v{(diag?.globalState.cacheVersion || 1) + 1}.0
              </code>
              ) so every active and returning visitor&apos;s browser automatically purges stale
              Workbox/offline caches and fetches fresh portfolio pages, API snapshots, and images.
            </p>
            <div className="pt-2 max-w-xl">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#D89D70] mb-1">
                Broadcast Refresh Reason / Audit Note
              </label>
              <input
                type="text"
                value={broadcastReason}
                onChange={(e) => setBroadcastReason(e.target.value)}
                placeholder="Reason for forcing a global cache refresh..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#25201B] border border-[#3E342B] text-xs text-[#F5EFE6] focus:outline-none focus:border-[#D89D70]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              disabled={forcingGlobalRefresh}
              onClick={handleForceRefreshAllUsers}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D89D70] hover:bg-[#E5B087] text-[#171512] text-xs sm:text-sm font-extrabold shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${forcingGlobalRefresh ? 'animate-spin' : ''}`}
              />
              <span>
                {forcingGlobalRefresh
                  ? 'Broadcasting Cache Refresh…'
                  : 'Force Cache Refresh for All Users'}
              </span>
            </button>
            <span className="text-[10.5px] font-mono text-[#A89F94]">
              Last Refresh:{' '}
              {diag?.globalState.lastForcedRefreshAt
                ? new Date(diag.globalState.lastForcedRefreshAt).toLocaleString()
                : 'Just now'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Offline Pages Availability Matrix (7 Core Portfolio Routes) */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              OFFLINE PAGES TRACKER ({offlineReadyPagesCount} OF {diag?.offlinePages.length || 7}{' '}
              ROUTES CACHED)
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
              <span>Portfolio Pages Cached for Offline Viewing</span>
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {(diag?.offlinePages || []).map((page) => {
            const isReady = page.cachedInStorage || page.appShellCovered;
            return (
              <div
                key={page.id}
                className="p-4 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <code className="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-[#EFE7DA] dark:bg-[#2C251F] text-[#6E452F] dark:text-[#D89D70]">
                      {page.path}
                    </code>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                        page.cachedInStorage
                          ? 'bg-[#2E6B47]/15 text-[#2E6B47] dark:text-[#4EA470]'
                          : isReady
                            ? 'bg-[#B86B35]/15 text-[#6E452F] dark:text-[#D89D70]'
                            : 'bg-[#C93B2B]/15 text-[#C93B2B]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>
                        {page.cachedInStorage
                          ? 'Cached in Storage'
                          : isReady
                            ? 'App-Shell Offline Ready'
                            : 'Uncached'}
                      </span>
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {page.title}
                  </div>
                  <p className="text-[11px] text-[#5A534A] dark:text-[#A89F94] mt-1 leading-relaxed">
                    {page.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E5DDD0] dark:border-[#2C2621] flex items-center justify-between text-[10px] font-mono text-[#7A7269] dark:text-[#9E9489]">
                  <span>Bucket: {page.cacheBucket || 'Workbox Precaching'}</span>
                  <span className="text-[#2E6B47] dark:text-[#4EA470] font-bold">
                    OFFLINE OK
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Cached Assets & API Snapshots Inventory Table */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              CACHED ASSETS INVENTORY ({filteredAssets.length} SHOWN ·{' '}
              {diag?.cachedUrlsCount || 0} TOTAL)
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
              <span>Tracked Offline Assets, Images, Fonts &amp; API Snapshots</span>
            </h3>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-[#7A7269] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={assetSearch}
              onChange={(e) => setAssetSearch(e.target.value)}
              placeholder="Filter cached assets or paths..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {ASSET_CATEGORIES.map((cat) => {
            const active = selectedAssetCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedAssetCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                    : 'bg-[#F4EEE5] dark:bg-[#231E1A] text-[#5A534A] dark:text-[#B8AFA4] border border-[#E2D8C8] dark:border-[#342C25]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="max-h-80 overflow-y-auto rounded-xl border border-[#E2D8C8] dark:border-[#342C25] divide-y divide-[#E8E0D4] dark:divide-[#2C2621]">
          {filteredAssets.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#7A7269] dark:text-[#9E9489]">
              No matching cached assets found. Click &ldquo;Pre-Warm All Offline Assets&rdquo;
              above to populate all critical routes and assets.
            </div>
          ) : (
            filteredAssets.map((asset, idx) => (
              <div
                key={`${asset.cacheBucket}-${asset.pathname}-${idx}`}
                className="p-3 bg-[#FBF7F0] dark:bg-[#1B1815] hover:bg-[#F4EEE5]/70 dark:hover:bg-[#221D19] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition-colors"
              >
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <div className="mt-0.5 sm:mt-0 shrink-0">
                    {renderCategoryIcon(asset.category)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#171512] dark:text-[#F5EFE6] truncate">
                        {asset.label}
                      </span>
                      {asset.isCritical && (
                        <span className="px-1.5 py-0.5 rounded bg-[#2E6B47]/15 text-[#2E6B47] dark:text-[#4EA470] text-[9.5px] font-extrabold uppercase">
                          Critical Offline
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-[#6E452F] dark:text-[#D89D70] truncate">
                      {asset.pathname}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-[#EFE7DA] dark:bg-[#28221D] text-[#4A443D] dark:text-[#C8BEB3] text-[10px] font-bold">
                    {asset.category}
                  </span>
                  <span className="font-mono text-[10px] text-[#7A7269] dark:text-[#9E9489] px-2 py-0.5 rounded border border-[#E2D8C8] dark:border-[#342C25]">
                    {asset.cacheBucket}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. Global Cache Refresh Broadcast History */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25]">
        <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
            GLOBAL CACHE BROADCAST LOG ({diag?.globalState.refreshHistory.length || 1} EVENTS)
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
            <span>Recent Global Cache Refresh Broadcasts</span>
          </h3>
        </div>

        <div className="space-y-2.5">
          {(diag?.globalState.refreshHistory || []).map((entry) => (
            <div
              key={entry.id}
              className="p-3.5 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-mono text-[10px] font-extrabold">
                    {entry.versionTag}
                  </span>
                  <span className="font-bold text-[#171512] dark:text-[#F5EFE6]">
                    {entry.reason}
                  </span>
                </div>
                <div className="text-[11px] text-[#5A534A] dark:text-[#A89F94] mt-1">
                  Triggered by <strong>{entry.triggeredBy}</strong> · Cache Version #
                  {entry.cacheVersion}
                </div>
              </div>
              <div className="font-mono text-[11px] text-[#7A7269] dark:text-[#9E9489] shrink-0">
                {new Date(entry.triggeredAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
