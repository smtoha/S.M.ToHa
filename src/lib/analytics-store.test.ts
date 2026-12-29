import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialAnalyticsState,
  recordTelemetryEventToState,
  getTopViewedProjects,
  verifyAdminPasscode,
} from './analytics-store';
import {
  DEFAULT_AUDIT_ACTOR,
  createInitialAuditLogState,
  detectCmsAuditMutations,
  appendAuditLogEntryToState,
  filterAuditLogEntries,
} from './audit-log-store';
import { captureDefaultCmsSnapshot, deepClone } from './cms-store';
import { translations } from '../context/language-context';
import { projects } from './site-data';
import { getProjectCaseStudy } from './case-study-data';

test('recordTelemetryEventToState increments page views, case-study opens, node inspections, and repo clicks', () => {
  let state = createInitialAnalyticsState();
  const initialTotalViews = state.totalPageViews;
  const initialShopixxoViews = state.projectViews.shopixxobd || 0;
  const initialShopixxoNodeClicks = state.architectureNodeClicks.shopixxobd || 0;
  const initialShopixxoRepoClicks = state.repoClicks.shopixxobd || 0;

  state = recordTelemetryEventToState(state, {
    type: 'page_view',
    targetId: 'projects',
    label: 'Projects Archive',
  });
  assert.equal(state.totalPageViews, initialTotalViews + 1);

  state = recordTelemetryEventToState(state, {
    type: 'case_study_open',
    targetId: 'shopixxobd',
    label: 'ShopixxoBD',
    detail: 'Opened Case Study Deep-Dive Drawer',
  });
  assert.equal(state.projectViews.shopixxobd, initialShopixxoViews + 1);

  state = recordTelemetryEventToState(state, {
    type: 'arch_node_inspect',
    targetId: 'shopixxobd',
    label: 'Edge SSR & CDN Router',
    detail: '01 · INGRESS',
  });
  assert.equal(state.architectureNodeClicks.shopixxobd, initialShopixxoNodeClicks + 1);

  state = recordTelemetryEventToState(state, {
    type: 'repo_click',
    targetId: 'shopixxobd',
    label: 'ShopixxoBD Repository',
  });
  assert.equal(state.repoClicks.shopixxobd, initialShopixxoRepoClicks + 1);
  assert.equal(state.recentEvents[0].type, 'repo_click');
});

test('getTopViewedProjects ranks projects by total engagement descending', () => {
  let state = createInitialAnalyticsState();
  state = recordTelemetryEventToState(state, {
    type: 'case_study_open',
    targetId: 'synapse',
    label: 'Synapse',
  });
  const ranked = getTopViewedProjects(state, projects);
  assert.equal(ranked.length, projects.length);
  assert.ok(ranked[0].totalEngagement >= ranked[ranked.length - 1].totalEngagement);
});

test('verifyAdminPasscode never unlocks without a configured passcode', () => {
  assert.equal(verifyAdminPasscode('anything'), false);
  assert.equal(verifyAdminPasscode(''), false);
  assert.equal(verifyAdminPasscode('secret-pass', 'secret-pass'), true);
  assert.equal(verifyAdminPasscode(' secret-pass ', 'secret-pass'), true);
  assert.equal(verifyAdminPasscode('wrong', 'secret-pass'), false);
});

test('getProjectCaseStudy provides 4 architecture nodes for every project and never invents benchmarks', () => {
  for (const proj of projects) {
    const cs = getProjectCaseStudy(proj);
    assert.ok(cs.challenge.length > 20);
    assert.ok(cs.tradeoffs.length >= 2);
    assert.deepEqual(cs.benchmarks, proj.benchmarks || []);
    assert.equal(cs.architectureNodes.length, 4);
  }
});

test('detectCmsAuditMutations detects Hero, Project, and Security passcode changes with before/after values', () => {
  const base = captureDefaultCmsSnapshot(translations);
  const next = deepClone(base);

  next.siteMetadata.eyebrow = 'PRINCIPAL ARCHITECT · AI & IOT';
  next.projects[0].metricValue = '99.99%';
  next.adminPasscode = '7788';

  const mutations = detectCmsAuditMutations(base, next);
  assert.equal(mutations.length, 3);

  const secMut = mutations.find((m) => m.action === 'SECURITY');
  assert.ok(secMut);
  assert.equal(secMut.section, 'Security & System');
  assert.equal(secMut.nextValue, '•••• (updated)');

  const heroMut = mutations.find((m) => m.section === 'Hero & Identity');
  assert.ok(heroMut);
  assert.equal(heroMut.nextValue, 'PRINCIPAL ARCHITECT · AI & IOT');

  const projMut = mutations.find((m) => m.section === 'Projects');
  assert.ok(projMut);
  assert.equal(projMut.nextValue, '99.99%');
});

