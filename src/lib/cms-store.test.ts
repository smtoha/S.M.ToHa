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
