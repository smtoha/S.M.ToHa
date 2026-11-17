import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rankRepositories,
  sortRecentRepositories,
  calculateTotalStars,
  filterProjects,
  generateSparklineSvgPoints,
} from './project-ranking';
import { monthlyCountsFromDaily } from './github-live';
import { validateContactInput } from './validators';
import { projects } from './site-data';
import { GitHubRepo } from '../types/github';

// Fixture repositories for ranking/sorting tests (not shown anywhere on the site)
const sampleRepos: GitHubRepo[] = [
  { name: 'alpha', html_url: 'https://github.com/example/alpha', description: 'Alpha service for testing', language: 'TypeScript', stargazers_count: 12, forks_count: 2, updated_at: '2026-09-18T12:00:00Z', fork: false, archived: false },
  { name: 'beta', html_url: 'https://github.com/example/beta', description: 'Beta tooling for testing', language: 'Python', stargazers_count: 9, forks_count: 1, updated_at: '2026-10-02T15:30:00Z', fork: false, archived: false },
  { name: 'gamma', html_url: 'https://github.com/example/gamma', description: 'Gamma library for testing', language: 'TypeScript', stargazers_count: 7, forks_count: 1, updated_at: '2026-10-11T09:15:00Z', fork: false, archived: false },
  { name: 'delta', html_url: 'https://github.com/example/delta', description: 'Delta experiment for testing', language: 'C', stargazers_count: 4, forks_count: 0, updated_at: '2026-08-24T18:20:00Z', fork: false, archived: false },
];

test('calculateTotalStars sums stargazers accurately across repositories', () => {
  const total = calculateTotalStars(sampleRepos);
  assert.equal(total, 12 + 9 + 7 + 4);
  assert.equal(calculateTotalStars([]), 0);
});

test('rankRepositories prioritizes non-fork, non-archived repos by score and stars', () => {
  const sample: GitHubRepo[] = [
    {
      name: 'ForkedRepo',
      html_url: 'https://github.com/toha129/ForkedRepo',
      description: 'A forked repo with many stars',
      language: 'JavaScript',
      stargazers_count: 50,
      forks_count: 5,
      updated_at: '2026-01-01T00:00:00Z',
      fork: true,
      archived: false,
    },
    {
      name: 'ArchivedRepo',
      html_url: 'https://github.com/toha129/ArchivedRepo',
      description: 'An archived repository',
      language: 'Python',
      stargazers_count: 500,
      forks_count: 20,
      updated_at: '2026-01-01T00:00:00Z',
      fork: false,
      archived: true,
    },
    {
      name: 'PrimaryProject',
      html_url: 'https://github.com/toha129/PrimaryProject',
      description: 'Original project with solid documentation and stars',
      language: 'TypeScript',
      stargazers_count: 45,
      forks_count: 8,
      updated_at: '2026-05-01T00:00:00Z',
      fork: false,
      archived: false,
    },
  ];

  const ranked = rankRepositories(sample, 5);
  assert.equal(ranked.length, 2); // Archived is excluded
  assert.equal(ranked[0].name, 'PrimaryProject');
  assert.equal(ranked[1].name, 'ForkedRepo');
});

test('sortRecentRepositories orders repositories by most recent updated_at timestamp', () => {
  const recent = sortRecentRepositories(sampleRepos, 3);
  assert.equal(recent.length, 3);
  assert.equal(recent[0].name, 'gamma');
  assert.equal(recent[1].name, 'beta');
  assert.equal(recent[2].name, 'alpha');
});

test('monthlyCountsFromDaily and generateSparklineSvgPoints build 12 real monthly points and valid SVG coordinates', () => {
  const sparkline = monthlyCountsFromDaily(
    { '2026-10-15': 3, '2026-10-16': 2, '2026-11-01': 4, '2025-01-01': 9 },
    new Date('2026-11-17T00:00:00Z')
  );
  assert.equal(sparkline.length, 12);
  assert.equal(sparkline[11].month, 'Nov');
  assert.equal(sparkline[11].count, 4);
  assert.equal(sparkline[10].count, 5);
  // Days outside the 12-month window are not counted
  assert.equal(sparkline.reduce((sum, pt) => sum + pt.count, 0), 9);

  const svg = generateSparklineSvgPoints(sparkline, 240, 48);
  assert.equal(svg.coordinates.length, 12);
  assert.ok(svg.linePoints.includes(','));
  assert.ok(svg.areaPath.startsWith('M '));
});

