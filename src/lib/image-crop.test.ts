import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferDefaultCropPreset,
  clampCropTransform,
  computeSourceCropRect,
  createInitialCropTransform,
} from './image-crop';

test('inferDefaultCropPreset selects contextual aspect ratios from dropzone label', () => {
  assert.equal(
    inferDefaultCropPreset('Hero Cutout Portrait (Drag & Drop Upload)'),
    '4:3'
  );
  assert.equal(
    inferDefaultCropPreset('Standard Portrait Photo (Drag & Drop Upload)'),
    '3:4'
  );
  assert.equal(
    inferDefaultCropPreset('Cover / Preview Image for ShopixxoBD'),
    '16:9'
  );
  assert.equal(inferDefaultCropPreset('Custom Media Asset'), 'free');
});

test('clampCropTransform constrains zoom, panX, panY, and rotationDeg to safe bounds', () => {
  const clamped = clampCropTransform({
    zoom: 5.4,
    panX: -2.5,
    panY: 1.8,
    rotationDeg: 90,
    preset: '1:1',
  });
  assert.equal(clamped.zoom, 3);
  assert.equal(clamped.panX, -1);
  assert.equal(clamped.panY, 1);
  assert.equal(clamped.rotationDeg, 90);
  assert.equal(clamped.preset, '1:1');
});

test('computeSourceCropRect calculates centered and panned crop windows within image bounds', () => {
  // 1600x1200 image cropped to 1:1 at 1x zoom
  const centered = computeSourceCropRect(1600, 1200, {
    ...createInitialCropTransform(),
    preset: '1:1',
    zoom: 1,
    panX: 0,
    panY: 0,
  });
  assert.equal(centered.sWidth, 1200);
  assert.equal(centered.sHeight, 1200);
  assert.equal(centered.sx, 200);
  assert.equal(centered.sy, 0);
  assert.equal(centered.outputWidth, 1200);
  assert.equal(centered.outputHeight, 1200);

  // Panning all the way left (panX = -1) moves sx to 0; panning right (panX = +1) moves sx to 400
  const leftPan = computeSourceCropRect(1600, 1200, {
    ...createInitialCropTransform(),
    preset: '1:1',
    zoom: 1,
    panX: -1,
    panY: 0,
  });
  assert.equal(leftPan.sx, 0);

  const rightPan = computeSourceCropRect(1600, 1200, {
    ...createInitialCropTransform(),
    preset: '1:1',
    zoom: 1,
    panX: 1,
    panY: 0,
  });
  assert.equal(rightPan.sx, 400);
});

test('computeSourceCropRect handles 90-degree rotation and 2x zoom accurately', () => {
  const rotated = computeSourceCropRect(
    1600,
    1000,
    {
      zoom: 2,
      panX: 0,
      panY: 0,
      rotationDeg: 90,
      preset: 'free',
    },
    1200
  );
  assert.equal(rotated.rotatedWidth, 1000);
  assert.equal(rotated.rotatedHeight, 1600);
  assert.equal(rotated.sWidth, 500);
  assert.equal(rotated.sHeight, 800);
  assert.equal(rotated.sx, 250);
  assert.equal(rotated.sy, 400);
});
