/**
 * Pure helpers for the live GitHub integration: contribution calendar, commit feed,
 * and turning a GitHub repository into a portfolio Project.
 *
 * Nothing in here invents data. Every value shown on the site comes from the GitHub API
 * response that is passed in; when GitHub gives us nothing, we return empty values.
 */
import {
  ContributionMonthLabel,
  GitHubCommitItem,
  GitHubRepo,
  MonthlyContributionPoint,
} from '../types/github';
import { Project, ProjectBadgeType } from '../types/project';

const MONTH_NAMES = [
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

export const DEFAULT_PROJECT_IMAGE = '/images/projects/tender-package-builder.webp';

/* -------------------------------------------------------------------------- */
/* Repo references                                                            */
/* -------------------------------------------------------------------------- */

export interface RepoRef {
  owner: string;
  repo: string;
}

const REPO_PART = /^[A-Za-z0-9._-]+$/;

/**
 * Accepts "owner/repo", "repo" (with a default owner), or any github.com URL of a repository.
 * Returns null when the input cannot be a repository reference.
 */
export function parseRepoRef(input: string, defaultOwner = ''): RepoRef | null {
  const raw = String(input || '').trim();
  if (!raw) return null;

  let owner = '';
  let repo = '';

  const urlMatch = raw.match(/github\.com[/:]([^/\s]+)\/([^/\s?#]+)/i);
  if (urlMatch) {
    owner = urlMatch[1];
    repo = urlMatch[2];
  } else if (raw.includes('/')) {
    const parts = raw.split('/').filter(Boolean);
    if (parts.length !== 2) return null;
    [owner, repo] = parts;
  } else {
    owner = defaultOwner;
    repo = raw;
  }

  repo = repo.replace(/\.git$/i, '');
  if (!owner || !repo || !REPO_PART.test(owner) || !REPO_PART.test(repo)) return null;
  return { owner, repo };
}

/** Lower-cased "owner/name" key for a github.com repository URL, or '' if it is not one. */
export function repoKeyFromUrl(url: string | undefined | null): string {
  const ref = parseRepoRef(String(url || ''));
  if (!ref || !/github\.com/i.test(String(url || ''))) return '';
  return `${ref.owner}/${ref.repo}`.toLowerCase();
}

/** Lower-cased "owner/name" a project is tied to: its import source, else its repo link. */
export function projectRepoKey(project: { githubRepo?: string; repoUrl?: string }): string {
  const explicit = String(project.githubRepo || '').trim().toLowerCase();
  return explicit || repoKeyFromUrl(project.repoUrl);
}

/* -------------------------------------------------------------------------- */
/* Contribution calendar                                                      */
/* -------------------------------------------------------------------------- */

function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function intensityLevel(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 4) return Math.min(4, count);
  const ratio = count / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}

export interface ContributionCalendar {
  /** 7 rows (Sunday..Saturday) x `weeks` columns, intensity 0..4. Future days are 0. */
  matrix: number[][];
  monthLabels: ContributionMonthLabel[];
  total: number;
  activeDays: number;
}

/**
 * Lays real per-day counts onto a GitHub-style calendar that ends in the week of `endDate`.
 */
export function buildContributionCalendar(
  dailyCounts: Record<string, number>,
  endDate: Date = new Date(),
  weeks = 26
): ContributionCalendar {
  const safeWeeks = Math.max(1, Math.min(53, Math.floor(weeks)));
  const end = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));
  // Start on the Sunday of the first week column
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - end.getUTCDay() - (safeWeeks - 1) * 7);

  const raw: number[][] = Array.from({ length: 7 }, () => new Array(safeWeeks).fill(0));
  const monthLabels: ContributionMonthLabel[] = [];
  let total = 0;
  let activeDays = 0;
  let max = 0;
  let lastMonth = -1;

  for (let col = 0; col < safeWeeks; col++) {
    for (let row = 0; row < 7; row++) {
      const day = new Date(start);
      day.setUTCDate(start.getUTCDate() + col * 7 + row);
      if (day.getTime() > end.getTime()) continue;
      const count = Math.max(0, Number(dailyCounts[toDayKey(day)]) || 0);
      raw[row][col] = count;
      total += count;
      if (count > 0) activeDays += 1;
      if (count > max) max = count;
      if (row === 0 && day.getUTCMonth() !== lastMonth) {
        // Only label a month when its first visible week starts in it
        if (lastMonth !== -1 || day.getUTCDate() <= 7) {
          monthLabels.push({ column: col, label: MONTH_NAMES[day.getUTCMonth()] });
        }
        lastMonth = day.getUTCMonth();
      }
    }
  }

  const matrix = raw.map((row) => row.map((count) => intensityLevel(count, max)));
  return { matrix, monthLabels, total, activeDays };
}

