/**
 * Server-side GitHub API client for the portfolio. All network access goes through an
 * injectable fetch so the logic can be unit-tested without hitting GitHub.
 *
 * Token handling: the token is read from the server environment only and is never sent to
 * the browser. Without a token the public REST API is used (60 requests/hour per server IP),
 * so responses are cached for longer.
 */
import type {
  GitHubActivityPayload,
  GitHubCommitItem,
  GitHubCommitsPayload,
  GitHubProfile,
  GitHubRepo,
  GitHubRepoListPayload,
} from '../types/github.js';
import type { Project } from '../types/project.js';
import {
  buildContributionCalendar,
  buildProjectFromRepo,
  dailyCountsFromEvents,
  mergeCommitFeeds,
  monthlyCountsFromDaily,
  normalizeCommit,
  parseRepoRef,
} from './github-live.js';
import { calculateTotalStars, rankRepositories, sortRecentRepositories } from './project-ranking.js';

export type FetchLike = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }
) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown>; text: () => Promise<string> }>;

export interface GitHubServiceOptions {
  fetchImpl?: FetchLike;
  token?: string;
  now?: () => Date;
  timeoutMs?: number;
  /** Override the API root (GitHub Enterprise or a local mock). Defaults to api.github.com. */
  apiRoot?: string;
}

const DEFAULT_API_ROOT = 'https://api.github.com';
const USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

export function isValidGitHubUsername(username: string): boolean {
  return USERNAME_PATTERN.test(String(username || ''));
}

export function buildUnavailableActivityPayload(username: string, now = new Date()): GitHubActivityPayload {
  const calendar = buildContributionCalendar({}, now, 26);
  return {
    profile: {
      login: username,
      name: '',
      avatar_url: '',
      html_url: `https://github.com/${username}`,
      bio: '',
      public_repos: 0,
      followers: 0,
      following: 0,
    },
    totalStars: 0,
    totalContributions: 0,
    displayStats: { repositoriesLabel: '–', starsLabel: '–', contributionsLabel: '–' },
    topRepositories: [],
    recentRepositories: [],
    contributionMatrix: calendar.matrix,
    contributionMonthLabels: calendar.monthLabels,
    contributionSource: 'none',
    contributionWindowLabel: '',
    monthlySparkline: monthlyCountsFromDaily({}, now),
    repoStars: {},
    source: 'unavailable',
    fetchedAt: now.toISOString(),
  };
}

