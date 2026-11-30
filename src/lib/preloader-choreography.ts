export type IntroStageId =
  | 'singularity-dot'
  | 'unfolding-name'
  | 'morph-portfolio'
  | 'particle-portrait'
  | 'revealing';

export interface IntroStageSpec {
  id: IntroStageId;
  label: string;
  startMs: number;
  endMs: number;
}

export interface CascadeLetterTransform {
  char: string;
  index: number;
  initialX: number;
  initialY: number;
  initialRotate: number;
  staggerDelaySec: number;
}

export interface PortraitParticlePoint {
  targetX: number;
  targetY: number;
  scatterX: number;
  scatterY: number;
  radius: number;
  alpha: number;
  isPortraitPoint: boolean;
  r?: number;
  g?: number;
  b?: number;
  char?: string;
  altChars?: string[];
  fontSize?: number;
  shimmerSeed?: number;
  revealDelay?: number;
}

export const LIVING_ASCII_RAMP = '.,:-~=+*?x#%8@';
export const LIVING_ASCII_SCRAMBLE_POOL = ['?', '+', '=', '*', ':', '-', '~', '#', '@', '0', '1', '%'];

/**
 * Maps a normalized brightness/density value (0..1) to a crisp ASCII glyph.
 */
export function mapBrightnessToAsciiGlyph(intensity: number): string {
  const clamped = Math.max(0, Math.min(1, intensity));
  const idx = Math.min(
    LIVING_ASCII_RAMP.length - 1,
    Math.round(clamped * (LIVING_ASCII_RAMP.length - 1))
  );
  return LIVING_ASCII_RAMP[idx];
}

/**
 * Returns adjacent glyphs around a ramp position for subtle "living ASCII" character shimmer.
 */
export function getAsciiShimmerPair(intensity: number): string[] {
  const clamped = Math.max(0, Math.min(1, intensity));
  const idx = Math.min(
    LIVING_ASCII_RAMP.length - 1,
    Math.round(clamped * (LIVING_ASCII_RAMP.length - 1))
  );
  const prev = LIVING_ASCII_RAMP[Math.max(0, idx - 1)];
  const next = LIVING_ASCII_RAMP[Math.min(LIVING_ASCII_RAMP.length - 1, idx + 1)];
  return [prev, next];
}

/** Total intro length. The last 800ms is the curtain reveal into the site. */
export const INTRO_TOTAL_DURATION_MS = 6400;

/** Session flag: the full intro plays once per browser session. */
export const INTRO_SEEN_SESSION_KEY = 'sm-toha-intro-seen';

export const INTRO_STAGES: IntroStageSpec[] = [
  {
    id: 'singularity-dot',
    label: 'Singularity Orb',
    startMs: 0,
    endMs: 650,
  },
  {
    id: 'unfolding-name',
    label: 'S.M. TOHA Unfold',
    startMs: 650,
    endMs: 1850,
  },
  {
    id: 'morph-portfolio',
    label: 'PORTFOLIO Lockup',
    startMs: 1850,
    endMs: 2950,
  },
  {
    id: 'particle-portrait',
    label: 'Living ASCII Portrait',
    startMs: 2950,
    endMs: 5600,
  },
  {
    id: 'revealing',
    label: 'Workspace Reveal',
    startMs: 5600,
    endMs: INTRO_TOTAL_DURATION_MS,
  },
];

/**
 * Resolves the active intro animation stage and overall 0..100 progress from elapsed milliseconds.
 */
export function resolveIntroStageAtTime(elapsedMs: number): {
  stage: IntroStageId;
  stageProgress: number;
  overallProgress: number;
} {
  const clamped = Math.max(0, Math.min(INTRO_TOTAL_DURATION_MS, elapsedMs));
  const overallProgress = Math.round((clamped / INTRO_TOTAL_DURATION_MS) * 100);

  for (const spec of INTRO_STAGES) {
    if (clamped >= spec.startMs && clamped <= spec.endMs) {
      const span = Math.max(1, spec.endMs - spec.startMs);
      const stageProgress = Math.max(0, Math.min(1, (clamped - spec.startMs) / span));
      return {
        stage: spec.id,
        stageProgress,
        overallProgress,
      };
    }
  }

  return {
    stage: 'revealing',
    stageProgress: 1,
    overallProgress: 100,
  };
}