/** Real counts per calendar month for the 12 months ending at `endDate`. */
export function monthlyCountsFromDaily(
  dailyCounts: Record<string, number>,
  endDate: Date = new Date()
): MonthlyContributionPoint[] {
  const points: MonthlyContributionPoint[] = [];
  for (let back = 11; back >= 0; back--) {
    const cursor = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth() - back, 1));
    const prefix = cursor.toISOString().slice(0, 7);
    let count = 0;
    for (const [day, value] of Object.entries(dailyCounts)) {
      if (day.startsWith(prefix)) count += Math.max(0, Number(value) || 0);
    }
    points.push({ month: MONTH_NAMES[cursor.getUTCMonth()], count });
  }
  return points;
}

/** Counts public events per UTC day (used when no token is available for the real calendar). */
export function dailyCountsFromEvents(
  events: Array<{ created_at?: string; type?: string }>
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const event of Array.isArray(events) ? events : []) {
    const stamp = Date.parse(event?.created_at || '');
    if (Number.isNaN(stamp)) continue;
    const key = new Date(stamp).toISOString().slice(0, 10);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

/* -------------------------------------------------------------------------- */
/* Commit feed                                                                */
/* -------------------------------------------------------------------------- */

interface RawCommit {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: { name?: string; date?: string } | null;
    committer?: { name?: string; date?: string } | null;
  };
  author?: { login?: string } | null;
}

export function normalizeCommit(raw: RawCommit, repoFullName: string): GitHubCommitItem | null {
  const sha = String(raw?.sha || '');
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) return null;
  const firstLine = String(raw?.commit?.message || '').split('\n')[0].trim();
  const message = firstLine.length > 140 ? `${firstLine.slice(0, 137)}…` : firstLine;
  const date = raw?.commit?.author?.date || raw?.commit?.committer?.date || '';
  const repoUrl = `https://github.com/${repoFullName}`;
  return {
    sha,
    shortSha: sha.slice(0, 7),
    message: message || '(no commit message)',
    repo: repoFullName.split('/')[1] || repoFullName,
    repoFullName,
    repoUrl,
    url: raw?.html_url || `${repoUrl}/commit/${sha}`,
    date,
    authorName: raw?.author?.login || raw?.commit?.author?.name || '',
  };
}

/** Newest first, de-duplicated by SHA, capped at `limit`. */
export function mergeCommitFeeds(feeds: GitHubCommitItem[][], limit = 12): GitHubCommitItem[] {
  const seen = new Set<string>();
  const merged: GitHubCommitItem[] = [];
  for (const feed of feeds) {
    for (const commit of feed) {
      if (!commit || seen.has(commit.sha)) continue;
      seen.add(commit.sha);
      merged.push(commit);
    }
  }
  merged.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  return merged.slice(0, Math.max(1, limit));
}

/** "just now", "5m ago", "3h ago", "2d ago", or a short date for anything older than a month. */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const stamp = Date.parse(iso);
  if (Number.isNaN(stamp)) return '';
  const diffSec = Math.max(0, Math.round((now.getTime() - stamp) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)}d ago`;
  const d = new Date(stamp);
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/* -------------------------------------------------------------------------- */
/* Repository -> portfolio Project                                            */
/* -------------------------------------------------------------------------- */

const BOILERPLATE_README_MARKERS = [
  'run and deploy your ai studio app',
  'welcome to your lovable project',
  'this project was bootstrapped with',
  'this is a [next.js](https://nextjs.org) project bootstrapped',
  'this template provides a minimal setup to get react working in vite',
  'getting started with create react app',
];

/** True for untouched generator READMEs that say nothing about the actual project. */
export function isBoilerplateReadme(markdown: string): boolean {
  const text = String(markdown || '').toLowerCase();
  if (text.trim().length < 40) return true;
  return BOILERPLATE_README_MARKERS.some((marker) => text.includes(marker));
}

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:-]+$/, '')}…`;
}

export interface ReadmeSummary {
  paragraphs: string[];
  bullets: string[];
}

