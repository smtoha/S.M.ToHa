import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveIntroStageAtTime,
  computeCascadeLetterTransforms,
  generateProceduralPortraitParticles,
  isTohaPortraitForegroundPixel,
  mapBrightnessToAsciiGlyph,
  getAsciiShimmerPair,
  INTRO_TOTAL_DURATION_MS,
} from './preloader-choreography';

test('resolveIntroStageAtTime transitions through all 5 opening animation stages', () => {
  const s1 = resolveIntroStageAtTime(200);
  assert.equal(s1.stage, 'singularity-dot');

  const s2 = resolveIntroStageAtTime(1100);
  assert.equal(s2.stage, 'unfolding-name');

  const s3 = resolveIntroStageAtTime(2200);
  assert.equal(s3.stage, 'morph-portfolio');

  const s4 = resolveIntroStageAtTime(3500);
  assert.equal(s4.stage, 'particle-portrait');

  const s5 = resolveIntroStageAtTime(INTRO_TOTAL_DURATION_MS);
  assert.equal(s5.stage, 'revealing');
  assert.equal(s5.overallProgress, 100);
});

test('computeCascadeLetterTransforms computes diagonal unfold offsets for S.M. TOHA', () => {
  const transforms = computeCascadeLetterTransforms('S.M. TOHA');
  assert.equal(transforms.length, 9);
  assert.equal(transforms[0].char, 'S');
  assert.equal(transforms[8].char, 'A');
  assert.ok(transforms[0].initialRotate < transforms[8].initialRotate);
  assert.ok(transforms[8].staggerDelaySec > transforms[0].staggerDelaySec);
});

test('generateProceduralPortraitParticles creates both portrait silhouette points and ambient starfield particles', () => {
  const points = generateProceduralPortraitParticles(1280, 720, 400, 100);
  assert.equal(points.length, 500);
  const portraitPts = points.filter((p) => p.isPortraitPoint);
  const starPts = points.filter((p) => !p.isPortraitPoint);
  assert.equal(portraitPts.length, 400);
  assert.equal(starPts.length, 100);
});

test('isTohaPortraitForegroundPixel keeps S.M. Toha portrait features and removes the beige circle', () => {
  // Warm tan background circle wing to the left of Toha's head (cu=0.22, cv=0.38, rgb=215,184,152)
  assert.equal(isTohaPortraitForegroundPixel(0.22, 0.38, 215, 184, 152, 255), false);
  // S.M. Toha's forehead/nose inside inner face (cu=0.50, cv=0.38, rgb=225,180,148)
  assert.equal(isTohaPortraitForegroundPixel(0.50, 0.38, 225, 180, 148, 255), true);
  // S.M. Toha's curly black hair (cu=0.48, cv=0.15, rgb=22,20,21)
  assert.equal(isTohaPortraitForegroundPixel(0.48, 0.15, 22, 20, 21, 255), true);
  // S.M. Toha's white shirt collar (cu=0.46, cv=0.66, rgb=242,243,248)
  assert.equal(isTohaPortraitForegroundPixel(0.46, 0.66, 242, 243, 248, 255), true);
});

test('mapBrightnessToAsciiGlyph and getAsciiShimmerPair map luminance to living ASCII glyphs', () => {
  assert.equal(mapBrightnessToAsciiGlyph(0), '.');
  assert.equal(mapBrightnessToAsciiGlyph(1), '@');
  const midGlyph = mapBrightnessToAsciiGlyph(0.5);
  assert.equal(midGlyph.length, 1);
  const shimmerPair = getAsciiShimmerPair(0.5);
  assert.equal(shimmerPair.length, 2);
});
