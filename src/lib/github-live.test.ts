import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContributionCalendar,
  buildProjectFromRepo,
  dailyCountsFromEvents,
  ensureUniqueProjectId,
  extractReadmeSummary,
  formatRelativeTime,
  isBoilerplateReadme,
  mergeCommitFeeds,
  normalizeCommit,
  parseRepoRef,
  projectRepoKey,
} from './github-live';
import { createGitHubService, FetchLike } from './github-service';

test('parseRepoRef accepts URLs, owner/name and bare names, and rejects junk', () => {
  assert.deepEqual(parseRepoRef('https://github.com/smtoha/bongoscript_project'), {
    owner: 'smtoha',
    repo: 'bongoscript_project',
  });
  assert.deepEqual(parseRepoRef('git@github.com:smtoha/S.M.ToHa.git'), { owner: 'smtoha', repo: 'S.M.ToHa' });
  assert.deepEqual(parseRepoRef('rakibulx33/Mira-Robo'), { owner: 'rakibulx33', repo: 'Mira-Robo' });
  assert.deepEqual(parseRepoRef('Synapse', 'smtoha'), { owner: 'smtoha', repo: 'Synapse' });
  assert.equal(parseRepoRef('Synapse'), null);
  assert.equal(parseRepoRef('a/b/c'), null);
  assert.equal(parseRepoRef('owner/re po'), null);
  assert.equal(parseRepoRef(''), null);
});

test('projectRepoKey prefers the import source and falls back to the repo link', () => {
  assert.equal(projectRepoKey({ githubRepo: 'smtoha/ORder-SYstem', repoUrl: '' }), 'smtoha/order-system');
  assert.equal(projectRepoKey({ repoUrl: 'https://github.com/smtoha/Bns' }), 'smtoha/bns');
  assert.equal(projectRepoKey({ repoUrl: 'https://example.com/demo/app' }), '');
});

test('buildContributionCalendar lays real daily counts on a 7-row calendar', () => {
  const end = new Date('2026-11-17T10:00:00Z'); // a Tuesday
  const calendar = buildContributionCalendar(
    { '2026-11-17': 8, '2026-11-16': 2, '2026-11-01': 1, '2020-01-01': 99 },
    end,
    26
  );
  assert.equal(calendar.matrix.length, 7);
  assert.equal(calendar.matrix[0].length, 26);
  assert.equal(calendar.total, 11); // the 2020 day is outside the window
  assert.equal(calendar.activeDays, 3);
  // Tuesday (row 2) of the last week is the busiest day; Wednesday is in the future
  assert.equal(calendar.matrix[2][25], 4);
  assert.equal(calendar.matrix[3][25], 0);
  assert.ok(calendar.monthLabels.some((m) => m.label === 'Nov'));

  const empty = buildContributionCalendar({}, end, 26);
  assert.equal(empty.total, 0);
  assert.ok(empty.matrix.every((row) => row.every((cell) => cell === 0)));
});

test('dailyCountsFromEvents counts events per UTC day and ignores bad dates', () => {
  const counts = dailyCountsFromEvents([
    { created_at: '2026-11-10T19:46:00Z' },
    { created_at: '2026-11-10T02:00:00Z' },
    { created_at: 'not a date' },
    {},
  ]);
  assert.deepEqual(counts, { '2026-11-10': 2 });
});