/** Pulls the opening prose paragraphs and the first bullet list out of a README. */
export function extractReadmeSummary(markdown: string): ReadmeSummary {
  if (isBoilerplateReadme(markdown)) return { paragraphs: [], bullets: [] };

  const paragraphs: string[] = [];
  const bullets: string[] = [];
  let buffer: string[] = [];
  let inCode = false;

  const flush = () => {
    const text = stripInlineMarkdown(buffer.join(' '));
    buffer = [];
    if (text.length >= 30 && paragraphs.length < 3) paragraphs.push(text);
  };

  for (const rawLine of String(markdown).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('```') || line.startsWith('~~~')) {
      inCode = !inCode;
      flush();
      continue;
    }
    if (inCode) continue;
    if (!line) {
      flush();
      continue;
    }
    if (/^#{1,6}\s/.test(line) || /^[=-]{3,}$/.test(line) || line.startsWith('|') || line.startsWith('>')) {
      flush();
      continue;
    }
    const bulletMatch = line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (bulletMatch) {
      flush();
      const item = stripInlineMarkdown(bulletMatch[1]);
      // Skip install/command style bullets; keep descriptive ones
      if (item.length >= 12 && bullets.length < 6 && !/^(npm|yarn|pnpm|bun|git|cd|pip)\s/i.test(item)) {
        bullets.push(clip(item, 120));
      }
      continue;
    }
    // Badge-only or image-only lines add nothing
    if (!stripInlineMarkdown(line)) continue;
    buffer.push(line);
  }
  flush();

  return { paragraphs, bullets };
}

