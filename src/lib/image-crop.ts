export type CropPreset = 'free' | '1:1' | '3:4' | '4:3' | '16:9';

export interface CropTransform {
  zoom: number;
  panX: number; // Normalized [-1, 1], where -1 is far left, 0 is centered, +1 is far right
  panY: number; // Normalized [-1, 1], where -1 is top, 0 is centered, +1 is bottom
  rotationDeg: 0 | 90 | 180 | 270;
  preset: CropPreset;
}

export interface SourceCropRect {
  sx: number;
  sy: number;
  sWidth: number;
  sHeight: number;
  rotatedWidth: number;
  rotatedHeight: number;
  outputWidth: number;
  outputHeight: number;
  aspectRatio: number;
}

export const CROP_PRESET_OPTIONS: Array<{
  id: CropPreset;
  label: string;
  hint: string;
}> = [
  { id: 'free', label: 'Free', hint: 'Original Ratio' },
  { id: '1:1', label: '1:1', hint: 'Square / Avatar' },
  { id: '3:4', label: '3:4', hint: 'Portrait' },
  { id: '4:3', label: '4:3', hint: 'Hero Stage' },
  { id: '16:9', label: '16:9', hint: 'Project Cover' },
];

export function inferDefaultCropPreset(label: string): CropPreset {
  const lower = (label || '').toLowerCase();
  if (lower.includes('logo') || lower.includes('crest') || lower.includes('icon')) {
    return '1:1';
  }
  if (lower.includes('hero') && lower.includes('portrait')) {
    return '4:3';
  }
  if (lower.includes('portrait') || lower.includes('avatar')) {
    return '3:4';
  }
  if (
    lower.includes('cover') ||
    lower.includes('project') ||
    lower.includes('preview')
  ) {
    return '16:9';
  }
  return 'free';
}

export function createInitialCropTransform(label = ''): CropTransform {
  return {
    zoom: 1,
    panX: 0,
    panY: 0,
    rotationDeg: 0,
    preset: inferDefaultCropPreset(label),
  };
}

export function clampCropTransform(transform: CropTransform): CropTransform {
  const rawZoom = Number.isFinite(transform.zoom) ? transform.zoom : 1;
  const zoom = Math.max(1, Math.min(3, Math.round(rawZoom * 100) / 100));

  const rawPanX = Number.isFinite(transform.panX) ? transform.panX : 0;
  const panX = Math.max(-1, Math.min(1, Math.round(rawPanX * 1000) / 1000));

  const rawPanY = Number.isFinite(transform.panY) ? transform.panY : 0;
  const panY = Math.max(-1, Math.min(1, Math.round(rawPanY * 1000) / 1000));

  const normalizedRot = (((transform.rotationDeg % 360) + 360) % 360) as
    | 0
    | 90
    | 180
    | 270;
  const rotationDeg: 0 | 90 | 180 | 270 =
    normalizedRot === 90 || normalizedRot === 180 || normalizedRot === 270
      ? normalizedRot
      : 0;

  const validPresets: CropPreset[] = ['free', '1:1', '3:4', '4:3', '16:9'];
  const preset: CropPreset = validPresets.includes(transform.preset)
    ? transform.preset
    : 'free';

  return {
    zoom,
    panX,
    panY,
    rotationDeg,
    preset,
  };
}

export function getPresetAspectRatio(
  preset: CropPreset,
  rotatedWidth: number,
  rotatedHeight: number
): number {
  const safeW = Math.max(1, rotatedWidth);
  const safeH = Math.max(1, rotatedHeight);
  switch (preset) {
    case '1:1':
      return 1;
    case '3:4':
      return 3 / 4;
    case '4:3':
      return 4 / 3;
    case '16:9':
      return 16 / 9;
    case 'free':
    default:
      return safeW / safeH;
  }
}

export function computeSourceCropRect(
  naturalWidth: number,
  naturalHeight: number,
  rawTransform: CropTransform,
  maxOutputDimension = 1200
): SourceCropRect {
  const safeNatW = Math.max(1, Math.round(naturalWidth || 1));
  const safeNatH = Math.max(1, Math.round(naturalHeight || 1));
  const transform = clampCropTransform(rawTransform);

  const isRotated90 =
    transform.rotationDeg === 90 || transform.rotationDeg === 270;
  const rotatedWidth = isRotated90 ? safeNatH : safeNatW;
  const rotatedHeight = isRotated90 ? safeNatW : safeNatH;

  const targetAspect = getPresetAspectRatio(
    transform.preset,
    rotatedWidth,
    rotatedHeight
  );
  const sourceAspect = rotatedWidth / rotatedHeight;

  // Base unzoomed crop window fitting inside rotatedWidth x rotatedHeight with targetAspect
  let baseWidth = rotatedWidth;
  let baseHeight = rotatedHeight;
  if (sourceAspect > targetAspect) {
    baseHeight = rotatedHeight;
    baseWidth = rotatedHeight * targetAspect;
  } else {
    baseWidth = rotatedWidth;
    baseHeight = rotatedWidth / targetAspect;
  }

  // Apply zoom
  const sWidth = Math.max(1, baseWidth / transform.zoom);
  const sHeight = Math.max(1, baseHeight / transform.zoom);

  // Maximum available pan travel on each axis
  const maxOffsetX = Math.max(0, (rotatedWidth - sWidth) / 2);
  const maxOffsetY = Math.max(0, (rotatedHeight - sHeight) / 2);

  const centerX = rotatedWidth / 2 + transform.panX * maxOffsetX;
  const centerY = rotatedHeight / 2 + transform.panY * maxOffsetY;

  const sx = Math.max(0, Math.min(rotatedWidth - sWidth, centerX - sWidth / 2));
  const sy = Math.max(
    0,
    Math.min(rotatedHeight - sHeight, centerY - sHeight / 2)
  );

  // Compute output dimensions capped at maxOutputDimension while preserving aspect ratio
  const safeMaxOut = Math.max(64, maxOutputDimension);
  let outputWidth = Math.round(sWidth);
  let outputHeight = Math.round(sHeight);

  if (outputWidth > safeMaxOut || outputHeight > safeMaxOut) {
    if (outputWidth >= outputHeight) {
      outputWidth = safeMaxOut;
      outputHeight = Math.max(1, Math.round(safeMaxOut / targetAspect));
    } else {
      outputHeight = safeMaxOut;
      outputWidth = Math.max(1, Math.round(safeMaxOut * targetAspect));
    }
  }

  return {
    sx: Math.round(sx * 100) / 100,
    sy: Math.round(sy * 100) / 100,
    sWidth: Math.round(sWidth * 100) / 100,
    sHeight: Math.round(sHeight * 100) / 100,
    rotatedWidth,
    rotatedHeight,
    outputWidth: Math.max(1, outputWidth),
    outputHeight: Math.max(1, outputHeight),
    aspectRatio: Math.round(targetAspect * 1000) / 1000,
  };
}
