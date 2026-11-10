import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyCachedAssetUrl,
  buildOfflinePagesMatrix,
  createDefaultServerPwaCacheStatus,
  PORTFOLIO_OFFLINE_PAGES,
} from './pwa-utils';

test('classifyCachedAssetUrl categorizes pages, API snapshots, images, PDFs, fonts, and bundles', () => {
  const rootPage = classifyCachedAssetUrl('http://localhost:3000/');
  assert.equal(rootPage.category, 'Page / Route');
  assert.equal(rootPage.isCritical, true);

  const resumePage = classifyCachedAssetUrl('http://localhost:3000/resume');
  assert.equal(resumePage.category, 'Page / Route');
  assert.ok(resumePage.label.includes('Resume'));

  const apiRoute = classifyCachedAssetUrl('http://localhost:3000/api/site-config');
  assert.equal(apiRoute.category, 'API Snapshot');
  assert.equal(apiRoute.isCritical, true);

  const logoImg = classifyCachedAssetUrl('http://localhost:3000/assets/aistudio/image_b12b8459.png');
  assert.equal(logoImg.category, 'Image & Media');
  assert.equal(logoImg.isCritical, true);

  const pdfFile = classifyCachedAssetUrl('http://localhost:3000/files/sm-toha-cv.pdf');
  assert.equal(pdfFile.category, 'Document / PDF');
  assert.equal(pdfFile.isCritical, true);

  const fontFile = classifyCachedAssetUrl('https://fonts.gstatic.com/s/manrope/v15/font.woff2');
  assert.equal(fontFile.category, 'Font');

  const jsBundle = classifyCachedAssetUrl('http://localhost:3000/assets/index-abc123.js');
  assert.equal(jsBundle.category, 'Script & Style');
});

test('buildOfflinePagesMatrix tracks direct cache hits and SPA app-shell fallback across all 7 pages', () => {
  const matrix = buildOfflinePagesMatrix(
    [
      { pathname: '/', cacheBucket: 'sm-toha-offline-cache-v1' },
      { pathname: '/resume', cacheBucket: 'sm-toha-offline-cache-v1' },
    ],
    true
  );

  assert.equal(matrix.length, PORTFOLIO_OFFLINE_PAGES.length);
  const homeEntry = matrix.find((p) => p.id === 'home');
  const resumeEntry = matrix.find((p) => p.id === 'resume');
  const projectsEntry = matrix.find((p) => p.id === 'projects');

  assert.equal(homeEntry?.cachedInStorage, true);
  assert.equal(resumeEntry?.cachedInStorage, true);
  assert.equal(projectsEntry?.cachedInStorage, false);
  assert.equal(projectsEntry?.appShellCovered, true);
});

test('createDefaultServerPwaCacheStatus returns valid initial version and history', () => {
  const state = createDefaultServerPwaCacheStatus();
  assert.equal(state.cacheVersion, 1);
  assert.ok(state.versionTag.startsWith('v1.0'));
  assert.equal(state.refreshHistory.length, 1);
});
