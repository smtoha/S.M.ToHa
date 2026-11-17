import React, { useCallback, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  GitFork,
  Github,
  KeyRound,
  Link2,
  Lock,
  RefreshCw,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import { Project } from '../types/project';
import { GitHubRepo } from '../types/github';
import { fetchImportableRepos, importProjectFromGitHub } from '../lib/github';
import { ensureUniqueProjectId, formatRelativeTime, projectRepoKey } from '../lib/github-live';

const ADMIN_API_TOKEN_SESSION_KEY = 'sm-toha-admin-api-token';

interface AdminGitHubImportProps {
  defaultUsername: string;
  projects: Project[];
  /** Publishes reviewed projects to the top of the portfolio (called only after confirmation). */
  onImport: (projects: Project[]) => void;
  /** Refreshes the GitHub-owned facts of an existing project without touching edited copy. */
  onResync: (projectId: string, fresh: Project) => void;
  onShowToast: (message: string) => void;
  inputClass: string;
  labelClass: string;
  cardClass: string;
}

function readStoredAdminToken(): string {
  try {
    return window.sessionStorage.getItem(ADMIN_API_TOKEN_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

type RepoScope = 'all' | 'owned' | 'collab' | 'private';

/**
 * Admin control: list the repositories of a GitHub account (owned, private and
 * collaborations), tick the ones to show, review the generated cards and confirm.
 * Nothing is published until "Publish to portfolio" is pressed. Each card is built from
 * the repository's real description, README, languages and star count.
 */
export const AdminGitHubImport: React.FC<AdminGitHubImportProps> = ({
  defaultUsername,
  projects,
  onImport,
  onResync,
  onShowToast,
  inputClass,
  labelClass,
  cardClass,
}) => {
  const [username, setUsername] = useState(defaultUsername);
  const [adminToken, setAdminToken] = useState<string>(() => readStoredAdminToken());
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [busyRepo, setBusyRepo] = useState<string | null>(null);
  const [directRepo, setDirectRepo] = useState('');
  const [syncingAll, setSyncingAll] = useState(false);
  const [scope, setScope] = useState<RepoScope>('all');
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  /** Cards waiting for the owner's confirmation. Not on the portfolio yet. */
  const [review, setReview] = useState<Project[]>([]);
  const [preparing, setPreparing] = useState(false);

  const projectByRepoKey = useMemo(() => {
    const map = new Map<string, Project>();
    for (const project of projects) {
      const key = projectRepoKey(project);
      if (key) map.set(key, project);
    }
    return map;
  }, [projects]);

  const rememberToken = (value: string) => {
    setAdminToken(value);
    try {
      if (value.trim()) window.sessionStorage.setItem(ADMIN_API_TOKEN_SESSION_KEY, value.trim());
      else window.sessionStorage.removeItem(ADMIN_API_TOKEN_SESSION_KEY);
    } catch {
      // Session storage unavailable: the token just lives in memory for this page view
    }
  };

  const loadRepos = useCallback(async () => {
    const name = username.trim();
    if (!name) {
      setError('Enter a GitHub username first.');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    const result = await fetchImportableRepos(name, adminToken);
    setLoading(false);
    setLoaded(true);
    setRepos(result.repos);
    if (result.source !== 'live') {
      setError(result.error || 'GitHub did not return repositories.');
      return;
    }
    if (adminToken.trim() && !result.includesPrivate) {
      setNotice(
        result.privateUnlocked
          ? result.serverHasToken
            ? 'Admin token accepted, but the server GITHUB_TOKEN does not belong to this account, so only public repositories are listed.'
            : 'Admin token accepted, but GITHUB_TOKEN is not set on the server, so only public repositories are listed.'
          : 'Admin token not accepted (check ADMIN_TOKEN on the server). Showing public repositories only.'
      );
    }
  }, [username, adminToken]);

  /** Re-sync an already published project (refreshes GitHub facts only). */
  const resyncRepo = async (repoRef: string, existing: Project) => {
    setBusyRepo(repoRef);
    setError(null);
    const result = await importProjectFromGitHub(repoRef, username.trim(), adminToken);
    setBusyRepo(null);
    if (result.ok === false) {
      setError(result.error);
      return;
    }
    onResync(existing.id, result.project);
    onShowToast(`Re-synced ${existing.name} from GitHub.`);
  };

  /** Build preview cards for the given repositories and put them in the review list. */
  const prepareReview = async (repoRefs: string[]) => {
    const refs = repoRefs.map((r) => r.trim()).filter(Boolean);
    if (refs.length === 0) return;
    setPreparing(true);
    setError(null);
    const prepared: Project[] = [];
    const failed: string[] = [];
    for (const ref of refs) {
      setBusyRepo(ref);
      const result = await importProjectFromGitHub(ref, username.trim(), adminToken);
      if (result.ok === false) {
        failed.push(`${ref}: ${result.error}`);
        continue;
      }
      const key = projectRepoKey(result.project);
      if (projectByRepoKey.has(key)) {
        failed.push(`${ref}: already on the portfolio (use Re-sync instead).`);
        continue;
      }
      prepared.push(result.project);
    }
    setBusyRepo(null);
    setPreparing(false);
    if (failed.length > 0) setError(failed.join(' '));
    if (prepared.length > 0) {
      setReview((prev) => {
        const seen = new Set(prev.map((p) => projectRepoKey(p)));
        return [...prev, ...prepared.filter((p) => !seen.has(projectRepoKey(p)))];
      });
      setSelected(new Set());
    }
  };

  /** The only place projects are actually published. */
  const confirmPublish = () => {
    if (review.length === 0) return;
    const takenIds = projects.map((p) => p.id);
    const toPublish = review.map((project) => {
      const id = ensureUniqueProjectId(project.id, takenIds);
      takenIds.push(id);
      return { ...project, id };
    });
    onImport(toPublish);
    onShowToast(
      toPublish.length === 1
        ? `Published ${toPublish[0].name}. It is live on the portfolio now.`
        : `Published ${toPublish.length} projects. They are live on the portfolio now.`
    );
    setReview([]);
  };

  const toggleSelected = (fullName: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(fullName)) next.delete(fullName);
      else next.add(fullName);
      return next;
    });
  };

  const syncAllImported = async () => {
    const targets = projects.filter((p) => projectRepoKey(p));
    if (targets.length === 0) {
      onShowToast('No projects link to a GitHub repository yet.');
      return;
    }
    setSyncingAll(true);
    setError(null);
    let updated = 0;
    const failed: string[] = [];
    for (const project of targets) {
      const result = await importProjectFromGitHub(
        projectRepoKey(project),
        username.trim(),
        adminToken
      );
      if (result.ok === false) {
        failed.push(project.name);
        continue;
      }
      onResync(project.id, result.project);
      updated += 1;
    }
    setSyncingAll(false);
    if (failed.length > 0) {
      setError(`Could not sync: ${failed.join(', ')}. The repository may be missing, renamed or private.`);
    }
    onShowToast(`Synced ${updated} of ${targets.length} GitHub projects.`);
  };

  const ownerOf = useCallback(
    (repo: GitHubRepo) => (repo.full_name || `${username.trim()}/${repo.name}`).split('/')[0],
    [username]
  );
  const isCollab = useCallback(
    (repo: GitHubRepo) => ownerOf(repo).toLowerCase() !== username.trim().toLowerCase(),
    [ownerOf, username]
  );

  const visibleRepos = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return repos.filter((repo) => {
      if (scope === 'owned' && isCollab(repo)) return false;
      if (scope === 'collab' && !isCollab(repo)) return false;
      if (scope === 'private' && !repo.private) return false;
      if (!q) return true;
      return [repo.full_name || repo.name, repo.description || '', repo.language || '', ...(repo.topics || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [repos, filter, scope, isCollab]);

  const scopeCounts = useMemo(
    () => ({
      all: repos.length,
      owned: repos.filter((r) => !isCollab(r)).length,
      collab: repos.filter((r) => isCollab(r)).length,
      private: repos.filter((r) => r.private).length,
    }),
    [repos, isCollab]
  );

  const buttonPrimary =
    'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold shadow-xs hover:opacity-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';
  const buttonGhost =
    'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DDD2C2] dark:border-[#362E28] text-[#171512] dark:text-[#F5EFE6] text-[11px] font-bold hover:border-[#B86B35] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

  return (
    <div className={cardClass} data-testid="admin-github-import">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
            GITHUB IMPORT
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            Choose Repositories to Show as Projects
          </h2>
          <p className="text-xs text-[#5C5349] dark:text-[#B8AFA4] mt-1 max-w-2xl">
            Tick the repositories you want, review the generated cards, then confirm. Nothing
            goes live until you press Publish. Private repositories appear as case studies with
            no source link, and repositories owned by someone else appear as team projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void syncAllImported()}
          disabled={syncingAll}
          className={buttonGhost}
          title="Refresh stars, language and tags for every project that links to GitHub"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`} />
          <span>{syncingAll ? 'Syncing…' : 'Sync all GitHub projects'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className={labelClass} htmlFor="gh-import-username">
            GitHub username
          </label>
          <div className="relative">
            <Github className="w-4 h-4 text-[#8C8277] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="gh-import-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void loadRepos();
              }}
              placeholder="smtoha"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>
        <div className="md:col-span-5">
          <label className={labelClass} htmlFor="gh-import-admin-token">
            Server admin token (only for private repos)
          </label>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-[#8C8277] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="gh-import-admin-token"
              type="password"
              value={adminToken}
              onChange={(e) => rememberToken(e.target.value)}
              placeholder="Value of ADMIN_TOKEN on the server"
              autoComplete="off"
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>
        <div className="md:col-span-3">
          <button
            type="button"
            onClick={() => void loadRepos()}
            disabled={loading}
            className={`${buttonPrimary} w-full`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Loading…' : loaded ? 'Reload repositories' : 'Load repositories'}</span>
          </button>
        </div>
      </div>

      {/* Import any repository directly, including ones owned by an organisation */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-9">
          <label className={labelClass} htmlFor="gh-import-direct">
            Or paste a repository link
          </label>
          <div className="relative">
            <Link2 className="w-4 h-4 text-[#8C8277] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="gh-import-direct"
              type="text"
              value={directRepo}
              onChange={(e) => setDirectRepo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && directRepo.trim()) {
                  void prepareReview([directRepo.trim()]);
                }
              }}
              placeholder="https://github.com/owner/repository or owner/repository"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>
        <div className="md:col-span-3">
          <button
            type="button"
            onClick={() => void prepareReview([directRepo.trim()])}
            disabled={!directRepo.trim() || busyRepo !== null}
            className={`${buttonGhost} w-full py-2`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{busyRepo === directRepo.trim() && directRepo.trim() ? 'Preparing…' : 'Review link'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 px-3.5 py-2.5 rounded-xl border border-[#E3B8AC] dark:border-[#5C332A] bg-[#FBEDE8] dark:bg-[#2A1814] text-xs font-semibold text-[#8A2E1B] dark:text-[#F0A892]"
        >
          {error}
        </div>
      )}
      {notice && !error && (
        <div className="mt-3 px-3.5 py-2.5 rounded-xl border border-[#E0D6C6] dark:border-[#362E28] bg-[#F4EEE5] dark:bg-[#231E1A] text-xs text-[#5C5349] dark:text-[#B8AFA4]">
          {notice}
        </div>
      )}

      {review.length > 0 && (
        <div
          data-testid="github-import-review"
          className="mt-4 rounded-xl border-2 border-[#B86B35] dark:border-[#D89D70] bg-[#FFF9F0] dark:bg-[#211A14] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                REVIEW BEFORE PUBLISHING
              </div>
              <div className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                {review.length === 1
                  ? '1 project is ready. It is not on the portfolio yet.'
                  : `${review.length} projects are ready. They are not on the portfolio yet.`}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setReview([])} className={buttonGhost}>
                Cancel
              </button>
              <button type="button" onClick={confirmPublish} className={buttonPrimary}>
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {review.length === 1 ? 'Publish to portfolio' : `Publish ${review.length} to portfolio`}
                </span>
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {review.map((project) => (
              <li
                key={projectRepoKey(project) || project.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-[#E5DDD0] dark:border-[#362E28] bg-[#FBF7F0] dark:bg-[#1B1815] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      {project.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#EFE7DA] dark:bg-[#2A241E] text-[9.5px] font-bold uppercase tracking-wide text-[#6E452F] dark:text-[#D89D70]">
                      {project.status}
                    </span>
                    <span className="text-[10.5px] font-mono text-[#7A7167] dark:text-[#A89F94]">
                      {project.category} · {project.language}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#5C5349] dark:text-[#B8AFA4] mt-0.5">
                    {project.description}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#E0D6C6] dark:border-[#362E28] text-[10px] font-mono text-[#5C5349] dark:text-[#B8AFA4]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-[10.5px] text-[#7A7167] dark:text-[#A89F94]">
                    {project.repoUrl
                      ? `Visitors will see a source link to ${project.githubRepo}.`
                      : 'Private repository: visitors will not see a source link.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setReview((prev) =>
                      prev.filter((p) => projectRepoKey(p) !== projectRepoKey(project))
                    )
                  }
                  aria-label={`Remove ${project.name} from this review`}
                  title="Remove from this review"
                  className="p-1.5 rounded-lg border border-[#DDD2C2] dark:border-[#362E28] text-[#5C5349] dark:text-[#B8AFA4] hover:border-[#B86B35] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {loaded && repos.length > 0 && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div role="group" aria-label="Repository type" className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['owned', 'Owned'],
                  ['collab', 'Collaborations'],
                  ['private', 'Private'],
                ] as Array<[RepoScope, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={scope === value}
                  onClick={() => setScope(value)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                    scope === value
                      ? 'bg-[#171512] dark:bg-[#F5EFE6] text-[#FBF7F0] dark:text-[#171512] border-transparent'
                      : 'border-[#DDD2C2] dark:border-[#362E28] text-[#5C5349] dark:text-[#B8AFA4] hover:border-[#B86B35]'
                  }`}
                >
                  {label} <span className="tabular-nums opacity-70">{scopeCounts[value]}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#8C8277] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter repositories…"
                  aria-label="Filter repositories"
                  className={`${inputClass} pl-8 py-1.5`}
                />
              </div>
              <button
                type="button"
                onClick={() => void prepareReview(Array.from(selected))}
                disabled={selected.size === 0 || preparing}
                className={buttonPrimary}
              >
                <Download className={`w-3.5 h-3.5 ${preparing ? 'animate-pulse' : ''}`} />
                <span>
                  {preparing
                    ? 'Preparing…'
                    : selected.size > 0
                      ? `Review selected (${selected.size})`
                      : 'Review selected'}
                </span>
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[#E5DDD0] dark:divide-[#2C2621] rounded-xl border border-[#E5DDD0] dark:border-[#2C2621] max-h-[420px] overflow-y-auto">
            {visibleRepos.map((repo) => {
              const fullName = repo.full_name || `${username.trim()}/${repo.name}`;
              const imported = projectByRepoKey.get(fullName.toLowerCase());
              const isBusy = busyRepo === fullName;
              const inReview = review.some((p) => projectRepoKey(p) === fullName.toLowerCase());
              const collab = isCollab(repo);
              return (
                <li
                  key={fullName}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-2.5 bg-[#FBF7F0] dark:bg-[#1B1815]"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(fullName)}
                    disabled={Boolean(imported) || inReview}
                    onChange={() => toggleSelected(fullName)}
                    aria-label={`Select ${fullName}`}
                    className="w-4 h-4 accent-[#B86B35] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13px] font-extrabold text-[#171512] dark:text-[#F5EFE6] hover:text-[#B86B35] dark:hover:text-[#D89D70] inline-flex items-center gap-1 min-w-0"
                      >
                        <span className="truncate">{collab ? fullName : repo.name}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </a>
                      {repo.private && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#EFE7DA] dark:bg-[#2A241E] text-[9.5px] font-bold uppercase tracking-wide text-[#6E452F] dark:text-[#D89D70]">
                          <Lock className="w-2.5 h-2.5" /> Private
                        </span>
                      )}
                      {collab && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#E3EEF7] dark:bg-[#1B2733] text-[9.5px] font-bold uppercase tracking-wide text-[#35618F] dark:text-[#86A5D6]">
                          <Users className="w-2.5 h-2.5" /> Collaboration
                        </span>
                      )}
                      {repo.fork && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#EFE7DA] dark:bg-[#2A241E] text-[9.5px] font-bold uppercase tracking-wide text-[#5C5349] dark:text-[#B8AFA4]">
                          <GitFork className="w-2.5 h-2.5" /> Fork
                        </span>
                      )}
                      {repo.archived && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#EFE7DA] dark:bg-[#2A241E] text-[9.5px] font-bold uppercase tracking-wide text-[#5C5349] dark:text-[#B8AFA4]">
                          Archived
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#5C5349] dark:text-[#B8AFA4] truncate">
                      {repo.description || 'No description on GitHub yet.'}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px] font-mono text-[#7A7167] dark:text-[#A89F94]">
                      {repo.language && <span>{repo.language}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" /> {repo.stargazers_count}
                      </span>
                      <span>Updated {formatRelativeTime(repo.pushed_at || repo.updated_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {imported && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#438A60] dark:text-[#58B37C]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> On portfolio
                      </span>
                    )}
                    {inReview && !imported && (
                      <span className="text-[11px] font-bold text-[#B86B35] dark:text-[#D89D70]">
                        In review
                      </span>
                    )}
                    {imported ? (
                      <button
                        type="button"
                        onClick={() => void resyncRepo(fullName, imported)}
                        disabled={busyRepo !== null}
                        className={buttonGhost}
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                        <span>{isBusy ? 'Working…' : 'Re-sync'}</span>
                      </button>
                    ) : (
                      !inReview && (
                        <button
                          type="button"
                          onClick={() => void prepareReview([fullName])}
                          disabled={busyRepo !== null}
                          className={buttonGhost}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Preparing…' : 'Review'}</span>
                        </button>
                      )
                    )}
                  </div>
                </li>
              );
            })}
            {visibleRepos.length === 0 && (
              <li className="px-3.5 py-4 text-xs text-[#5C5349] dark:text-[#B8AFA4]">
                No repositories match that filter.
              </li>
            )}
          </ul>
        </div>
      )}

      {loaded && !loading && repos.length === 0 && !error && (
        <p className="mt-4 text-xs text-[#5C5349] dark:text-[#B8AFA4]">
          This account has no repositories to import yet.
        </p>
      )}
    </div>
  );
};
