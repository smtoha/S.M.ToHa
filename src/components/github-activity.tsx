import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, GitCommitHorizontal, RefreshCw, Star } from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import { buildEmptyGitHubPayload, fetchGitHubActivity, fetchGitHubCommits } from '../lib/github';
import { formatRelativeTime } from '../lib/github-live';
import { GitHubActivityPayload, GitHubCommitsPayload } from '../types/github';
import { useLanguage } from '../context/language-context';

const LEVEL_COLORS: Record<number, string> = {
  0: 'bg-[#23262B]',
  1: 'bg-[#195332]',
  2: 'bg-[#217C46]',
  3: 'bg-[#2EA043]',
  4: 'bg-[#39D353]',
};

const REPO_BADGE_COLORS = [
  'bg-[#4F46E5] text-white',
  'bg-[#2563EB] text-white',
  'bg-[#0284C7] text-white',
  'bg-[#D97706] text-white',
  'bg-[#DC2626] text-white',
];

type PanelTab = 'commits' | 'repos';

/**
 * Live GitHub panel: real profile numbers, the contribution calendar, the latest commits
 * (each linking straight to the commit on github.com) and the top repositories.
 * Commits re-sync on a timer while the tab is visible. Nothing here is placeholder data:
 * if GitHub cannot be reached the panel says so.
 */