/**
 * Computes the diagonal cascading tumble trajectory for each letter (matching the 00:01 video frame
 * where metallic letters unfold along a diagonal arc from the glowing white dot).
 */
export function computeCascadeLetterTransforms(text: string): CascadeLetterTransform[] {
  const chars = Array.from(text);
  const centerIdx = (chars.length - 1) / 2;

  return chars.map((char, index) => {
    const rel = index - centerIdx;
    // Letters start clustered along a steep diagonal cascade near the center dot
    const initialX = -rel * 28 - 36;
    const initialY = (index - centerIdx) * 26 - 18;
    const initialRotate = -48 + index * 9;
    const staggerDelaySec = index * 0.055;

    return {
      char,
      index,
      initialX,
      initialY,
      initialRotate,
      staggerDelaySec,
    };
  });
}

/**
 * Determines whether a normalized pixel (cu, cv in 0..1) from the cropped S.M. Toha portrait
 * belongs to S.M. Toha's actual figure (curly hair, face, beard, white shirt collar, tie, and suit)
 * while rejecting the decorative beige background circle.
 */
export function isTohaPortraitForegroundPixel(
  cu: number,
  cv: number,
  r: number,
  g: number,
  b: number,
  a: number
): boolean {
  if (a < 70) return false;

  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const warmth = r - b;

  // Inner face oval strictly inside S.M. Toha's dark hair, sideburns, and beard (centered at cu=0.515)
  const inInnerFace =
    Math.pow((cu - 0.515) / 0.142, 2) + Math.pow((cv - 0.405) / 0.168, 2) <= 1;

  // White dress shirt collar & tie V-zone
  const inShirtCollar =
    Math.pow((cu - 0.512) / 0.135, 2) + Math.pow((cv - 0.685) / 0.17, 2) <= 1 &&
    lum > 0.48 &&
    warmth < 38;

  // Dark figure elements: curly hair, beard, suit shoulders, lapels, and necktie
  // (Rejects the warm tan background circle which has lum > 0.40 and warmth > 28)
  const isDarkFigure = lum <= 0.36 && warmth < 34;

  return inInnerFace || inShirtCollar || isDarkFigure;
}

/**
 * Deterministic pseudo-random generator for reproducible starfield and portrait particle scatter.
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates fallback portrait & starfield particles shaped after S.M. Toha's curly hair,
 * bearded jawline, V-collar shirt, necktie, and suit shoulders while the real image finishes decoding.
 */
