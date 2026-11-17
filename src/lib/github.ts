import {
  GitHubActivityPayload,
  GitHubCommitsPayload,
  GitHubRepo,
  GitHubRepoListPayload,
} from '../types/github';
import { Project } from '../types/project';
import { buildUnavailableActivityPayload } from './github-service';
import { siteMetadata } from './site-data';

/**
 * Placeholder shown before the first response arrives (and if GitHub cannot be reached).
 * It contains no numbers: the UI shows dashes and an empty calendar instead of invented data.
 */
export function buildEmptyGitHubPayload(
  username: string = siteMetadata.githubUsername
): GitHubActivityPayload {
  return buildUnavailableActivityPayload(username);
}

export async function fetchGitHubActivity(
  username: string = siteMetadata.githubUsername,
  options: { forceRefresh?: boolean } = {}
): Promise<GitHubActivityPayload> {
  try {
    const refresh = options.forceRefresh ? '&refresh=1' : '';
    const response = await fetch(`/api/github?username=${encodeURIComponent(username)}${refresh}`);
    if (!response.ok) return buildEmptyGitHubPayload(username);
    const data = (await response.json()) as GitHubActivityPayload;
    if (!data || !data.profile || !Array.isArray(data.topRepositories)) {
      return buildEmptyGitHubPayload(username);
    }
    return data;
  } catch {
    return buildEmptyGitHubPayload(username);
  }
}

export async function fetchGitHubCommits(
  username: string = siteMetadata.githubUsername
): Promise<GitHubCommitsPayload> {
  const unavailable: GitHubCommitsPayload = {
    username,
    commits: [],
    source: 'unavailable',
    fetchedAt: new Date().toISOString(),
    refreshIntervalSec: 600,
  };
  try {
    const response = await fetch(`/api/github/commits?username=${encodeURIComponent(username)}`);
    if (!response.ok) return unavailable;
    const data = (await response.json()) as GitHubCommitsPayload;
    return data && Array.isArray(data.commits) ? data : unavailable;
  } catch {
    return unavailable;
  }
}

export interface AdminRepoListResponse extends GitHubRepoListPayload {
  privateUnlocked?: boolean;
  serverHasToken?: boolean;
}

function adminHeaders(adminToken?: string): Record<string, string> {
  const token = (adminToken || '').trim();
  return token ? { 'x-admin-token': token } : {};
}

/** Admin: repositories that can be imported (private ones only with a valid admin token). */
export async function fetchImportableRepos(
  username: string,
  adminToken?: string
): Promise<AdminRepoListResponse> {
  try {
    const response = await fetch(`/api/github/repos?username=${encodeURIComponent(username)}`, {
      headers: adminHeaders(adminToken),
    });
    const data = (await response.json()) as AdminRepoListResponse;
    if (data && Array.isArray(data.repos)) return data;
  } catch {
    // fall through to the error payload below
  }
  return {
    username,
    repos: [] as GitHubRepo[],
    includesPrivate: false,
    source: 'unavailable',
    error: 'Could not reach the server. Check your connection and try again.',
  };
}

/** Admin: build a Project from one repository ("owner/name", "name" or a github.com URL). */
export async function importProjectFromGitHub(
  repo: string,
  username: string,
  adminToken?: string
): Promise<{ ok: true; project: Project } | { ok: false; error: string }> {
  try {
    const response = await fetch(
      `/api/github/import?repo=${encodeURIComponent(repo)}&username=${encodeURIComponent(username)}`,
      { headers: adminHeaders(adminToken) }
    );
    const data = (await response.json()) as { ok?: boolean; project?: Project; error?: string };
    if (response.ok && data?.ok && data.project) return { ok: true, project: data.project };
    return { ok: false, error: data?.error || 'Import failed.' };
  } catch {
    return { ok: false, error: 'Could not reach the server. Check your connection and try again.' };
  }
}