export const GitHubActivity: React.FC = () => {
  const { t, language } = useLanguage();
  const username = siteMetadata.githubUsername;

  const [activity, setActivity] = useState<GitHubActivityPayload>(() =>
    buildEmptyGitHubPayload(username)
  );
  const [commitFeed, setCommitFeed] = useState<GitHubCommitsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<PanelTab>('commits');
  const [, setClockTick] = useState(0);
  const [freshShas, setFreshShas] = useState<Set<string>>(() => new Set());
  const knownShasRef = useRef<Set<string> | null>(null);

  const loadCommits = useCallback(async () => {
    const feed = await fetchGitHubCommits(username);
    setCommitFeed((prev) => (feed.source === 'unavailable' && prev ? prev : feed));
    if (feed.source === 'live') {
      const incoming = feed.commits.map((c) => c.sha);
      if (knownShasRef.current) {
        const known = knownShasRef.current;
        const fresh = incoming.filter((sha) => !known.has(sha));
        if (fresh.length > 0) {
          setFreshShas(new Set(fresh));
          window.setTimeout(() => setFreshShas(new Set()), 6000);
        }
      }
      knownShasRef.current = new Set(incoming);
    }
    return feed;
  }, [username]);

  const loadAll = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      try {
        const [nextActivity] = await Promise.all([
          fetchGitHubActivity(username, { forceRefresh }),
          loadCommits(),
        ]);
        setActivity((prev) =>
          nextActivity.source === 'unavailable' && prev.source === 'live' ? prev : nextActivity
        );
      } finally {
        setLoading(false);
      }
    },
    [username, loadCommits]
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Keep the commit feed fresh while the tab is visible
  const refreshSec = Math.max(60, commitFeed?.refreshIntervalSec || 600);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadCommits();
    }, refreshSec * 1000);
    return () => window.clearInterval(timer);
  }, [refreshSec, loadCommits]);

  // Re-render relative timestamps ("5m ago") without refetching
  useEffect(() => {
    const timer = window.setInterval(() => setClockTick((n) => n + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const isLive = activity.source === 'live';
  const commits = commitFeed?.commits || [];
  const weeks = activity.contributionMatrix[0]?.length || 26;
  const monthLabels = activity.contributionMonthLabels || [];
  const bn = language === 'bn';

  const calendarCaption = isLive
    ? activity.contributionSource === 'none'
      ? bn
        ? 'কন্ট্রিবিউশন ডেটা পাওয়া যায়নি'
        : 'Contribution data unavailable'
      : `${activity.totalContributions} ${activity.contributionWindowLabel || ''}`.trim()
    : bn
      ? 'GitHub থেকে ডেটা আনা যায়নি'
      : 'GitHub data is not available right now';

  return (
    <div
      data-testid="github-activity-panel"
      className="bg-[#18191C] text-[#F4EEE5] rounded-2xl p-4 shadow-xl border border-[#2C2D31]"
    >
      {/* Profile + real stats */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <a
          href={activity.profile.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 group min-w-0"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden bg-[#2A2D33] ring-2 ring-[#BD875D]/40 shrink-0">
            <img
              src={activity.profile.avatar_url || siteMetadata.portraitUrl}
              alt={activity.profile.login}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-extrabold text-white group-hover:text-[#BD875D] transition-colors truncate">
              {activity.profile.login}
            </div>
            <div className="text-[10.5px] text-[#9CA3AF] truncate">
              {activity.profile.name || siteMetadata.shortName}
            </div>
          </div>
        </a>

        <div className="flex items-center gap-3 sm:gap-4 text-center shrink-0">
          {[
            { value: activity.displayStats.repositoriesLabel, label: t.lowerSection.repositories },
            { value: activity.displayStats.starsLabel, label: t.lowerSection.totalStars },
            { value: activity.displayStats.contributionsLabel, label: t.lowerSection.contributions },
          ].map((stat) => (
            <div key={stat.label} className="border-l border-[#2E3036] pl-3">
              <div className="text-[13px] font-extrabold text-white tabular-nums">{stat.value}</div>
              <div className="text-[9.5px] text-[#9CA3AF]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Contribution calendar: 7 weekday rows x real week columns */}
      <div className="bg-[#131417] rounded-xl p-2.5 border border-[#25272C]">
        <div
          className="relative h-3 mb-1 text-[9px] text-[#8B949E] font-medium"
          aria-hidden="true"
        >
          {monthLabels.map((m) => (
            <span
              key={`${m.label}-${m.column}`}
              className="absolute top-0"
              style={{ left: `${(m.column / weeks) * 100}%` }}
            >
              {m.label}
            </span>
          ))}
        </div>
        <div
          className="grid gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))`,
            gridTemplateRows: 'repeat(7, auto)',
            gridAutoFlow: 'column',
          }}
          role="img"
          aria-label={`GitHub contribution calendar: ${calendarCaption}`}
        >
          {Array.from({ length: weeks }).map((_, col) =>
            activity.contributionMatrix.map((row, rowIdx) => (
              <span
                key={`${col}-${rowIdx}`}
                className={`aspect-square rounded-[2px] ${LEVEL_COLORS[row[col]] || LEVEL_COLORS[0]}`}
              />
            ))
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[9.5px] text-[#8B949E]">
          <span className="truncate">{calendarCaption}</span>
          <span className="hidden sm:flex items-center gap-[3px] shrink-0" aria-hidden="true">
            <span className="mr-1">{bn ? 'কম' : 'Less'}</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={`w-2 h-2 rounded-[2px] ${LEVEL_COLORS[level]}`} />
            ))}
            <span className="ml-1">{bn ? 'বেশি' : 'More'}</span>
          </span>
        </div>
      </div>

      {/* Tabs: live commits / top repositories */}
      <div className="mt-3 flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#2A2C32]">
        <div role="tablist" aria-label="GitHub lists" className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'commits'}
            onClick={() => setTab('commits')}
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'commits' ? 'bg-[#262930] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <span className="relative flex w-1.5 h-1.5" aria-hidden="true">
              {commitFeed?.source === 'live' && (
                <span className="absolute inline-flex w-full h-full rounded-full bg-[#39D353] opacity-70 animate-ping" />
              )}
              <span
                className={`relative inline-flex w-1.5 h-1.5 rounded-full ${
                  commitFeed?.source === 'live' ? 'bg-[#39D353]' : 'bg-[#6B7280]'
                }`}
              />
            </span>
            {bn ? 'সর্বশেষ কমিট' : 'Latest commits'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'repos'}
            onClick={() => setTab('repos')}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'repos' ? 'bg-[#262930] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            {t.lowerSection.topRepositories}
          </button>
        </div>
        <span className="text-[10px] font-bold text-[#9CA3AF]">
          {tab === 'repos' ? t.lowerSection.stars : bn ? 'লাইভ ফিড' : 'Live feed'}
        </span>
      </div>

      {tab === 'commits' && (
        <ul className="space-y-0.5" aria-label="Latest GitHub commits" data-testid="github-commit-feed">
          {commits.slice(0, 6).map((commit) => (
            <li key={commit.sha}>
              <a
                href={commit.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`${commit.message} · ${commit.repoFullName}@${commit.shortSha}`}
                className={`flex items-center gap-2 py-1 px-1.5 rounded-lg transition-colors group ${
                  freshShas.has(commit.sha) ? 'bg-[#1E3A2A]' : 'hover:bg-[#23252A]'
                }`}
              >
                <GitCommitHorizontal className="w-3.5 h-3.5 text-[#BD875D] shrink-0" />
                <span className="font-mono text-[10px] text-[#D89D70] shrink-0">{commit.shortSha}</span>
                <span className="text-[11.5px] font-medium text-[#E5E7EB] group-hover:text-white truncate min-w-0 flex-1">
                  {commit.message}
                </span>
                <span className="hidden sm:inline text-[10px] text-[#9CA3AF] truncate max-w-[110px] shrink-0">
                  {commit.repo}
                </span>
                <span className="text-[10px] text-[#8B949E] tabular-nums whitespace-nowrap shrink-0">
                  {formatRelativeTime(commit.date)}
                </span>
                <ExternalLink className="w-2.5 h-2.5 text-[#6B7280] group-hover:text-white shrink-0" />
              </a>
            </li>
          ))}
          {commits.length === 0 && (
            <li className="py-3 px-1.5 text-[11px] text-[#9CA3AF]">
              {loading
                ? t.lowerSection.syncing
                : bn
                  ? 'এই মুহূর্তে কমিট লোড করা যায়নি। GitHub-এ দেখুন।'
                  : 'Commits could not be loaded right now. View them on GitHub.'}
            </li>
          )}
        </ul>
      )}

      {tab === 'repos' && (
        <ul className="space-y-0.5" aria-label="GitHub repositories list">
          {activity.topRepositories.slice(0, 6).map((repo, idx) => (
            <li key={repo.name}>
              <a
                href={repo.html_url || siteMetadata.githubReposUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 py-1 px-1.5 rounded-lg hover:bg-[#23252A] transition-colors group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-[4px] text-[8.5px] font-extrabold flex items-center justify-center shrink-0 ${
                      REPO_BADGE_COLORS[idx % REPO_BADGE_COLORS.length]
                    }`}
                  >
                    {repo.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-[11.5px] font-medium text-[#E5E7EB] group-hover:text-white truncate">
                    {repo.name}
                  </span>
                  {repo.language && (
                    <span className="hidden sm:inline text-[10px] text-[#8B949E] shrink-0">
                      {repo.language}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[11.5px] font-bold text-white tabular-nums shrink-0">
                  <span>{repo.stargazers_count}</span>
                  <Star className="w-3 h-3 text-[#FBBF24] fill-[#FBBF24]" />
                </div>
              </a>
            </li>
          ))}
          {activity.topRepositories.length === 0 && (
            <li className="py-3 px-1.5 text-[11px] text-[#9CA3AF]">
              {loading
                ? t.lowerSection.syncing
                : bn
                  ? 'রিপোজিটরি লোড করা যায়নি।'
                  : 'Repositories could not be loaded right now.'}
            </li>
          )}
        </ul>
      )}

      <div className="mt-2 pt-1.5 border-t border-[#26282E] flex items-center justify-between gap-2 text-[10px] text-[#8B949E]">
        <a
          href={siteMetadata.githubReposUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-white transition-colors"
        >
          <span>{t.lowerSection.allPublicRepos}</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </a>

        <button
          type="button"
          onClick={() => void loadAll(true)}
          disabled={loading}
          aria-label="Sync GitHub data now"
          className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-2.5 h-2.5 ${loading ? 'animate-spin' : ''}`} />
          <span>
            {loading
              ? t.lowerSection.syncing
              : commitFeed?.source === 'live'
                ? `${bn ? 'সিঙ্ক হয়েছে' : 'Synced'} ${formatRelativeTime(commitFeed.fetchedAt)}`
                : bn
                  ? 'আবার চেষ্টা করুন'
                  : 'Retry'}
          </span>
        </button>
      </div>
    </div>
  );
};