export function generateProceduralPortraitParticles(
  canvasWidth: number,
  canvasHeight: number,
  portraitCount = 1400,
  starCount = 360
): PortraitParticlePoint[] {
  const particles: PortraitParticlePoint[] = [];
  const cx = canvasWidth * 0.5;
  const cy = canvasHeight * 0.46;
  const scale = Math.min(canvasWidth, canvasHeight) * 0.44;

  let seed = 101;
  let generatedPortrait = 0;
  let attempts = 0;

  while (generatedPortrait < portraitCount && attempts < portraitCount * 7) {
    attempts += 1;
    seed += 1;
    const nx = (seededRandom(seed * 3) - 0.5) * 1.6;
    const ny = (seededRandom(seed * 5) - 0.5) * 1.8;

    const headDist = Math.pow(nx / 0.27, 2) + Math.pow((ny + 0.24) / 0.34, 2);
    const hairDist = Math.pow(nx / 0.34, 2) + Math.pow((ny + 0.52) / 0.22, 2);
    const shoulderDist = Math.pow(nx / 0.72, 2) + Math.pow((ny - 0.52) / 0.52, 2);

    const inHead = headDist <= 1;
    const inHair = hairDist <= 1;
    const inShoulders = ny > 0.06 && ny < 0.88 && shoulderDist <= 1;

    if (inHead || inHair || inShoulders) {
      // Facial structure contrast (bright forehead/cheeks/collar, darker beard/eyes/brows)
      const inBeard = inHead && ny > -0.14 && (Math.abs(nx) > 0.12 || ny > -0.02);
      const inBrowsOrEyes =
        inHead && ny > -0.32 && ny < -0.22 && Math.abs(nx) > 0.03 && Math.abs(nx) < 0.21;
      const inCollar =
        ny > 0.06 && ny < 0.42 && Math.abs(nx) < 0.16 && Math.abs(nx) > 0.035;

      let alpha = 0.62 + seededRandom(seed * 7) * 0.34;
      let r = 246;
      let g = 248;
      let b = 250;
      let asciiDensity = 0.72;

      if (inCollar) {
        alpha = 0.96;
        r = 255;
        g = 255;
        b = 255;
        asciiDensity = 0.96;
      } else if (inBeard || inBrowsOrEyes) {
        alpha = 0.24 + seededRandom(seed * 9) * 0.22;
        r = 185;
        g = 190;
        b = 195;
        asciiDensity = 0.22;
      } else if (inHair) {
        alpha = 0.34 + seededRandom(seed * 11) * 0.38;
        r = 215;
        g = 218;
        b = 222;
        asciiDensity = 0.38;
      } else if (inShoulders) {
        alpha = 0.26 + seededRandom(seed * 15) * 0.32;
        r = 200;
        g = 204;
        b = 210;
        asciiDensity = 0.3;
      }

      const targetX = cx + nx * scale;
      const targetY = cy + ny * scale;
      const scatterX = targetX + (seededRandom(seed * 13) - 0.5) * 48;
      const scatterY = targetY + (seededRandom(seed * 17) - 0.35) * canvasHeight * 0.45;

      particles.push({
        targetX,
        targetY,
        scatterX,
        scatterY,
        radius: inCollar ? 1.45 : 1.15 + seededRandom(seed * 19) * 0.55,
        alpha,
        isPortraitPoint: true,
        r,
        g,
        b,
        char: mapBrightnessToAsciiGlyph(asciiDensity),
        altChars: getAsciiShimmerPair(asciiDensity),
        fontSize: 9,
        shimmerSeed: seededRandom(seed * 47) * Math.PI * 2,
        revealDelay: seededRandom(seed * 53) * 0.35,
      });
      generatedPortrait += 1;
    }
  }

  for (let i = 0; i < starCount; i++) {
    seed += 1;
    const sx = seededRandom(seed * 23) * canvasWidth;
    const sy = seededRandom(seed * 29) * canvasHeight;
    const wispIdx = Math.floor(seededRandom(seed * 59) * LIVING_ASCII_SCRAMBLE_POOL.length);
    particles.push({
      targetX: sx,
      targetY: sy,
      scatterX: sx,
      scatterY: sy,
      radius: 0.8 + seededRandom(seed * 41) * 1.1,
      alpha: 0.16 + seededRandom(seed * 43) * 0.48,
      isPortraitPoint: false,
      r: 225,
      g: 228,
      b: 232,
      char: LIVING_ASCII_SCRAMBLE_POOL[wispIdx],
      altChars: [
        LIVING_ASCII_SCRAMBLE_POOL[(wispIdx + 3) % LIVING_ASCII_SCRAMBLE_POOL.length],
        LIVING_ASCII_SCRAMBLE_POOL[(wispIdx + 7) % LIVING_ASCII_SCRAMBLE_POOL.length],
      ],
      fontSize: 8.5,
      shimmerSeed: seededRandom(seed * 61) * Math.PI * 2,
      revealDelay: seededRandom(seed * 67) * 0.4,
    });
  }

  return particles;
}