test('filterProjects returns the featured projects by default and everything when showAll is true', () => {
  const initial = filterProjects(projects, { showAll: false });
  assert.ok(initial.length >= 4);
  assert.ok(initial.every((p) => p.featured));
  assert.equal(initial[0].name, 'OrderFlow AI');

  const expanded = filterProjects(projects, { showAll: true });
  assert.equal(expanded.length, projects.length);
  assert.ok(expanded.length > initial.length);

  const iotOnly = filterProjects(projects, { showAll: true, category: 'IoT' });
  assert.deepEqual(iotOnly.map((p) => p.id).sort(), ['iot-energy-monitor', 'mira-robo']);

  const searched = filterProjects(projects, { showAll: true, query: 'Bison' });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'bongoscript');
});

test('every project is backed by real data: no dead toha129 links and no invented star counts', () => {
  for (const project of projects) {
    assert.ok(!project.repoUrl.includes('toha129'), `${project.id} links to the old account`);
    assert.equal(project.stars, 0, `${project.id} ships with a hard-coded star count`);
    if (project.status !== 'Public Repository') continue;
    assert.ok(project.repoUrl.startsWith('https://github.com/'), `${project.id} needs a repo link`);
  }
  const ids = projects.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const removed of ['tradingspark', 'tender-package-builder', 'banglish-compiler']) {
    assert.ok(!ids.includes(removed));
  }
});

