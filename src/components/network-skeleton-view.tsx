import React, { useEffect, useState, useCallback } from 'react';
import { WifiOff, Gauge, Zap } from 'lucide-react';
import type { PageId } from '../App';
import { useLanguage } from '../context/language-context';

interface NetworkInformationLike extends EventTarget {
  effectiveType?: 'slow-2g' | '2g' | '3g' | '4g';
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
  addEventListener: (type: string, listener: EventListener) => void;
  removeEventListener: (type: string, listener: EventListener) => void;
}

export interface NetworkStatusState {
  isSlowConnection: boolean;
  isOffline: boolean;
  isSimulatedSlow: boolean;
  effectiveType: string;
  downlinkMbps: number | null;
  rttMs: number | null;
  showSkeleton: boolean;
  triggerSkeletonPreview: () => void;
  dismissSkeleton: () => void;
  toggleSimulatedSlow: () => void;
}

export function useNetworkSkeleton(activePage: PageId): NetworkStatusState {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isSimulatedSlow, setIsSimulatedSlow] = useState<boolean>(false);
  const [isRealSlow, setIsRealSlow] = useState<boolean>(false);
  const [effectiveType, setEffectiveType] = useState<string>('4g');
  const [downlinkMbps, setDownlinkMbps] = useState<number | null>(null);
  const [rttMs, setRttMs] = useState<number | null>(null);
  const [showSkeleton, setShowSkeleton] = useState<boolean>(false);

  const evaluateConnection = useCallback(() => {
    if (typeof navigator === 'undefined') return false;
    const nav = navigator as Navigator & {
      connection?: NetworkInformationLike;
      mozConnection?: NetworkInformationLike;
      webkitConnection?: NetworkInformationLike;
    };
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
    if (!conn) return false;

    const eff = conn.effectiveType || '4g';
    const dl = typeof conn.downlink === 'number' ? conn.downlink : null;
    const rtt = typeof conn.rtt === 'number' ? conn.rtt : null;
    const saveData = Boolean(conn.saveData);

    setEffectiveType(eff);
    setDownlinkMbps(dl);
    setRttMs(rtt);

    const slow =
      eff === 'slow-2g' ||
      eff === '2g' ||
      eff === '3g' ||
      saveData ||
      (dl !== null && dl > 0 && dl < 1.4) ||
      (rtt !== null && rtt > 450);

    setIsRealSlow(slow);
    return slow;
  }, []);

  // Listen to browser online/offline and Network Information API changes
  useEffect(() => {
    const slowNow = evaluateConnection();
    if (slowNow || !navigator.onLine) {
      setShowSkeleton(true);
      const timer = window.setTimeout(() => {
        setShowSkeleton(false);
      }, 2400);
      return () => window.clearTimeout(timer);
    }
  }, [evaluateConnection]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      evaluateConnection();
    };
    const handleOffline = () => {
      setIsOffline(true);
      setShowSkeleton(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const nav = navigator as Navigator & {
      connection?: NetworkInformationLike;
    };
    const conn = nav.connection;
    const handleConnChange = () => {
      const slow = evaluateConnection();
      if (slow) {
        setShowSkeleton(true);
        window.setTimeout(() => setShowSkeleton(false), 2200);
      }
    };

    if (conn && typeof conn.addEventListener === 'function') {
      conn.addEventListener('change', handleConnChange);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (conn && typeof conn.removeEventListener === 'function') {
        conn.removeEventListener('change', handleConnChange);
      }
    };
  }, [evaluateConnection]);

  // Also trigger skeleton on page navigation when connection is slow or simulated slow
  useEffect(() => {
    if (!isRealSlow && !isSimulatedSlow && !isOffline) return;
    setShowSkeleton(true);
    const timer = window.setTimeout(() => {
      setShowSkeleton(false);
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [activePage, isRealSlow, isSimulatedSlow, isOffline]);

  // Listen for custom event so any component (e.g., Footer utility button) can trigger slow network skeleton preview
  const triggerSkeletonPreview = useCallback(() => {
    setIsSimulatedSlow(true);
    setShowSkeleton(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      setShowSkeleton(false);
    }, 2800);
  }, []);

  const toggleSimulatedSlow = useCallback(() => {
    setIsSimulatedSlow((prev) => {
      const next = !prev;
      if (next) {
        setShowSkeleton(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.setTimeout(() => {
          setShowSkeleton(false);
        }, 2600);
      } else {
        setShowSkeleton(false);
      }
      return next;
    });
  }, []);

  const dismissSkeleton = useCallback(() => {
    setShowSkeleton(false);
  }, []);

  useEffect(() => {
    const handleCustomTrigger = () => {
      triggerSkeletonPreview();
    };
    window.addEventListener('simulate-slow-network', handleCustomTrigger);
    return () => window.removeEventListener('simulate-slow-network', handleCustomTrigger);
  }, [triggerSkeletonPreview]);

  return {
    isSlowConnection: isRealSlow || isSimulatedSlow || isOffline,
    isOffline,
    isSimulatedSlow,
    effectiveType: isSimulatedSlow ? 'slow-3g' : effectiveType,
    downlinkMbps: isSimulatedSlow ? 0.45 : downlinkMbps,
    rttMs: isSimulatedSlow ? 620 : rttMs,
    showSkeleton,
    triggerSkeletonPreview,
    dismissSkeleton,
    toggleSimulatedSlow,
  };
}

interface NetworkSkeletonViewProps {
  activePage: PageId;
  networkStatus: NetworkStatusState;
}

const Bone: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`skeleton-shimmer rounded-xl bg-[#E6DDD0] dark:bg-[#241F1B] ${className}`}
    aria-hidden="true"
  />
);