/** "bongoscript_project" -> "Bongoscript Project"; keeps names that already use capitals. */
export function humanizeRepoName(name: string): string {
  const cleaned = String(name || '')
    .replace(/[-_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Untitled Project';
  return cleaned
    .split(' ')
    .map((word) => (/[A-Z]/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}

export function slugifyProjectId(name: string): string {
  const slug = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `project-${Date.now().toString(36)}`;
}

export function guessProjectCategory(
  languages: string[],
  topics: string[],
  text: string
): Project['category'] {
  const langs = languages.map((l) => l.toLowerCase());
  const haystack = `${topics.join(' ')} ${text}`.toLowerCase();
  const has = (...words: string[]) => words.some((w) => haystack.includes(w));

  if (has('esp32', 'esp8266', 'arduino', 'iot', 'mqtt', 'raspberry', 'firmware', 'sensor')) return 'IoT';
  if (has('compiler', 'interpreter', 'transpil', 'lexer', 'parser', 'kernel', 'operating system')) {
    return 'Systems';
  }
  if (
    has('machine learning', 'deep learning', 'neural', 'llm', 'gemini', 'openai', 'computer vision') ||
    langs[0] === 'jupyter notebook'
  ) {
    return 'AI';
  }
  if (['c', 'c++', 'rust', 'go', 'assembly', 'yacc', 'lex', 'zig'].includes(langs[0] || '')) {
    return 'Systems';
  }
  return 'Web';
}

const BADGE_BY_CATEGORY: Record<Project['category'], ProjectBadgeType> = {
  Web: 'code',
  AI: 'brain',
  IoT: 'iot',
  Systems: 'code',
};

export interface RepoImportInput {
  repo: GitHubRepo & { owner?: { login?: string } };
  /** GitHub /languages response: language name -> bytes of code */
  languages: Record<string, number>;
  readme: string;
  /**
   * GitHub login of the portfolio owner. A repository owned by someone else is a
   * collaboration and is imported as a "Team Project".
   */
  portfolioOwner?: string;
}

/**
 * Builds a portfolio Project from real repository data. Descriptions come from the repo
 * description and README; when those are empty the fields stay factual (languages, dates)
 * and no metrics are made up.
 */
export function buildProjectFromRepo(input: RepoImportInput): Project {
  const { repo, languages, readme, portfolioOwner } = input;
  const owner = repo.owner?.login || (repo.full_name || '').split('/')[0] || '';
  const fullName = repo.full_name || (owner ? `${owner}/${repo.name}` : repo.name);
  const isPrivate = Boolean(repo.private);
  const isCollaboration = Boolean(
    portfolioOwner && owner && owner.toLowerCase() !== portfolioOwner.toLowerCase()
  );

  const totalBytes = Object.values(languages || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const languageShares = Object.entries(languages || {})
    .map(([name, bytes]) => ({
      name,
      percent: totalBytes > 0 ? Math.round(((Number(bytes) || 0) / totalBytes) * 100) : 0,
    }))
    .sort((a, b) => b.percent - a.percent);
  const languageNames = languageShares.map((l) => l.name);
  const primaryLanguage = repo.language || languageNames[0] || 'Code';

  const summary = extractReadmeSummary(readme);
  const topics = Array.isArray(repo.topics) ? repo.topics.filter(Boolean) : [];
  const displayName = humanizeRepoName(repo.name);

  const repoDescription = stripInlineMarkdown(String(repo.description || ''));
  const description = clip(
    repoDescription || summary.paragraphs[0] || `${primaryLanguage} project: ${displayName}.`,
    170
  );
  const longDescription = clip(
    summary.paragraphs.length > 0
      ? summary.paragraphs.slice(0, 2).join(' ')
      : repoDescription || description,
    480
  );

  const highlights: string[] = summary.bullets.slice(0, 3);
  if (highlights.length < 3 && languageShares.length > 0) {
    highlights.push(
      `Built with ${languageShares
        .slice(0, 3)
        .map((l) => `${l.name} ${l.percent}%`)
        .join(', ')}`
    );
  }
  const pushed = Date.parse(repo.pushed_at || repo.updated_at || '');
  const pushedLabel = Number.isNaN(pushed)
    ? ''
    : `${MONTH_NAMES[new Date(pushed).getUTCMonth()]} ${new Date(pushed).getUTCFullYear()}`;
  if (highlights.length < 3 && pushedLabel) {
    highlights.push(`Last updated ${pushedLabel}`);
  }
  if (highlights.length < 3 && topics.length > 0) {
    highlights.push(`Topics: ${topics.slice(0, 4).join(', ')}`);
  }
  if (highlights.length === 0) highlights.push(description);
  if (isCollaboration) {
    // Make the shared authorship explicit instead of implying sole ownership
    highlights.splice(Math.min(highlights.length, 2), highlights.length >= 3 ? 1 : 0, `Team project with ${owner}`);
  }

  const tags: string[] = [];
  for (const candidate of [...languageNames.slice(0, 3), ...topics.slice(0, 3)]) {
    const label = candidate.trim();
    if (label && !tags.some((t) => t.toLowerCase() === label.toLowerCase())) tags.push(label);
    if (tags.length >= 5) break;
  }
  if (tags.length === 0) tags.push(primaryLanguage);

  const category = guessProjectCategory(
    languageNames.length > 0 ? languageNames : [primaryLanguage],
    topics,
    `${repo.name} ${description} ${longDescription}`
  );

  const homepage = String(repo.homepage || '').trim();
  const demoUrl = /^https?:\/\//i.test(homepage) ? homepage : undefined;
  const topShare = languageShares[0];

  return {
    id: slugifyProjectId(repo.name),
    name: displayName,
    description,
    longDescription,
    highlights,
    // Private repositories are shown as case studies with no public source link
    repoUrl: isPrivate ? '' : repo.html_url || `https://github.com/${fullName}`,
    githubRepo: fullName,
    demoUrl,
    image: isPrivate
      ? DEFAULT_PROJECT_IMAGE
      : `https://opengraph.githubassets.com/portfolio/${fullName}`,
    tags,
    category,
    badgeType: BADGE_BY_CATEGORY[category],
    featured: true,
    stars: Math.max(0, repo.stargazers_count || 0),
    language: primaryLanguage,
    status: isCollaboration ? 'Team Project' : isPrivate ? 'Case Study' : 'Public Repository',
    metricValue: topShare ? `${topShare.percent}%` : primaryLanguage,
    metricLabel: topShare ? `${topShare.name} codebase` : 'Primary language',
    archTag: tags.slice(0, 3).join(' · '),
    latencyOrStat: pushedLabel
      ? `Updated ${pushedLabel}`
      : isCollaboration
        ? 'Team project'
        : isPrivate
          ? 'Private'
          : 'Open source',
  };
}

/** Makes `id` unique against the ids already in the CMS by appending -2, -3, ... */
export function ensureUniqueProjectId(id: string, existingIds: string[]): string {
  if (!existingIds.includes(id)) return id;
  let n = 2;
  while (existingIds.includes(`${id}-${n}`)) n += 1;
  return `${id}-${n}`;
}