test('validateContactInput rejects invalid inputs and sanitizes valid submissions', () => {
  const emptyResult = validateContactInput({ name: '', email: 'bad-email', message: 'short' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactInput({
    name: '  Sarah Ahmed  ',
    email: 'sarah@example.com',
    subject: '  IoT Consultation  ',
    message: 'Hello Toha, we would love to discuss an ESP32 telemetry prototype.',
  });
  assert.equal(validResult.valid, true);
  assert.equal(validResult.sanitized?.name, 'Sarah Ahmed');
  assert.equal(validResult.sanitized?.email, 'sarah@example.com');
  assert.equal(validResult.sanitized?.subject, 'IoT Consultation');
});

test('assistant guide includes both GiKPiK.tech and BuildIoT BD (https://buildiotbd.com/) company briefs and responses', async () => {
  const { GIKPIK_PROJECT_BRIEFS, buildCuratedGuideFallback } = await import('./assistant-guide');
  assert.ok(GIKPIK_PROJECT_BRIEFS['buildiot-hardware']);
  assert.ok(GIKPIK_PROJECT_BRIEFS['buildiot-hardware'].message.en.includes('https://buildiotbd.com/'));

  const enReply = buildCuratedGuideFallback('Tell me about your companies GiKPiK and BuildIoT', 'en');
  assert.ok(enReply.includes('GiKPiK.tech'));
  assert.ok(enReply.includes('BuildIoT BD'));
  assert.ok(enReply.includes('https://buildiotbd.com/'));

  const bnReply = buildCuratedGuideFallback('আপনার কোম্পানি গিকপিক ও বিল্ডআইওটি সম্পর্কে বলুন', 'bn');
  assert.ok(bnReply.includes('GiKPiK.tech'));
  assert.ok(bnReply.includes('BuildIoT BD'));
  assert.ok(bnReply.includes('https://buildiotbd.com/'));
});

test('assistant guide dynamically detects case-study, filter, quote, and navigation actions and generates page-aware prompts', async () => {
  const {
    detectDeterministicAgentActions,
    getDynamicQuickPrompts,
    buildCuratedGuideFallback,
  } = await import('./assistant-guide');

  const caseStudyActions = detectDeterministicAgentActions(
    'Open OrderFlow AI case study & architecture'
  );
  assert.equal(caseStudyActions.length, 1);
  assert.equal(caseStudyActions[0].type, 'open_case_study');
  if (caseStudyActions[0].type === 'open_case_study') {
    assert.equal(caseStudyActions[0].projectId, 'orderflow-ai');
  }

  const hardwareQuoteActions = detectDeterministicAgentActions(
    'Pre-fill BuildIoT BD hardware supply inquiry'
  );
  assert.equal(hardwareQuoteActions.length, 1);
  assert.equal(hardwareQuoteActions[0].type, 'prefill_gikpik_brief');
  if (hardwareQuoteActions[0].type === 'prefill_gikpik_brief') {
    assert.equal(hardwareQuoteActions[0].packageId, 'buildiot-hardware');
  }

  const projectsPrompts = getDynamicQuickPrompts('projects', 'en');
  const researchPrompts = getDynamicQuickPrompts('research', 'en');
  assert.notDeepEqual(projectsPrompts, researchPrompts);
  assert.ok(projectsPrompts.some((p) => p.includes('OrderFlow AI')));
  assert.ok(researchPrompts.some((p) => p.includes('NILM')));

  const githubReply = buildCuratedGuideFallback('How many GitHub stars and repos does he have?', 'en', {
    githubStats: {
      publicRepos: 31,
      followers: 64,
      totalStars: 412,
      topRepos: [{ name: 'ShopixxoBD', stars: 120, language: 'TypeScript' }],
    },
  });
  assert.ok(githubReply.includes('412★'));
  assert.ok(githubReply.includes('**31** public repositories'));

  // Without live stats the assistant quotes no numbers at all
  const noStatsReply = buildCuratedGuideFallback('How many GitHub stars and repos does he have?', 'en');
  assert.ok(noStatsReply.includes('github.com/smtoha'));
  assert.ok(!/\d+★/.test(noStatsReply));
});

test('buildChronologicalTimeline orders projects chronologically (asc & desc) with milestones and progress ratios', async () => {
  const { buildChronologicalTimeline } = await import('./project-timeline');

  const ascTimeline = buildChronologicalTimeline(projects, 'asc');
  const last = projects.length - 1;
  assert.equal(ascTimeline.length, projects.length);
  // Undated work sorts first; dated projects follow their real repository start dates
  assert.equal(ascTimeline[0].project.id, 'iot-energy-monitor');
  assert.equal(ascTimeline[0].year, 'Earlier');
  assert.equal(ascTimeline[0].commitCount, 0);
  assert.equal(ascTimeline[0].stepNumber, '01');
  assert.equal(ascTimeline[0].progressRatio, 0);

  assert.equal(ascTimeline[last].project.id, 'mira-robo');
  assert.equal(ascTimeline[last].year, '2026');
  assert.equal(ascTimeline[last].progressRatio, 1);

  const bongo = ascTimeline.find((m) => m.project.id === 'bongoscript');
  assert.equal(bongo?.commitCount, 11);
  assert.equal(bongo?.periodEn, 'Q2 2026');

  const descTimeline = buildChronologicalTimeline(projects, 'desc');
  assert.equal(descTimeline.length, projects.length);
  assert.equal(descTimeline[0].project.id, 'mira-robo');
  assert.equal(descTimeline[last].project.id, 'iot-energy-monitor');
});

test('computeTimelineSvgGeometry calculates valid SVG cubic Bezier paths, partial paths, and alternating nodes', async () => {
  const { computeTimelineSvgGeometry } = await import('./project-timeline');

  const emptyGeo = computeTimelineSvgGeometry(0);
  assert.equal(emptyGeo.nodes.length, 0);
  assert.equal(emptyGeo.fullPathD, '');

  const geo = computeTimelineSvgGeometry(6, {
    width: 1000,
    rowHeight: 320,
    topPadding: 110,
    bottomPadding: 110,
    amplitude: 56,
  });

  assert.equal(geo.nodes.length, 6);
  assert.equal(geo.partialPathsByIndex.length, 6);
  assert.equal(geo.nodes[0].anchorSide, 'left');
  assert.equal(geo.nodes[1].anchorSide, 'right');
  assert.ok(geo.nodes[0].x < geo.centerX);
  assert.ok(geo.nodes[1].x > geo.centerX);
  assert.ok(geo.fullPathD.startsWith('M 500'));
  assert.ok(geo.fullPathD.includes(' C '));
  assert.equal(geo.partialPathsByIndex[5], geo.fullPathD);
  assert.ok(geo.partialPathsByIndex[0].length < geo.partialPathsByIndex[5].length);
});



