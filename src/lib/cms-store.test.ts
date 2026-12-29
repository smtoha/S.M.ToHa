import test from 'node:test';
import assert from 'node:assert/strict';
import {
  captureDefaultCmsSnapshot,
  normalizeCmsSnapshot,
  applyCmsSnapshotToRuntime,
  deepClone,
} from './cms-store';
import { translations } from '../context/language-context';
import { siteMetadata, projects } from './site-data';

test('normalizeCmsSnapshot and applyCmsSnapshotToRuntime synchronize edits across site-data and translations', () => {
  const defaultSnapshot = captureDefaultCmsSnapshot(translations);
  assert.equal(defaultSnapshot.siteMetadata.name, 'S.M. TOHA');
  assert.ok(defaultSnapshot.projects.length >= 6);

  const modified = deepClone(defaultSnapshot);
  modified.siteMetadata.name = 'S.M. TOHA UPDATED';
  modified.siteMetadata.eyebrow = 'CUSTOM EYEBROW';
  modified.projects[0].name = 'ShopixxoBD Enterprise';
  modified.projects[0].description = 'Updated multi-vendor commerce description.';

  const normalized = normalizeCmsSnapshot(modified, defaultSnapshot);
  assert.equal(normalized.translations.en.hero.eyebrow, 'CUSTOM EYEBROW');
  assert.equal(
    normalized.translations.en.projectsSection.items[modified.projects[0].id].description,
    'Updated multi-vendor commerce description.'
  );

  applyCmsSnapshotToRuntime(normalized, translations);
  assert.equal(siteMetadata.name, 'S.M. TOHA UPDATED');
  assert.equal(projects[0].name, 'ShopixxoBD Enterprise');

  // Restore original state
  applyCmsSnapshotToRuntime(defaultSnapshot, translations);
  assert.equal(siteMetadata.name, 'S.M. TOHA');
});

test('normalizeCmsSnapshot upgrades legacy v2 snapshots by removing demo testimonials and replacing default 2026 passcode', () => {
  const defaultSnapshot = captureDefaultCmsSnapshot(translations);
  const legacySnapshot = deepClone(defaultSnapshot);
  legacySnapshot.dataVersion = 2;
  legacySnapshot.adminPasscode = '2026';
  legacySnapshot.testimonials = [
    {
      id: 'proof-tender-automation',
      clientName: 'Demo Client',
      role: 'Director',
      organization: 'Delta Infra',
      venture: 'GiKPiK.tech',
      quote: 'Demo quote',
      beforeMetric: '72 hrs',
      afterMetric: '18 mins',
      roiDelta: '10x',
      projectTag: 'Demo',
      verified: true,
    },
    {
      id: 'real-client-1',
      clientName: 'Real Client',
      role: 'Founder',
      organization: 'Real Org',
      venture: 'GiKPiK.tech',
      quote: 'Real verified feedback.',
      beforeMetric: 'Manual',
      afterMetric: 'Automated',
      roiDelta: '3x',
      projectTag: 'Web App',
      verified: true,
    },
  ];

  const upgraded = normalizeCmsSnapshot(legacySnapshot, defaultSnapshot);
  assert.equal(upgraded.dataVersion, 4);
  // The passcode is no longer kept in site content; it lives in ADMIN_PASSCODE on the server.
  assert.equal(upgraded.adminPasscode || '', '');
  assert.equal(upgraded.testimonials?.length, 1);
  assert.equal(upgraded.testimonials?.[0].id, 'real-client-1');
});

test('portfolio experience preserves both GiKPiK CFO and BuildIoTBD CTO roles across EN and BN and separates roadmapItems', () => {
  const defaultSnapshot = captureDefaultCmsSnapshot(translations);

  const gikpik = defaultSnapshot.experienceItems.find((e) => e.id === 'gikpik-cfo');
  const buildiot = defaultSnapshot.experienceItems.find((e) => e.id === 'buildiot-cto');
  assert.ok(gikpik, 'gikpik-cfo experience must be preserved');
  assert.ok(buildiot, 'buildiot-cto experience must be present');
  assert.equal(gikpik.organizationUrl, 'https://gikpik.tech/');
  assert.equal(buildiot.organizationUrl, 'https://buildiotbd.com/');

  assert.ok(defaultSnapshot.translations.en.middleSection.experienceItems['gikpik-cfo']);
  assert.ok(defaultSnapshot.translations.en.middleSection.experienceItems['buildiot-cto']);
  assert.ok(defaultSnapshot.translations.bn.middleSection.experienceItems['gikpik-cfo']);
  assert.ok(defaultSnapshot.translations.bn.middleSection.experienceItems['buildiot-cto']);

  assert.ok(Array.isArray(defaultSnapshot.roadmapItems) && defaultSnapshot.roadmapItems.length >= 4);
  for (const item of defaultSnapshot.roadmapItems) {
    assert.equal(item.status, 'Planned');
  }

  for (const proj of defaultSnapshot.projects) {
    assert.ok(!proj.demoUrl?.includes('rakibulx33.github.io/gikpik'), `${proj.id} has broken GiKPiK demoUrl`);
    assert.ok(!proj.demoUrl?.includes('study-buddy-hub-zeta.vercel.app'), `${proj.id} has 404 Study Buddy URL`);
  }
});