test('normalizeCommit and mergeCommitFeeds build a newest-first feed with direct commit links', () => {
  const a = normalizeCommit(
    {
      sha: 'd44d4347cb285b5ba74bd9dc0293d54aa8805302',
      html_url: 'https://github.com/smtoha/S.M.ToHa/commit/d44d4347cb285b5ba74bd9dc0293d54aa8805302',
      commit: { message: 'feat: update portfolio\n\nlong body', author: { name: 'S.M. Toha', date: '2026-11-10T19:46:00Z' } },
      author: { login: 'smtoha' },
    },
    'smtoha/S.M.ToHa'
  );
  const b = normalizeCommit(
    { sha: 'abcdef1234567', commit: { message: 'fix parser', author: { date: '2026-04-14T20:29:00Z' } } },
    'smtoha/bongoscript_project'
  );
  assert.ok(a && b);
  assert.equal(a.message, 'feat: update portfolio');
  assert.equal(a.shortSha, 'd44d434');
  assert.equal(b.url, 'https://github.com/smtoha/bongoscript_project/commit/abcdef1234567');
  assert.equal(normalizeCommit({ sha: 'nope' }, 'x/y'), null);

  const merged = mergeCommitFeeds([[b], [a, a]], 5);
  assert.deepEqual(merged.map((c) => c.repo), ['S.M.ToHa', 'bongoscript_project']);
});

test('formatRelativeTime reports minutes, hours and days', () => {
  const now = new Date('2026-11-17T12:00:00Z');
  assert.equal(formatRelativeTime('2026-11-17T11:59:40Z', now), 'just now');
  assert.equal(formatRelativeTime('2026-11-17T11:15:00Z', now), '45m ago');
  assert.equal(formatRelativeTime('2026-11-17T06:00:00Z', now), '6h ago');
  assert.equal(formatRelativeTime('2026-11-10T12:00:00Z', now), '7d ago');
  assert.equal(formatRelativeTime('2026-04-14T12:00:00Z', now), 'Apr 14, 2026');
  assert.equal(formatRelativeTime('garbage', now), '');
});

test('generator READMEs are ignored and real READMEs are summarised', () => {
  assert.ok(isBoilerplateReadme('# Welcome to your Lovable project\n\n## Project info'));
  assert.ok(isBoilerplateReadme('# Run and deploy your AI Studio app\n\nThis contains everything you need'));
  assert.deepEqual(extractReadmeSummary('# Welcome to your Lovable project\n- Vite\n- React'), {
    paragraphs: [],
    bullets: [],
  });

  const summary = extractReadmeSummary(
    [
      '# HomeMeal Manager',
      '',
      'A meal-and-cost manager for a shared household. Members mark which meals they',
      'eat on a monthly **sheet**.',
      '',
      '```',
      'npm install',
      '```',
      '',
      '- `npm run dev` starts the dev server',
      '- Splits grocery costs across all meals',
      '- npm test',
    ].join('\n')
  );
  assert.equal(summary.paragraphs.length, 1);
  assert.ok(summary.paragraphs[0].startsWith('A meal-and-cost manager'));
  assert.ok(!summary.paragraphs[0].includes('**'));
  assert.deepEqual(summary.bullets, ['Splits grocery costs across all meals']);
});

test('buildProjectFromRepo uses only repository facts and hides private source links', () => {
  const publicProject = buildProjectFromRepo({
    repo: {
      name: 'bongoscript_project',
      full_name: 'smtoha/bongoscript_project',
      html_url: 'https://github.com/smtoha/bongoscript_project',
      description: 'Bangla programming language transpiled to C',
      language: 'C',
      stargazers_count: 3,
      forks_count: 0,
      updated_at: '2026-04-14T20:29:44Z',
      pushed_at: '2026-04-14T20:29:44Z',
      fork: false,
      archived: false,
      topics: ['compiler'],
      owner: { login: 'smtoha' },
    },
    languages: { C: 6000, Yacc: 3000, Lex: 1000 },
    readme: '# BongoScript\n\nWrite programs with Bangla keywords and compile them through Flex, Bison and GCC.',
    portfolioOwner: 'smtoha',
  });
  assert.equal(publicProject.id, 'bongoscript-project');
  assert.equal(publicProject.name, 'Bongoscript Project');
  assert.equal(publicProject.description, 'Bangla programming language transpiled to C');
  assert.equal(publicProject.category, 'Systems');
  assert.equal(publicProject.status, 'Public Repository');
  assert.equal(publicProject.stars, 3);
  assert.equal(publicProject.repoUrl, 'https://github.com/smtoha/bongoscript_project');
  assert.equal(publicProject.githubRepo, 'smtoha/bongoscript_project');
  assert.deepEqual(publicProject.tags.slice(0, 3), ['C', 'Yacc', 'Lex']);
  assert.equal(publicProject.metricValue, '60%');
  assert.ok(publicProject.highlights.some((h) => h.includes('C 60%')));
  assert.equal(publicProject.benchmarks, undefined);

  const privateCollab = buildProjectFromRepo({
    repo: {
      name: 'buildiot',
      full_name: 'rakibulx33/buildiot',
      html_url: 'https://github.com/rakibulx33/buildiot',
      description: null,
      language: 'PHP',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-11-09T21:26:20Z',
      fork: false,
      archived: false,
      private: true,
      owner: { login: 'rakibulx33' },
    },
    languages: { PHP: 90, Blade: 10 },
    readme: '# Welcome to your Lovable project',
    portfolioOwner: 'smtoha',
  });
  assert.equal(privateCollab.repoUrl, '');
  assert.equal(privateCollab.status, 'Team Project');
  assert.ok(privateCollab.highlights.includes('Team project with rakibulx33'));
  assert.ok(!privateCollab.image.includes('opengraph'));
  assert.equal(privateCollab.description, 'PHP project: Buildiot.');

  assert.equal(ensureUniqueProjectId('synapse', ['synapse', 'synapse-2']), 'synapse-3');
});

