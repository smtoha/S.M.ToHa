import React, { useState, useEffect } from 'react';
import { Star, ExternalLink, RefreshCw, Activity, Grid } from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import { fetchGitHubActivity, buildFallbackGitHubPayload } from '../lib/github';
import { generateSparklineSvgPoints } from '../lib/project-ranking';
import { GitHubActivityPayload } from '../types/github';
import { SectionHeading } from './section-heading';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LEVEL_COLORS: Record<number, string> = {
  0: 'bg-[#262B31]',
  1: 'bg-[#195332]',
  2: 'bg-[#217C46]',
  3: 'bg-[#2EA043]',
  4: 'bg-[#39D353]',
};

export const GitHubActivity: React.FC = () => {
  const [githubData, setGithubData] = useState<GitHubActivityPayload>(() =>
    buildFallbackGitHubPayload()
  );
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [chartMode, setChartMode] = useState<'both' | 'sparkline' | 'matrix'>('both');
  const [repoTab, setRepoTab] = useState<'top' | 'recent'>('top');
  const [hoveredMonth, setHoveredMonth] = useState<{
    month: string;
    count: number;
  } | null>(null);

  const loadData = () => {
    setLoadingGithub(true);
    fetchGitHubActivity(siteMetadata.githubUsername)
      .then((data) => {
        setGithubData(data);
      })
      .finally(() => {
        setLoadingGithub(false);
      });
  };

  useEffect(() => {
    let active = true;
    setLoadingGithub(true);
    fetchGitHubActivity(siteMetadata.githubUsername)
      .then((data) => {
        if (active) setGithubData(data);
      })
      .finally(() => {
        if (active) setLoadingGithub(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sparklineGeometry = generateSparklineSvgPoints(
    githubData.monthlySparkline || [],
    280,
    40,
    4
  );

  const activeRepos =
    repoTab === 'recent' && githubData.recentRepositories?.length
      ? githubData.recentRepositories
      : githubData.topRepositories;

  const formatShortDate = (isoString: string) => {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return 'Recent';
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <section aria-label="GitHub Activity Summary">
      <SectionHeading
        number="06"
        title="GitHub Activity"
        actionLabel="View on GitHub"
        actionHref={siteMetadata.githubUrl}
      />

      {/* Dark Charcoal GitHub Activity Panel */}
      <div
        data-testid="github-activity-panel"
        className="bg-[#18191C] text-[#F4EEE5] rounded-2xl p-4 shadow-xl border border-[#2C2D31]"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Left 7 columns: Profile metrics + Real-time Sparkline & Contribution Heatmap */}
          <div className="md:col-span-7 md:border-r md:border-[#2C2E33] md:pr-4">
            {/* Top Profile & Stats Strip */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <a
                href={githubData.profile.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 group min-w-0"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden bg-[#1D4ED8] ring-2 ring-[#3B82F6]/40 shrink-0">
                  <img
                    src={githubData.profile.avatar_url}
                    alt={githubData.profile.login}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-white group-hover:text-[#BD875D] transition-colors truncate">
                    {githubData.profile.login}
                  </div>
                  <div className="text-[10.5px] text-[#9CA3AF] truncate">
                    {githubData.profile.name}
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3 sm:gap-4 text-center shrink-0">
                <div className="border-l border-[#2E3036] pl-3">
                  <div className="text-[13px] font-extrabold text-white tabular-nums">
                    {githubData.displayStats.repositoriesLabel}
                  </div>
                  <div className="text-[9.5px] text-[#9CA3AF]">Repositories</div>
                </div>
                <div className="border-l border-[#2E3036] pl-3">
                  <div className="text-[13px] font-extrabold text-white tabular-nums">
                    {githubData.displayStats.starsLabel}
                  </div>
                  <div className="text-[9.5px] text-[#9CA3AF]">Total Stars</div>
                </div>
                <div className="border-l border-[#2E3036] pl-3">
                  <div className="text-[13px] font-extrabold text-white tabular-nums">
                    {githubData.displayStats.contributionsLabel}
                  </div>
                  <div className="text-[9.5px] text-[#9CA3AF]">Contributions</div>
                </div>
              </div>
            </div>

            {/* Contribution Visualization Container (Sparkline + Heatmap) */}
            <div className="bg-[#131417] rounded-xl p-2.5 border border-[#25272C]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#9CA3AF]">
                  <Activity className="w-3 h-3 text-[#39D353]" />
                  <span>
                    {hoveredMonth
                      ? `${hoveredMonth.month}: ${hoveredMonth.count} contributions`
                      : `Contribution Trend (${githubData.totalContributions} total)`}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Contribution chart display mode"
                  className="flex items-center gap-1 bg-[#1C1E23] p-0.5 rounded-md"
                >
                  <button
                    type="button"
                    onClick={() => setChartMode('both')}
                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      chartMode === 'both'
                        ? 'bg-[#2C3038] text-white'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Combined
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('sparkline')}
                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      chartMode === 'sparkline'
                        ? 'bg-[#2C3038] text-white'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Sparkline
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('matrix')}
                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      chartMode === 'matrix'
                        ? 'bg-[#2C3038] text-white'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Grid
                  </button>
                </div>
              </div>

              {/* Real-time Contribution Sparkline SVG */}
              {(chartMode === 'both' || chartMode === 'sparkline') &&
                sparklineGeometry.coordinates.length > 0 && (
                  <div className="mb-2">
                    <svg
                      data-testid="github-contribution-sparkline"
                      viewBox="0 0 280 40"
                      className="w-full h-10 overflow-visible"
                      role="img"
                      aria-label="Monthly GitHub contributions sparkline"
                    >
                      <defs>
                        <linearGradient
                          id="sparklineFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#39D353" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#39D353" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d={sparklineGeometry.areaPath}
                        fill="url(#sparklineFill)"
                      />
                      <polyline
                        fill="none"
                        stroke="#39D353"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={sparklineGeometry.linePoints}
                      />
                      {sparklineGeometry.coordinates.map((pt) => (
                        <circle
                          key={pt.month}
                          cx={pt.x}
                          cy={pt.y}
                          r="2.4"
                          className="fill-[#39D353] hover:r-3.5 cursor-pointer transition-all"
                          onMouseEnter={() =>
                            setHoveredMonth({ month: pt.month, count: pt.count })
                          }
                          onMouseLeave={() => setHoveredMonth(null)}
                        >
                          <title>{`${pt.month}: ${pt.count} contributions`}</title>
                        </circle>
                      ))}
                    </svg>
                  </div>
                )}

              {/* Contribution Grid (4 rows x 36 columns) */}
              {(chartMode === 'both' || chartMode === 'matrix') && (
                <div
                  className="grid gap-[3px]"
                  style={{ gridTemplateColumns: 'repeat(36, minmax(0, 1fr))' }}
                  aria-label="GitHub contribution activity matrix"
                >
                  {githubData.contributionMatrix.map((row, rIdx) =>
                    row.map((level, cIdx) => (
                      <span
                        key={`${rIdx}-${cIdx}`}
                        className={`aspect-square rounded-[2px] ${
                          LEVEL_COLORS[level] || LEVEL_COLORS[1]
                        }`}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Month Labels */}
              <div className="grid grid-cols-12 mt-1.5 text-[9px] text-[#8B949E] font-medium">
                {MONTHS.map((m) => (
                  <span key={m} className="text-center">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 columns: Top & Recent Repositories list */}
          <div className="md:col-span-5">
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#2A2C32]">
              <div
                role="tablist"
                aria-label="Repository sorting tabs"
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={repoTab === 'top'}
                  onClick={() => setRepoTab('top')}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    repoTab === 'top'
                      ? 'bg-[#262930] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Top Repositories
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={repoTab === 'recent'}
                  onClick={() => setRepoTab('recent')}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    repoTab === 'recent'
                      ? 'bg-[#262930] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Recent Repos
                </button>
              </div>
              <span className="text-[10px] font-bold text-[#9CA3AF]">
                {repoTab === 'recent' ? 'Updated' : 'Stars'}
              </span>
            </div>

            <ul className="space-y-1.5" aria-label="GitHub repositories list">
              {activeRepos.slice(0, 5).map((repo, idx) => {
                const badgeColors = [
                  'bg-[#4F46E5] text-white',
                  'bg-[#2563EB] text-white',
                  'bg-[#0284C7] text-white',
                  'bg-[#D97706] text-white',
                  'bg-[#DC2626] text-white',
                ];
                return (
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
                            badgeColors[idx % badgeColors.length]
                          }`}
                        >
                          {repo.badgeText || repo.name.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="text-[11.5px] font-medium text-[#E5E7EB] group-hover:text-white truncate">
                          {repo.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-white tabular-nums shrink-0">
                        {repoTab === 'recent' && (
                          <span className="text-[9.5px] font-medium text-[#9CA3AF]">
                            {formatShortDate(repo.pushed_at || repo.updated_at)} ·
                          </span>
                        )}
                        <span>{repo.stargazers_count}</span>
                        <Star className="w-3 h-3 text-[#FBBF24] fill-[#FBBF24]" />
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-2 pt-1.5 border-t border-[#26282E] flex items-center justify-between text-[10px] text-[#8B949E]">
              <a
                href={siteMetadata.githubReposUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>All public repositories</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>

              <button
                type="button"
                onClick={loadData}
                disabled={loadingGithub}
                aria-label="Sync GitHub activity"
                className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-2.5 h-2.5 ${loadingGithub ? 'animate-spin' : ''}`}
                />
                <span>{loadingGithub ? 'Syncing' : 'Sync API'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
