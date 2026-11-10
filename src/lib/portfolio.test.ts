import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rankRepositories,
  sortRecentRepositories,
  calculateTotalStars,
  filterProjects,
  generateContributionMatrix,
  computeMonthlySparkline,
  generateSparklineSvgPoints,
} from './project-ranking';
import { validateContactInput } from './validators';
import { projects, fallbackGitHubRepos } from './site-data';
import { GitHubRepo } from '../types/github';

test('calculateTotalStars sums stargazers accurately across repositories', () => {
  const total = calculateTotalStars(fallbackGitHubRepos);
  assert.equal(total, 120 + 95 + 72 + 48 + 36);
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
  const recent = sortRecentRepositories(fallbackGitHubRepos, 3);
  assert.equal(recent.length, 3);
  assert.equal(recent[0].name, 'Tender-Package-Builder');
  assert.equal(recent[1].name, 'TradingSpark');
  assert.equal(recent[2].name, 'ShopixxoBD');
});

test('computeMonthlySparkline and generateSparklineSvgPoints build 12 monthly points and valid SVG coordinates', () => {
  const matrix = generateContributionMatrix(129);
  const sparkline = computeMonthlySparkline(matrix, ['2026-10-15T12:00:00Z']);
  assert.equal(sparkline.length, 12);
  assert.equal(sparkline[0].month, 'Jan');
  assert.equal(sparkline[11].month, 'Dec');
  assert.ok(sparkline.every((pt) => pt.count > 0));

  const svg = generateSparklineSvgPoints(sparkline, 240, 48);
  assert.equal(svg.coordinates.length, 12);
  assert.ok(svg.linePoints.includes(','));
  assert.ok(svg.areaPath.startsWith('M '));
});

test('filterProjects returns 4 featured projects by default and all 6 when showAll is true', () => {
  const initial = filterProjects(projects, { showAll: false });
  assert.equal(initial.length, 4);
  assert.deepEqual(
    initial.map((p) => p.name),
    ['ShopixxoBD', 'TradingSpark', 'Tender Package Builder', 'IoT Energy Monitor']
  );

  const expanded = filterProjects(projects, { showAll: true });
  assert.equal(expanded.length, 6);

  const aiOnly = filterProjects(projects, { showAll: true, category: 'AI' });
  assert.equal(aiOnly.length, 2);

  const searched = filterProjects(projects, { showAll: true, query: 'ESP32' });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'iot-energy-monitor');
});

test('generateContributionMatrix returns 4x36 deterministic grid with values 0..4', () => {
  const grid = generateContributionMatrix(129);
  assert.equal(grid.length, 4);
  assert.equal(grid[0].length, 36);
  for (const row of grid) {
    for (const cell of row) {
      assert.ok(cell >= 0 && cell <= 4);
    }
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
    'Open TradingSpark case study & architecture'
  );
  assert.equal(caseStudyActions.length, 1);
  assert.equal(caseStudyActions[0].type, 'open_case_study');
  if (caseStudyActions[0].type === 'open_case_study') {
    assert.equal(caseStudyActions[0].projectId, 'tradingspark');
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
  assert.ok(projectsPrompts.some((p) => p.includes('TradingSpark')));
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
  assert.ok(githubReply.includes('31+'));
});

test('buildChronologicalTimeline orders projects chronologically (asc & desc) with milestones and progress ratios', async () => {
  const { buildChronologicalTimeline } = await import('./project-timeline');

  const ascTimeline = buildChronologicalTimeline(projects, 'asc');
  assert.equal(ascTimeline.length, 6);
  assert.equal(ascTimeline[0].project.id, 'synapse');
  assert.equal(ascTimeline[0].year, '2023');
  assert.equal(ascTimeline[0].stepNumber, '01');
  assert.equal(ascTimeline[0].progressRatio, 0);

  assert.equal(ascTimeline[5].project.id, 'shopixxobd');
  assert.equal(ascTimeline[5].year, '2026');
  assert.equal(ascTimeline[5].stepNumber, '06');
  assert.equal(ascTimeline[5].progressRatio, 1);

  const descTimeline = buildChronologicalTimeline(projects, 'desc');
  assert.equal(descTimeline.length, 6);
  assert.equal(descTimeline[0].project.id, 'shopixxobd');
  assert.equal(descTimeline[5].project.id, 'synapse');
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