test('appendAuditLogEntryToState records Who, What, When and coalesces rapid keystroke edits to the same fieldPath', () => {
  let state = createInitialAuditLogState();
  const initialCount = state.entries.length;
  const t1 = '2026-10-29T16:00:00.000Z';
  const t2 = '2026-10-29T16:00:01.200Z'; // 1.2s later -> coalesces
  const t3 = '2026-10-29T16:00:10.000Z'; // 8.8s later -> new entry

  state = appendAuditLogEntryToState(
    state,
    {
      action: 'UPDATE',
      section: 'Hero & Identity',
      targetLabel: 'siteMetadata.eyebrow',
      fieldPath: 'siteMetadata.eyebrow',
      summary: 'Updated Hero/Identity field "eyebrow"',
      previousValue: 'OLD',
      nextValue: 'NEW_1',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: t1 }
  );
  assert.equal(state.entries.length, initialCount + 1);
  assert.equal(state.entries[0].actor.email, 'ifthekhartohasm11@gmail.com');
  assert.equal(state.entries[0].nextValue, 'NEW_1');

  state = appendAuditLogEntryToState(
    state,
    {
      action: 'UPDATE',
      section: 'Hero & Identity',
      targetLabel: 'siteMetadata.eyebrow',
      fieldPath: 'siteMetadata.eyebrow',
      summary: 'Updated Hero/Identity field "eyebrow"',
      previousValue: 'NEW_1',
      nextValue: 'NEW_FINAL',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: t2 }
  );
  // Coalesced into top entry, preserving original previousValue ('OLD') and updating nextValue ('NEW_FINAL')
  assert.equal(state.entries.length, initialCount + 1);
  assert.equal(state.entries[0].previousValue, 'OLD');
  assert.equal(state.entries[0].nextValue, 'NEW_FINAL');

  state = appendAuditLogEntryToState(
    state,
    {
      action: 'UPDATE',
      section: 'Hero & Identity',
      targetLabel: 'siteMetadata.eyebrow',
      fieldPath: 'siteMetadata.eyebrow',
      summary: 'Updated Hero/Identity field "eyebrow"',
      previousValue: 'NEW_FINAL',
      nextValue: 'LATER_EDIT',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: t3 }
  );
  assert.equal(state.entries.length, initialCount + 2);
});

test('filterAuditLogEntries filters by section, action type, and free-text search', () => {
  let state = createInitialAuditLogState();
  assert.equal(state.entries.length, 0);

  state = appendAuditLogEntryToState(
    state,
    {
      action: 'UPDATE',
      section: 'Projects',
      targetLabel: 'OrderFlow AI',
      fieldPath: 'projects.orderflow-ai.metricValue',
      summary: 'Updated project metric',
      previousValue: 'old',
      nextValue: 'new',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: '2026-10-29T16:00:00.000Z' }
  );
  state = appendAuditLogEntryToState(
    state,
    {
      action: 'SECURITY',
      section: 'Security & System',
      targetLabel: 'Admin Access Passcode',
      fieldPath: 'adminPasscode',
      summary: 'Updated Admin Control Panel unlock passcode',
      previousValue: '••••',
      nextValue: '•••• (updated)',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: '2026-10-29T16:01:00.000Z' }
  );
  state = appendAuditLogEntryToState(
    state,
    {
      action: 'CREATE',
      section: 'Research',
      targetLabel: 'NILM for Appliance Monitoring',
      fieldPath: 'researchItems.nilm',
      summary: 'Published NILM research note',
    },
    DEFAULT_AUDIT_ACTOR,
    { timestamp: '2026-10-29T16:02:00.000Z' }
  );

  const onlyProjects = filterAuditLogEntries(state.entries, {
    section: 'Projects',
    action: 'ALL',
    searchQuery: '',
  });
  assert.equal(onlyProjects.length, 1);
  assert.equal(onlyProjects[0].section, 'Projects');

  const onlySecurity = filterAuditLogEntries(state.entries, {
    section: 'ALL',
    action: 'SECURITY',
    searchQuery: '',
  });
  assert.equal(onlySecurity.length, 1);
  assert.equal(onlySecurity[0].action, 'SECURITY');

  const bySearch = filterAuditLogEntries(state.entries, {
    section: 'ALL',
    action: 'ALL',
    searchQuery: 'NILM',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].section, 'Research');
});