/* ------------------------------ service (mocked fetch) ------------------------------ */

function mockFetch(routes: Record<string, unknown>, calls: string[] = []): FetchLike {
  return async (url, init) => {
    const path = url.replace('https://api.github.com', '');
    calls.push(`${init?.method || 'GET'} ${path}`);
    const key = Object.keys(routes).find((route) => path.startsWith(route));
    if (!key) {
      return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
    }
    const body = routes[key];
    return {
      ok: true,
      status: 200,
      json: async () => body,
      text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
    };
  };
}

const repoFixture = {
  name: 'bongoscript_project',
  full_name: 'smtoha/bongoscript_project',
  html_url: 'https://github.com/smtoha/bongoscript_project',
  description: 'Bangla language',
  language: 'C',
  stargazers_count: 2,
  forks_count: 0,
  updated_at: '2026-04-14T20:29:44Z',
  pushed_at: '2026-04-14T20:29:44Z',
  fork: false,
  archived: false,
  owner: { login: 'smtoha' },
};

test('getActivity returns live numbers from GitHub and never falls back to invented ones', async () => {
  const now = () => new Date('2026-11-17T12:00:00Z');
  const live = await createGitHubService({
    now,
    fetchImpl: mockFetch({
      '/users/smtoha/repos': [repoFixture],
      '/users/smtoha/events/public': [{ created_at: '2026-11-10T19:46:00Z' }],
      '/users/smtoha': { login: 'smtoha', name: 'S.M.Toha', public_repos: 8, followers: 3, following: 1 },
    }),
  }).getActivity('smtoha');
  assert.equal(live.source, 'live');
  assert.equal(live.displayStats.repositoriesLabel, '8');
  assert.equal(live.totalStars, 2);
  assert.equal(live.totalContributions, 1);
  assert.equal(live.contributionSource, 'public-events');
  assert.equal(live.repoStars?.['smtoha/bongoscript_project'], 2);
  assert.equal(live.contributionMatrix.length, 7);

  const down = await createGitHubService({ now, fetchImpl: mockFetch({}) }).getActivity('smtoha');
  assert.equal(down.source, 'unavailable');
  assert.equal(down.totalStars, 0);
  assert.deepEqual(down.topRepositories, []);
  assert.equal(down.displayStats.starsLabel, '–');

  const invalid = await createGitHubService({ now, fetchImpl: mockFetch({}) }).getActivity('../etc');
  assert.equal(invalid.source, 'unavailable');
});