export function createGitHubService(options: GitHubServiceOptions = {}) {
  const fetchImpl: FetchLike = options.fetchImpl || (globalThis.fetch as unknown as FetchLike);
  const token = (options.token || '').trim();
  const now = options.now || (() => new Date());
  const timeoutMs = options.timeoutMs ?? 6000;
  const API_ROOT = (options.apiRoot || DEFAULT_API_ROOT).replace(/\/+$/, '');

  const baseHeaders = (accept = 'application/vnd.github+json'): Record<string, string> => {
    const headers: Record<string, string> = {
      Accept: accept,
      'User-Agent': 'SM-Toha-Portfolio-App',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  async function getJson<T>(path: string): Promise<{ ok: boolean; status: number; data: T | null }> {
    try {
      const res = await fetchImpl(`${API_ROOT}${path}`, {
        headers: baseHeaders(),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) return { ok: false, status: res.status, data: null };
      return { ok: true, status: res.status, data: (await res.json()) as T };
    } catch {
      return { ok: false, status: 0, data: null };
    }
  }

  async function getText(path: string, accept: string): Promise<string> {
    try {
      const res = await fetchImpl(`${API_ROOT}${path}`, {
        headers: baseHeaders(accept),
        signal: AbortSignal.timeout(timeoutMs),
      });
      return res.ok ? await res.text() : '';
    } catch {
      return '';
    }
  }

  /** Real contribution calendar via GraphQL (needs a token). Returns null when unavailable. */
  async function getContributionCalendarCounts(
    username: string
  ): Promise<{ counts: Record<string, number>; total: number } | null> {
    if (!token) return null;
    try {
      const res = await fetchImpl(`${API_ROOT}/graphql`, {
        method: 'POST',
        headers: { ...baseHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query:
            'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}',
          variables: { login: username },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) return null;
      const body = (await res.json()) as {
        data?: {
          user?: {
            contributionsCollection?: {
              contributionCalendar?: {
                totalContributions?: number;
                weeks?: Array<{ contributionDays?: Array<{ date?: string; contributionCount?: number }> }>;
              };
            };
          };
        };
      };
      const calendar = body?.data?.user?.contributionsCollection?.contributionCalendar;
      if (!calendar || !Array.isArray(calendar.weeks)) return null;
      const counts: Record<string, number> = {};
      for (const week of calendar.weeks) {
        for (const day of week.contributionDays || []) {
          if (day.date) counts[day.date] = Math.max(0, day.contributionCount || 0);
        }
      }
      return { counts, total: calendar.totalContributions || 0 };
    } catch {
      return null;
    }
  }

  async function getPublicRepos(username: string): Promise<GitHubRepo[] | null> {
    const res = await getJson<GitHubRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`
    );
    return res.ok && Array.isArray(res.data) ? res.data : null;
  }

  async function getActivity(username: string): Promise<GitHubActivityPayload> {
    const current = now();
    if (!isValidGitHubUsername(username)) return buildUnavailableActivityPayload(username, current);

    const [userRes, repos, calendarCounts] = await Promise.all([
      getJson<Partial<GitHubProfile>>(`/users/${encodeURIComponent(username)}`),
      getPublicRepos(username),
      getContributionCalendarCounts(username),
    ]);

    if (!userRes.ok || !userRes.data || !repos) {
      return buildUnavailableActivityPayload(username, current);
    }

    let dailyCounts: Record<string, number>;
    let contributionSource: GitHubActivityPayload['contributionSource'];
    let totalContributions: number;
    let windowLabel: string;

    if (calendarCounts) {
      dailyCounts = calendarCounts.counts;
      contributionSource = 'graphql';
      totalContributions = calendarCounts.total;
      windowLabel = 'contributions in the last year';
    } else {
      const eventsRes = await getJson<Array<{ created_at?: string; type?: string }>>(
        `/users/${encodeURIComponent(username)}/events/public?per_page=100`
      );
      dailyCounts = dailyCountsFromEvents(eventsRes.data || []);
      contributionSource = eventsRes.ok ? 'public-events' : 'none';
      totalContributions = Object.values(dailyCounts).reduce((sum, n) => sum + n, 0);
      windowLabel = 'public events in the last 90 days';
    }

    const calendar = buildContributionCalendar(dailyCounts, current, 26);
    const rawUser = userRes.data;
    const ownRepos = repos.filter((r) => !r.private);
    // The profile README repository (same name as the account) is not a project
    const showcaseRepos = ownRepos.filter(
      (r) => r.name.toLowerCase() !== username.toLowerCase()
    );
    const totalStars = calculateTotalStars(ownRepos);
    const repoCount = rawUser.public_repos ?? ownRepos.length;

    const repoStars: Record<string, number> = {};
    for (const repo of ownRepos) {
      const key = (repo.full_name || `${username}/${repo.name}`).toLowerCase();
      repoStars[key] = Math.max(0, repo.stargazers_count || 0);
    }

    return {
      profile: {
        login: rawUser.login || username,
        name: rawUser.name || '',
        avatar_url: rawUser.avatar_url || '',
        html_url: rawUser.html_url || `https://github.com/${username}`,
        bio: rawUser.bio || '',
        public_repos: repoCount,
        followers: rawUser.followers ?? 0,
        following: rawUser.following ?? 0,
      },
      totalStars,
      totalContributions,
      displayStats: {
        repositoriesLabel: String(repoCount),
        starsLabel: String(totalStars),
        contributionsLabel: String(totalContributions),
      },
      topRepositories: rankRepositories(showcaseRepos, 6),
      recentRepositories: sortRecentRepositories(showcaseRepos, 6),
      contributionMatrix: calendar.matrix,
      contributionMonthLabels: calendar.monthLabels,
      contributionSource,
      contributionWindowLabel: windowLabel,
      monthlySparkline: monthlyCountsFromDaily(dailyCounts, current),
      repoStars,
      source: 'live',
      fetchedAt: current.toISOString(),
    };
  }

  /** Latest commits across the user's most recently pushed repositories, newest first. */
  async function getRecentCommits(
    username: string,
    limit = 12,
    repoFanOut = 5
  ): Promise<GitHubCommitsPayload> {
    const current = now();
    const refreshIntervalSec = token ? 60 : 600;
    const unavailable: GitHubCommitsPayload = {
      username,
      commits: [],
      source: 'unavailable',
      fetchedAt: current.toISOString(),
      refreshIntervalSec,
    };
    if (!isValidGitHubUsername(username)) return unavailable;

    const repos = await getPublicRepos(username);
    if (!repos) return unavailable;

    const candidates = sortRecentRepositories(
      repos.filter((r) => !r.fork && !r.private),
      repoFanOut
    );
    const feeds = await Promise.all(
      candidates.map(async (repo) => {
        const fullName = repo.full_name || `${username}/${repo.name}`;
        const res = await getJson<unknown[]>(
          `/repos/${fullName
            .split('/')
            .map(encodeURIComponent)
            .join('/')}/commits?per_page=${Math.min(10, limit)}`
        );
        if (!res.ok || !Array.isArray(res.data)) return [] as GitHubCommitItem[];
        return res.data
          .map((raw) => normalizeCommit(raw as Parameters<typeof normalizeCommit>[0], fullName))
          .filter((c): c is GitHubCommitItem => c !== null);
      })
    );

    return {
      username,
      commits: mergeCommitFeeds(feeds, limit),
      source: 'live',
      fetchedAt: current.toISOString(),
      refreshIntervalSec,
    };
  }

  /** True when the configured token belongs to `username` (needed to see private repos). */
  async function tokenBelongsTo(username: string): Promise<boolean> {
    if (!token) return false;
    const res = await getJson<{ login?: string }>('/user');
    return Boolean(res.ok && res.data?.login && res.data.login.toLowerCase() === username.toLowerCase());
  }

  async function listRepos(username: string, includePrivate: boolean): Promise<GitHubRepoListPayload> {
    if (!isValidGitHubUsername(username)) {
      return { username, repos: [], includesPrivate: false, source: 'unavailable', error: 'Invalid GitHub username.' };
    }

    if (includePrivate && (await tokenBelongsTo(username))) {
      // Owned repositories plus collaborations and organisation repositories
      const res = await getJson<GitHubRepo[]>(
        '/user/repos?per_page=100&affiliation=owner,collaborator,organization_member&sort=pushed'
      );
      if (res.ok && Array.isArray(res.data)) {
        return { username, repos: res.data, includesPrivate: true, source: 'live' };
      }
    }

    const repos = await getPublicRepos(username);
    if (!repos) {
      return {
        username,
        repos: [],
        includesPrivate: false,
        source: 'unavailable',
        error: 'GitHub did not return repositories. Check the username or try again shortly.',
      };
    }
    return { username, repos, includesPrivate: false, source: 'live' };
  }

  async function importRepo(
    repoInput: string,
    defaultOwner: string,
    allowPrivate: boolean
  ): Promise<{ ok: true; project: Project } | { ok: false; status: number; error: string }> {
    const ref = parseRepoRef(repoInput, defaultOwner);
    if (!ref) return { ok: false, status: 400, error: 'Enter a repository as owner/name or a github.com URL.' };

    const base = `/repos/${encodeURIComponent(ref.owner)}/${encodeURIComponent(ref.repo)}`;
    const repoRes = await getJson<GitHubRepo & { owner?: { login?: string } }>(base);
    if (!repoRes.ok || !repoRes.data) {
      return {
        ok: false,
        status: repoRes.status === 404 ? 404 : 502,
        error:
          repoRes.status === 404
            ? `Repository ${ref.owner}/${ref.repo} was not found (private repositories need GITHUB_TOKEN on the server).`
            : 'GitHub did not respond. Try again shortly.',
      };
    }
    if (repoRes.data.private && !allowPrivate) {
      return {
        ok: false,
        status: 403,
        error: 'This repository is private. Unlock private imports with the server admin token first.',
      };
    }

    const [languagesRes, readme] = await Promise.all([
      getJson<Record<string, number>>(`${base}/languages`),
      getText(`${base}/readme`, 'application/vnd.github.raw+json'),
    ]);

    return {
      ok: true,
      project: buildProjectFromRepo({
        repo: repoRes.data,
        languages: languagesRes.data || {},
        readme,
        portfolioOwner: defaultOwner,
      }),
    };
  }

  return { getActivity, getRecentCommits, listRepos, importRepo, hasToken: Boolean(token) };
}

export type GitHubService = ReturnType<typeof createGitHubService>;