export const NetworkSkeletonView: React.FC<NetworkSkeletonViewProps> = ({
  activePage,
  networkStatus,
}) => {
  const { language } = useLanguage();
  const { isOffline, isSimulatedSlow, effectiveType, downlinkMbps, rttMs, dismissSkeleton } =
    networkStatus;

  return (
    <section
      aria-busy="true"
      aria-live="polite"
      aria-label="Slow network skeleton loading view"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 space-y-6"
    >
      {/* Slow Connection Adaptive Notice Bar */}
      <div className="paper-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-[#D89D70]/45 bg-[#FBF7F0] dark:bg-[#1B1815]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#BD875D]/15 text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0">
            {isOffline ? <WifiOff className="w-4 h-4" /> : <Gauge className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#171512] dark:text-[#F5EFE6]">
              <span>
                {isOffline
                  ? language === 'bn'
                    ? 'অফলাইন সংযোগ শনাক্ত হয়েছে — ক্যাশড ভিউ প্রস্তুত হচ্ছে'
                    : 'Offline connection detected — preparing cached view'
                  : language === 'bn'
                  ? 'ধীরগতির ইন্টারনেট সংযোগ — লাইটওয়েট স্কেলেটন ভিউ লোড হচ্ছে'
                  : 'Slow network connection detected — streaming lightweight layout'}
              </span>
              <span className="text-[#8C8277] font-mono text-[11px] tabular-nums">
                · {effectiveType.toUpperCase()}
                {downlinkMbps !== null ? ` · ${downlinkMbps} Mbps` : ''}
                {rttMs !== null ? ` · ${rttMs}ms RTT` : ''}
                {isSimulatedSlow ? (language === 'bn' ? ' · সিমুলেটেড' : ' · Simulated') : ''}
              </span>
            </div>
            <p className="text-[11px] text-[#716B64] dark:text-[#A89F94]">
              {language === 'bn'
                ? 'উচ্চ-রেজোলিউশন অ্যাসেট এবং থ্রিডি মডিউল আপনার ব্যান্ডউইথ অনুযায়ী অপ্টিমাইজ করা হচ্ছে।'
                : 'Optimizing high-resolution media and interactive modules for your current bandwidth.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissSkeleton}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'এখনই পেজ দেখুন' : 'Render Page Now'}</span>
        </button>
      </div>

      {/* Layout-Matched Skeleton Geometry per Active Page */}
      {activePage === 'home' && (
        <>
          {/* Hero Section Skeleton */}
          <div className="paper-card rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <Bone className="h-3.5 w-36 rounded-md" />
              <Bone className="h-10 sm:h-12 w-4/5" />
              <Bone className="h-10 sm:h-12 w-3/5" />
              <div className="space-y-2 pt-2">
                <Bone className="h-3.5 w-full rounded-md" />
                <Bone className="h-3.5 w-5/6 rounded-md" />
                <Bone className="h-3.5 w-2/3 rounded-md" />
              </div>
              <div className="flex items-center gap-3 pt-3">
                <Bone className="h-10 w-36 rounded-full" />
                <Bone className="h-10 w-36 rounded-full" />
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <Bone className="w-60 h-72 sm:w-72 sm:h-80 rounded-3xl" />
            </div>

            <div className="lg:col-span-3 space-y-4">
              <div className="p-4 rounded-2xl border border-[#E5DDD0] dark:border-[#2C2621] space-y-3">
                <Bone className="h-4 w-28 rounded-md" />
                <Bone className="h-8 w-20" />
                <Bone className="h-3 w-full rounded-md" />
              </div>
              <div className="p-4 rounded-2xl border border-[#E5DDD0] dark:border-[#2C2621] space-y-3">
                <Bone className="h-4 w-32 rounded-md" />
                <Bone className="h-8 w-24" />
                <Bone className="h-3 w-4/5 rounded-md" />
              </div>
            </div>
          </div>

          {/* 3-Column Project Grid Skeleton */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Bone className="h-3 w-28 rounded-md" />
                <Bone className="h-7 w-56" />
              </div>
              <Bone className="h-8 w-44 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[0, 1, 2].map((item) => (
                <div key={item} className="paper-card rounded-2xl p-5 space-y-4">
                  <Bone className="h-40 w-full rounded-xl" />
                  <Bone className="h-3 w-24 rounded-md" />
                  <Bone className="h-6 w-3/4" />
                  <div className="space-y-2">
                    <Bone className="h-3 w-full rounded-md" />
                    <Bone className="h-3 w-5/6 rounded-md" />
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <Bone className="h-3.5 w-28 rounded-md" />
                    <Bone className="h-8 w-24 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bento Middle Row Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 paper-card rounded-2xl p-6 space-y-4">
              <Bone className="h-4 w-36 rounded-md" />
              <Bone className="h-6 w-64" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {[0, 1, 2, 3, 4, 5].map((cell) => (
                  <Bone key={cell} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 paper-card rounded-2xl p-6 space-y-4">
              <Bone className="h-4 w-32 rounded-md" />
              <Bone className="h-6 w-48" />
              <Bone className="h-44 w-full rounded-xl" />
            </div>
          </div>
        </>
      )}

      {activePage === 'projects' && (
        <div className="space-y-6">
          <div className="paper-card rounded-2xl p-6 space-y-3">
            <Bone className="h-3.5 w-32 rounded-md" />
            <Bone className="h-9 w-72" />
            <Bone className="h-4 w-full max-w-xl rounded-md" />
            <div className="flex flex-wrap gap-2 pt-3">
              {[0, 1, 2, 3, 4].map((tab) => (
                <Bone key={tab} className="h-8 w-24 rounded-lg" />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2, 3, 4, 5].map((card) => (
              <div key={card} className="paper-card rounded-2xl p-5 space-y-4">
                <Bone className="h-44 w-full rounded-xl" />
                <Bone className="h-3 w-28 rounded-md" />
                <Bone className="h-6 w-4/5" />
                <Bone className="h-3 w-full rounded-md" />
                <Bone className="h-3 w-3/4 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      )}

      {activePage !== 'home' && activePage !== 'projects' && (
        <div className="space-y-6">
          <div className="paper-card rounded-2xl p-6 sm:p-8 space-y-4">
            <Bone className="h-3.5 w-28 rounded-md" />
            <Bone className="h-9 w-64 sm:w-96" />
            <Bone className="h-4 w-full max-w-2xl rounded-md" />
            <Bone className="h-4 w-3/4 max-w-xl rounded-md" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 paper-card rounded-2xl p-6 space-y-4">
              <Bone className="h-6 w-48" />
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="space-y-2 pt-2">
                  <Bone className="h-4 w-3/5 rounded-md" />
                  <Bone className="h-3 w-full rounded-md" />
                  <Bone className="h-3 w-4/5 rounded-md" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 paper-card rounded-2xl p-6 space-y-4">
              <Bone className="h-6 w-40" />
              <Bone className="h-52 w-full rounded-xl" />
              <Bone className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