test('getActivity uses the real contribution calendar when a token is configured', async () => {
  const calls: string[] = [];
  const payload = await createGitHubService({
    token: 'test-token',
    now: () => new Date('2026-11-17T12:00:00Z'),
    fetchImpl: mockFetch(
      {
        '/graphql': {
          data: {
            user: {
              contributionsCollection: {
                contributionCalendar: {
                  totalContributions: 321,
                  weeks: [{ contributionDays: [{ date: '2026-11-16', contributionCount: 5 }] }],
                },
              },
            },
          },
        },
        '/users/smtoha/repos': [repoFixture],
        '/users/smtoha': { login: 'smtoha', public_repos: 8 },
      },
      calls
    ),
  }).getActivity('smtoha');
  assert.equal(payload.contributionSource, 'graphql');
  assert.equal(payload.totalContributions, 321);
  assert.ok(calls.includes('POST /graphql'));
  assert.ok(!calls.some((c) => c.includes('/events/public')));
});

test('getRecentCommits merges commits from recently pushed repositories', async () => {
  const feed = await createGitHubService({
    fetchImpl: mockFetch({
      '/users/smtoha/repos': [repoFixture, { ...repoFixture, name: 'forked', full_name: 'smtoha/forked', fork: true }],
      '/repos/smtoha/bongoscript_project/commits': [
        { sha: '174bb7c00000000', commit: { message: 'Replace navbar logo', author: { date: '2026-04-14T20:29:00Z' } } },
      ],
    }),
  }).getRecentCommits('smtoha');
  assert.equal(feed.source, 'live');
  assert.equal(feed.commits.length, 1);
  assert.equal(feed.commits[0].url, 'https://github.com/smtoha/bongoscript_project/commit/174bb7c00000000');
  assert.equal(feed.refreshIntervalSec, 600);
});

test('importRepo refuses private repositories unless the admin unlocked them', async () => {
  const routes = {
    '/repos/smtoha/shopixxobd/languages': { TypeScript: 100 },
    '/repos/smtoha/shopixxobd/readme': '# Welcome to your Lovable project',
    '/repos/smtoha/shopixxobd': { ...repoFixture, name: 'shopixxobd', full_name: 'smtoha/shopixxobd', private: true, language: 'TypeScript' },
  };
  const service = createGitHubService({ token: 't', fetchImpl: mockFetch(routes) });

  const locked = await service.importRepo('shopixxobd', 'smtoha', false);
  assert.equal(locked.ok, false);
  if (locked.ok === false) assert.equal(locked.status, 403);

  const unlocked = await service.importRepo('https://github.com/smtoha/shopixxobd', 'smtoha', true);
  assert.equal(unlocked.ok, true);
  if (unlocked.ok) {
    assert.equal(unlocked.project.status, 'Case Study');
    assert.equal(unlocked.project.repoUrl, '');
  }

  const missing = await service.importRepo('smtoha/nope', 'smtoha', true);
  assert.equal(missing.ok, false);
  if (missing.ok === false) assert.equal(missing.status, 404);

  const bad = await service.importRepo('not a repo!!', 'smtoha', true);
  assert.equal(bad.ok, false);
  if (bad.ok === false) assert.equal(bad.status, 400);
});

test('listRepos only includes private and collaboration repositories for the token owner', async () => {
  const routes = {
    '/user/repos': [repoFixture, { ...repoFixture, name: 'buildiot', full_name: 'rakibulx33/buildiot', private: true }],
    '/users/smtoha/repos': [repoFixture],
    '/user': { login: 'smtoha' },
  };
  const service = createGitHubService({ token: 't', fetchImpl: mockFetch(routes) });

  const publicOnly = await service.listRepos('smtoha', false);
  assert.equal(publicOnly.includesPrivate, false);
  assert.equal(publicOnly.repos.length, 1);

  const withPrivate = await service.listRepos('smtoha', true);
  assert.equal(withPrivate.includesPrivate, true);
  assert.equal(withPrivate.repos.length, 2);

  // A token that belongs to someone else must not expose that person's private repositories
  const otherUser = await service.listRepos('someoneelse', true);
  assert.equal(otherUser.includesPrivate, false);
});
