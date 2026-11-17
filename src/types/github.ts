export interface GitHubRepo {
  id?: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at?: string;
  fork: boolean;
  archived: boolean;
  private?: boolean;
  full_name?: string;
  homepage?: string | null;
  topics?: string[];
  iconColor?: string;
  badgeText?: string;
}

export interface GitHubProfile {
  login: string;
  name: string;
  avatar_url: string;
  html_url: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
}

export interface MonthlyContributionPoint {
  month: string;
  count: number;
}

export interface GitHubActivityPayload {
  profile: GitHubProfile;
  totalStars: number;
  totalContributions: number;
  displayStats: {
    repositoriesLabel: string;
    starsLabel: string;
    contributionsLabel: string;
  };
  topRepositories: GitHubRepo[];
  recentRepositories: GitHubRepo[];
  /** 7 rows (Sun..Sat) x N week columns of intensity levels 0..4, oldest week first. */
  contributionMatrix: number[][];
  /** Column index + short month name for each month that starts inside the calendar. */
  contributionMonthLabels?: ContributionMonthLabel[];
  /** Where the calendar came from: the real GitHub calendar, public events, or nothing. */
  contributionSource?: 'graphql' | 'public-events' | 'none';
  contributionWindowLabel?: string;
  monthlySparkline: MonthlyContributionPoint[];
  /** Live star counts for every public repo, keyed by lower-cased "owner/name". */
  repoStars?: Record<string, number>;
  source: 'live' | 'unavailable';
  fetchedAt: string;
}

export interface ContributionMonthLabel {
  column: number;
  label: string;
}

export interface GitHubCommitItem {
  sha: string;
  shortSha: string;
  message: string;
  repo: string;
  repoFullName: string;
  repoUrl: string;
  /** Direct link to this commit on github.com */
  url: string;
  date: string;
  authorName: string;
}

export interface GitHubCommitsPayload {
  username: string;
  commits: GitHubCommitItem[];
  source: 'live' | 'unavailable';
  fetchedAt: string;
  /** How often the client should poll, in seconds (shorter when a token is configured). */
  refreshIntervalSec: number;
}

export interface GitHubRepoListPayload {
  username: string;
  repos: GitHubRepo[];
  includesPrivate: boolean;
  source: 'live' | 'unavailable';
  error?: string;
}
