import { GitHubRepo, MonthlyContributionPoint } from '../types/github';
import { Project } from '../types/project';

/**
 * Computes a transparent quality/relevance score for sorting public GitHub repositories.
 * Prefers non-fork, non-archived repositories with descriptions, stars, and forks.
 */
export function scoreRepository(repo: GitHubRepo): number {
  if (repo.archived) return -1000;
  let score = 0;
  if (!repo.fork) score += 100;
  if (repo.description && repo.description.trim().length > 10) score += 25;
  if (repo.language) score += 10;
  score += (repo.stargazers_count || 0) * 5;
  score += (repo.forks_count || 0) * 2;
  return score;
}

/**
 * Ranks and returns the top N repositories using transparent criteria:
 * non-fork, non-archived, stars, forks, and description completeness.
 */
export function rankRepositories(repos: GitHubRepo[], limit = 5): GitHubRepo[] {
  if (!Array.isArray(repos)) return [];
  return [...repos]
    .filter((r) => !r.archived)
    .sort((a, b) => {
      const diff = scoreRepository(b) - scoreRepository(a);
      if (diff !== 0) return diff;
      return (b.stargazers_count || 0) - (a.stargazers_count || 0);
    })
    .slice(0, Math.max(1, limit));
}

/**
 * Sorts non-archived repositories by most recent update/push timestamp descending.
 */
export function sortRecentRepositories(repos: GitHubRepo[], limit = 5): GitHubRepo[] {
  if (!Array.isArray(repos)) return [];
  return [...repos]
    .filter((r) => !r.archived)
    .sort((a, b) => {
      const timeA = Date.parse(a.pushed_at || a.updated_at || '') || 0;
      const timeB = Date.parse(b.pushed_at || b.updated_at || '') || 0;
      return timeB - timeA;
    })
    .slice(0, Math.max(1, limit));
}

/**
 * Sums total stargazers across all fetched repositories.
 */
export function calculateTotalStars(repos: GitHubRepo[]): number {
  if (!Array.isArray(repos)) return 0;
  return repos.reduce((sum, repo) => sum + Math.max(0, repo.stargazers_count || 0), 0);
}

/**
 * Filters portfolio projects by category ('All' | 'Web' | 'AI' | 'IoT' | 'Systems'),
 * featured flag, and optional search query.
 */
export function filterProjects(
  allProjects: Project[],
  options: {
    showAll?: boolean;
    category?: string;
    query?: string;
  } = {}
): Project[] {
  const { showAll = false, category = 'All', query = '' } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return allProjects.filter((project) => {
    if (!showAll && !project.featured && category === 'All' && !normalizedQuery) {
      return false;
    }
    if (category && category !== 'All' && project.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        project.name,
        project.description,
        project.longDescription,
        ...project.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Computes SVG polyline coordinates and area path for a sparkline chart.
 */
export function generateSparklineSvgPoints(
  points: MonthlyContributionPoint[],
  width = 280,
  height = 52,
  padding = 4
): {
  linePoints: string;
  areaPath: string;
  coordinates: { x: number; y: number; month: string; count: number }[];
} {
  if (!Array.isArray(points) || points.length === 0) {
    return { linePoints: '', areaPath: '', coordinates: [] };
  }

  const counts = points.map((p) => p.count);
  const minVal = Math.min(...counts);
  const maxVal = Math.max(...counts);
  const range = Math.max(1, maxVal - minVal);
  const innerWidth = Math.max(1, width - padding * 2);
  const innerHeight = Math.max(1, height - padding * 2);

  const coordinates = points.map((pt, index) => {
    const x =
      points.length === 1
        ? width / 2
        : Number((padding + (index / (points.length - 1)) * innerWidth).toFixed(1));
    const normalized = (pt.count - minVal) / range;
    const y = Number((padding + innerHeight - normalized * innerHeight).toFixed(1));
    return { x, y, month: pt.month, count: pt.count };
  });

  const linePoints = coordinates.map((c) => `${c.x},${c.y}`).join(' ');
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  const areaPath = `M ${first.x},${height} L ${coordinates
    .map((c) => `${c.x},${c.y}`)
    .join(' L ')} L ${last.x},${height} Z`;

  return { linePoints, areaPath, coordinates };
}
