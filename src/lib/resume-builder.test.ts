import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultResumeBuilderState,
  applyDocumentPresetToState,
  resolveTailoredResumeContent,
  buildPrintableResumeDocumentHtml,
} from './resume-builder.ts';
import { siteMetadata, projects, researchItems } from './site-data.ts';

test('createDefaultResumeBuilderState returns portfolio copper and split look by default', () => {
  const state = createDefaultResumeBuilderState();
  assert.equal(state.documentType, 'resume');
  assert.equal(state.look, 'split');
  assert.equal(state.accentId, 'copper');
  assert.equal(state.focus, 'all-round');
  assert.equal(state.projectsCount, 3);
  assert.equal(state.sections.summary, true);
  assert.equal(state.sections.research, false);
});

test('applyDocumentPresetToState enables research and increases project count for CV preset', () => {
  const initial = createDefaultResumeBuilderState();
  const cvState = applyDocumentPresetToState(initial, 'cv');
  assert.equal(cvState.documentType, 'cv');
  assert.equal(cvState.sections.research, true);
  assert.equal(cvState.projectsCount, 5);

  const portfolioState = applyDocumentPresetToState(cvState, 'portfolio');
  assert.equal(portfolioState.documentType, 'portfolio');
  assert.equal(portfolioState.look, 'architectural');
  assert.equal(portfolioState.contact.photo, true);
});

test('resolveTailoredResumeContent reorders projects and skills based on focus and applies custom text overrides', () => {
  const state = createDefaultResumeBuilderState();
  const iotState = {
    ...state,
    focus: 'iot-embedded' as const,
    projectsCount: 2,
  };
  const resolved = resolveTailoredResumeContent(iotState, siteMetadata, projects, researchItems);
  assert.equal(resolved.projects.length, 2);
  assert.equal(resolved.projects[0]?.id, 'iot-energy-monitor');
  assert.equal(resolved.skillGroups[0]?.category, 'IoT & Edge');

  const customState = {
    ...iotState,
    customHeadline: 'Principal Embedded & AI Architect',
    customSummary: 'Custom architectural summary for hardware-software co-design.',
  };
  const resolvedCustom = resolveTailoredResumeContent(
    customState,
    siteMetadata,
    projects,
    researchItems
  );
  assert.equal(resolvedCustom.headline, 'Principal Embedded & AI Architect');
  assert.equal(resolvedCustom.summary, 'Custom architectural summary for hardware-software co-design.');
});

test('buildPrintableResumeDocumentHtml renders clean printable HTML with selected look and accent color', () => {
  const state = applyDocumentPresetToState(createDefaultResumeBuilderState(), 'cv');
  const html = buildPrintableResumeDocumentHtml(
    { ...state, phone: '+880 1700-000000' },
    siteMetadata,
    projects,
    researchItems
  );
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes(siteMetadata.name));
  assert.ok(html.includes('+880 1700-000000'));
  assert.ok(html.includes('Research &amp; Publications') || html.includes('Research & Publications'));
});
