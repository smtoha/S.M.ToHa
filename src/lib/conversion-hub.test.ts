import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProjectScopeEstimate,
  simulateNilmTelemetryFrame,
  runAiPipelineSimulation,
  buildDiscoveryCallIcs,
  buildFastLaneLinks,
  buildExecutiveDossierHtml,
  filterTestimonialsByCategory,
  calculateTestimonialSummaryMetrics,
  DEFAULT_SPRINT_PACKAGES,
  DEFAULT_CLIENT_TESTIMONIALS,
} from './conversion-hub';
import { captureDefaultCmsSnapshot } from './cms-store';
import { translations } from '../context/language-context';

test('calculateProjectScopeEstimate computes deterministic USD/BDT investment and milestones', () => {
  const baseEstimate = calculateProjectScopeEstimate({
    domain: 'web-saas',
    scale: 'mvp',
    speed: 'standard',
    addonIds: [],
    projectName: 'Acme Cloud Portal',
  });

  assert.equal(baseEstimate.recommendedVenture, 'GiKPiK.tech');
  assert.ok(baseEstimate.minUsd >= 600);
  assert.ok(baseEstimate.maxUsd > baseEstimate.minUsd);
  assert.ok(baseEstimate.minBdt >= 100000);
  assert.equal(baseEstimate.milestones.length, 4);
  assert.ok(baseEstimate.summaryBrief.includes('Acme Cloud Portal'));

  const iotAcceleratedEstimate = calculateProjectScopeEstimate({
    domain: 'iot-hardware',
    scale: 'growth',
    speed: 'accelerated',
    addonIds: ['esp32-telemetry', 'bilingual-cms'],
  });

  assert.equal(iotAcceleratedEstimate.recommendedVenture, 'BuildIoT BD + GiKPiK.tech');
  assert.ok(iotAcceleratedEstimate.minUsd > baseEstimate.minUsd);
  assert.equal(iotAcceleratedEstimate.selectedAddons.length, 2);
});

test('simulateNilmTelemetryFrame computes active power, net solar grid watts, and signatures', () => {
  const idleSnap = simulateNilmTelemetryFrame([], 0, 0);
  assert.equal(idleSnap.totalWatts, 0);
  assert.equal(idleSnap.detectedSignatures.length, 0);

  const activeSnap = simulateNilmTelemetryFrame(
    ['hvac-inverter', '3d-printer-farm', 'solar-microgrid'],
    2,
    1
  );
  // 1450W + 380W = ~1830W gross, minus 650W solar = ~1180W net
  assert.ok(activeSnap.totalWatts >= 1820 && activeSnap.totalWatts <= 1840);
  assert.ok(activeSnap.netGridWatts < activeSnap.totalWatts);
  assert.equal(activeSnap.detectedSignatures.length, 3);
  assert.ok(activeSnap.powerFactor >= 0.72 && activeSnap.powerFactor <= 0.99);
});

test('runAiPipelineSimulation returns deterministic structured preset data', () => {
  const tenderPreset = runAiPipelineSimulation('tender-boq');
  assert.equal(tenderPreset.id, 'tender-boq');
  assert.equal(tenderPreset.extractedJson.lineTotalBdt, 348000);

  const fallbackPreset = runAiPipelineSimulation('non-existent');
  assert.equal(fallbackPreset.id, 'tender-boq');
});

test('buildDiscoveryCallIcs generates valid RFC-5545 VCALENDAR output', () => {
  const ics = buildDiscoveryCallIcs({
    clientName: 'Sarah Vance',
    clientEmail: 'sarah@example.com',
    topic: 'IoT Edge-to-Cloud Architecture',
    slotLabel: 'Tomorrow · 3:00 PM BST',
    startIso: '2026-11-01T09:00:00.000Z',
  });

  assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('SUMMARY:15-Min Engineering Discovery Call: Sarah Vance x S.M. Toha'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('buildFastLaneLinks encodes email, WhatsApp, and Telegram URLs properly', () => {
  const links = buildFastLaneLinks({
    email: 'ifthekhartohasm11@gmail.com',
    subject: 'Sprint Booking: 3-Week SaaS',
    briefText: 'Hi S.M. Toha, let us start the 3-week SaaS sprint.',
  });

  assert.ok(links.mailtoUrl.startsWith('mailto:ifthekhartohasm11@gmail.com?subject='));
  assert.ok(links.whatsappUrl.includes('wa.me/'));
  assert.ok(links.telegramUrl.includes('t.me/toha129?text='));
});

test('buildExecutiveDossierHtml injects live CMS snapshot data into print-ready dossier', () => {
  const snapshot = captureDefaultCmsSnapshot(translations);
  assert.equal(snapshot.sprintPackages?.length, DEFAULT_SPRINT_PACKAGES.length);
  assert.equal(snapshot.testimonials?.length, DEFAULT_CLIENT_TESTIMONIALS.length);

  const html = buildExecutiveDossierHtml(snapshot);
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('GiKPiK.tech'));
  assert.ok(html.includes('BuildIoT BD'));
  assert.ok(html.includes('3-Week Full-Stack SaaS & D2C Launchpad'));
  assert.ok(html.includes('ShopixxoBD'));
});

test('filterTestimonialsByCategory and calculateTestimonialSummaryMetrics compute accurate social proof stats', () => {
  assert.equal(DEFAULT_CLIENT_TESTIMONIALS.length, 0);
  const emptyMetrics = calculateTestimonialSummaryMetrics([]);
  assert.equal(emptyMetrics.totalEndorsements, 0);
  assert.equal(emptyMetrics.verifiedCount, 0);

  const sampleTestimonials = [
    {
      id: 't-web',
      clientName: 'Client A',
      role: 'CTO',
      organization: 'Org A',
      venture: 'GiKPiK.tech' as const,
      category: 'Web' as const,
      rating: 5,
      quote: 'Great web engineering delivery.',
      beforeMetric: 'Slow',
      afterMetric: 'Fast',
      roiDelta: '2x Faster',
      projectTag: 'Web App',
      verified: true,
    },
    {
      id: 't-iot',
      clientName: 'Client B',
      role: 'Lab Lead',
      organization: 'Org B',
      venture: 'BuildIoT BD' as const,
      category: 'IoT' as const,
      rating: 5,
      quote: 'Great IoT kit delivery.',
      beforeMetric: 'Manual',
      afterMetric: 'Automated',
      roiDelta: '100% Ready',
      projectTag: 'IoT',
      verified: true,
    },
  ];

  const all = filterTestimonialsByCategory(sampleTestimonials, 'All');
  assert.equal(all.length, 2);

  const iotOnly = filterTestimonialsByCategory(sampleTestimonials, 'IoT');
  assert.equal(iotOnly.length, 1);
  assert.equal(iotOnly[0].venture, 'BuildIoT BD');

  const metrics = calculateTestimonialSummaryMetrics(sampleTestimonials);
  assert.equal(metrics.totalEndorsements, 2);
  assert.equal(metrics.verifiedCount, 2);
  assert.equal(metrics.averageRating, '5.0');
  assert.equal(metrics.satisfactionPercent, '100%');
});

