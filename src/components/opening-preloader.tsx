import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/language-context';
import { siteMetadata } from '../lib/site-data';
import {
  IntroStageId,
  INTRO_STAGES,
  INTRO_SEEN_SESSION_KEY,
  INTRO_TOTAL_DURATION_MS,
  LIVING_ASCII_SCRAMBLE_POOL,
  resolveIntroStageAtTime,
  computeCascadeLetterTransforms,
  generateProceduralPortraitParticles,
  isTohaPortraitForegroundPixel,
  mapBrightnessToAsciiGlyph,
  getAsciiShimmerPair,
  PortraitParticlePoint,
} from '../lib/preloader-choreography';

interface OpeningPreloaderProps {
  onComplete?: () => void;
}

/**
 * Samples S.M. Toha's actual portrait into a monochrome "Living ASCII Portrait" character matrix,
 * stripping away the decorative beige background circle and mapping his curly hair, face features,
 * beard, white shirt collar, tie, and suit lapels into crisp monospace ASCII glyphs.
 */
function sampleImageToParticles(
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
): PortraitParticlePoint[] {
  const offscreen = document.createElement('canvas');
  const sampleW = 264;
  const sampleH = 304;
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    return generateProceduralPortraitParticles(canvasWidth, canvasHeight);
  }

  ctx.clearRect(0, 0, sampleW, sampleH);

  // If the source image is the wide composite (aspect > 1.15), crop to S.M. Toha on the right
  // so his nose & tie are centered and the cursive text on the left is excluded.
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  if (imgAspect > 1.15) {
    const srcX = img.naturalWidth * 0.265;
    const srcY = 0;
    const srcW = img.naturalWidth * 0.715;
    const srcH = img.naturalHeight;
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, sampleW, sampleH);
  } else {
    ctx.drawImage(img, 0, 0, sampleW, sampleH);
  }

  let imageData: ImageData;
  try {
    imageData = ctx.getImageData(0, 0, sampleW, sampleH);
  } catch {
    return generateProceduralPortraitParticles(canvasWidth, canvasHeight);
  }

  const data = imageData.data;
  const portraitPoints: PortraitParticlePoint[] = [];

  // Position S.M. Toha's Living ASCII portrait prominently in the upper-center spotlight
  const targetPortraitHeight = Math.min(canvasHeight * 0.85, 650);
  const targetPortraitWidth = targetPortraitHeight * (sampleW / sampleH);
  const offsetX = (canvasWidth - targetPortraitWidth) * 0.5;
  const offsetY = Math.max(16, canvasHeight * 0.44 - targetPortraitHeight * 0.52);

  const step = 4;
  const cols = Math.floor(sampleW / step);
  const cellFontSize = Math.max(7.2, Math.min(10.5, (targetPortraitHeight / (sampleH / step)) * 1.12));

  let seed = 17;
  const pseudoRand = () => {
    seed += 1;
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const getLum = (px: number, py: number): number => {
    const cx = Math.max(0, Math.min(sampleW - 1, px));
    const cy = Math.max(0, Math.min(sampleH - 1, py));
    const i = (cy * sampleW + cx) * 4;
    if (data[i + 3] < 50) return 0;
    return (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
  };

  for (let y = 0; y < sampleH; y += step) {
    for (let x = 0; x < sampleW; x += step) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      const cu = x / sampleW;
      const cv = y / sampleH;

      if (!isTohaPortraitForegroundPixel(cu, cv, r, g, b, a)) {
        continue;
      }

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const lumRight = getLum(x + step, y);
      const lumLeft = getLum(x - step, y);
      const lumDown = getLum(x, y + step);
      const lumUp = getLum(x, y - step);

      const edgeStrength = Math.min(
        1,
        (Math.abs(lumRight - lumLeft) + Math.abs(lumDown - lumUp)) * 3.0
      );

      // Local unsharp contrast (difference from 4-neighbor average) for razor-sharp eyes, nose, lips
      const neighborMean = (lumRight + lumLeft + lumDown + lumUp) * 0.25;
      const localDetail = lum - neighborMean;

      const faceDist = Math.sqrt(
        Math.pow((cu - 0.515) / 0.142, 2) + Math.pow((cv - 0.405) / 0.168, 2)
      );
      const inInnerFace = faceDist <= 1;
      const inShirtCollar =
        Math.pow((cu - 0.512) / 0.135, 2) + Math.pow((cv - 0.685) / 0.17, 2) <= 1 &&
        lum > 0.48 &&
        r - b < 38;

      let pointAlpha = 0.5;
      let asciiDensity = 0.5;
      let keepProb = 0.96;
      const pr = 255;
      const pg = 255;
      const pb = 255;

      if (inShirtCollar) {
        // Crisp white dress-shirt V-collar framing the tie
        const collarContrast = Math.min(1, 0.72 + lum * 0.28 + localDetail * 1.2);
        pointAlpha = Math.min(1, 0.80 + lum * 0.20);
        asciiDensity = collarContrast;
        keepProb = 0.99;
      } else if (inInnerFace && lum > 0.24) {
        // High-contrast monochrome facial shading (forehead, nose bridge, cheeks, lips, eye sclera)
        const skinContrast = Math.max(
          0,
          Math.min(1, (lum - 0.22) / 0.58 + localDetail * 2.5)
        );
        pointAlpha = 0.24 + Math.pow(skinContrast, 1.12) * 0.76;
        asciiDensity = Math.max(0.08, Math.min(1, skinContrast * 1.06));
        keepProb = 1.0;
      } else if (cv < 0.63) {
        // Curly hair, eyebrows, eyes, mustache, and beard contour in monochrome silver-white ASCII
        const outerRatio = Math.max(0, Math.min(1, (faceDist - 0.68) / 0.45));
        const sheen = Math.min(1, lum * 2.65 + edgeStrength * 3.2);

        const innerAlpha = Math.max(0.07, Math.min(0.28, 0.05 + lum * 0.82));
        const outerAlpha = 0.18 + sheen * 0.70;

        pointAlpha = innerAlpha * (1 - outerRatio) + outerAlpha * outerRatio;
        asciiDensity = Math.max(0.05, Math.min(0.92, sheen * (0.35 + outerRatio * 0.65)));
        keepProb = 0.88 + outerRatio * 0.08;
      } else {
        // Suit shoulders, lapels, and necktie with dissolving lower matrix edge
        const isTie = Math.abs(cu - 0.512) < 0.044 && cv >= 0.58 && cv <= 0.94;
        const isLapelOrShoulderRim =
          edgeStrength > 0.055 ||
          Math.abs(Math.abs(cu - 0.512) - (cv - 0.52) * 0.34) < 0.022;
        const bottomFade = cv > 0.82 ? Math.max(0.06, 1 - (cv - 0.82) / 0.18) : 1;
        const suitIntensity = Math.min(
          1,
          lum * 2.5 + edgeStrength * 3.6 + (isTie ? 0.25 : 0) + (isLapelOrShoulderRim ? 0.30 : 0)
        );

        pointAlpha = (0.14 + suitIntensity * 0.62) * bottomFade;
        asciiDensity = Math.max(0.05, Math.min(0.85, suitIntensity * bottomFade));
        keepProb = (isLapelOrShoulderRim || isTie ? 0.94 : 0.72) * Math.max(0.45, bottomFade);
      }

      if (pseudoRand() > keepProb) continue;

      // Snap cleanly to the monospace grid (no random jitter so columns & rows align crisply!)
      const gridCol = Math.round(x / step);
      const gridRow = Math.round(y / step);
      const targetX = offsetX + (gridCol / cols) * targetPortraitWidth;
      const targetY = offsetY + ((gridRow * step) / sampleH) * targetPortraitHeight;

      const scatterX = targetX + (pseudoRand() - 0.5) * 34;
      const scatterY = targetY + (0.25 + pseudoRand() * 0.75) * canvasHeight * 0.42;

      portraitPoints.push({
        targetX,
        targetY,
        scatterX,
        scatterY,
        radius: 1.1,
        alpha: pointAlpha,
        isPortraitPoint: true,
        r: pr,
        g: pg,
        b: pb,
        char: mapBrightnessToAsciiGlyph(asciiDensity),
        altChars: getAsciiShimmerPair(asciiDensity),
        fontSize: cellFontSize,
        shimmerSeed: pseudoRand() * Math.PI * 2,
        revealDelay: (1 - cv) * 0.28 + pseudoRand() * 0.24,
      });
    }
  }

  if (portraitPoints.length < 300) {
    return generateProceduralPortraitParticles(canvasWidth, canvasHeight);
  }

  // Add ambient floating ASCII matrix wisps around the portrait and across the dark backdrop
  for (let i = 0; i < 240; i++) {
    const nearSilhouette = i < 120;
    const sx = nearSilhouette
      ? offsetX - 60 + pseudoRand() * (targetPortraitWidth + 120)
      : pseudoRand() * canvasWidth;
    const sy = nearSilhouette
      ? offsetY - 30 + pseudoRand() * (targetPortraitHeight + 60)
      : pseudoRand() * canvasHeight;
    const wispIdx = Math.floor(pseudoRand() * LIVING_ASCII_SCRAMBLE_POOL.length);

    portraitPoints.push({
      targetX: sx,
      targetY: sy,
      scatterX: sx,
      scatterY: sy + 50 + pseudoRand() * 90,
      radius: 0.9,
      alpha: nearSilhouette ? 0.14 + pseudoRand() * 0.34 : 0.08 + pseudoRand() * 0.24,
      isPortraitPoint: false,
      r: 232,
      g: 235,
      b: 240,
      char: LIVING_ASCII_SCRAMBLE_POOL[wispIdx],
      altChars: [
        LIVING_ASCII_SCRAMBLE_POOL[(wispIdx + 3) % LIVING_ASCII_SCRAMBLE_POOL.length],
        LIVING_ASCII_SCRAMBLE_POOL[(wispIdx + 7) % LIVING_ASCII_SCRAMBLE_POOL.length],
      ],
      fontSize: Math.max(7.5, cellFontSize * 0.92),
      shimmerSeed: pseudoRand() * Math.PI * 2,
      revealDelay: pseudoRand() * 0.45,
    });
  }

  return portraitPoints;
}

export const OpeningPreloader: React.FC<OpeningPreloaderProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const { language } = useLanguage();

  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1') return true;
    if (params.get('autostart') === '1' || window.location.pathname.startsWith('/admin')) {
      return false;
    }
    // The full intro plays once per browser session; reloads go straight to the site.
    // (The Replay button and the replay event still work at any time.)
    try {
      if (window.sessionStorage.getItem(INTRO_SEEN_SESSION_KEY) === '1') return false;
    } catch {
      // Session storage unavailable: just play the intro
    }
    return true;
  });

  const markIntroSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const [elapsedMs, setElapsedMs] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const params = new URLSearchParams(window.location.search);
    const forcedMs = Number(params.get('introMs'));
    if (!Number.isNaN(forcedMs) && forcedMs >= 0) {
      return forcedMs;
    }
    return 0;
  });

  const [runNonce, setRunNonce] = useState(0);
  const [portraitSampleReady, setPortraitSampleReady] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PortraitParticlePoint[]>([]);

  const displayName = 'S.M. TOHA';
  const cascadeLetters = useMemo(() => computeCascadeLetterTransforms(displayName), []);
  const portfolioLetters = useMemo(() => Array.from('PORTFOLIO'), []);

  const { stage, overallProgress } = useMemo(
    () => resolveIntroStageAtTime(elapsedMs),
    [elapsedMs]
  );

  // Listen for custom replay trigger from anywhere in the app
  useEffect(() => {
    const handleReplay = () => {
      setElapsedMs(0);
      setIsVisible(true);
      setRunNonce((n) => n + 1);
    };
    window.addEventListener('sm-toha-replay-intro', handleReplay);
    return () => window.removeEventListener('sm-toha-replay-intro', handleReplay);
  }, []);

  // Preload & sample S.M. Toha's portrait into point-cloud particles
  useEffect(() => {
    if (!isVisible || typeof window === 'undefined') return;
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;

    // Seed procedural particles immediately so there is zero delay
    particlesRef.current = generateProceduralPortraitParticles(w, h, 1450, 360);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      particlesRef.current = sampleImageToParticles(img, w, h);
      setPortraitSampleReady((n) => n + 1);
    };
    img.src = siteMetadata.heroCompositeUrl || '/images/hero-portrait-clean.webp';
  }, [isVisible, runNonce]);

  // Main timeline loop
  useEffect(() => {
    if (!isVisible) {
      onComplete?.();
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const forcedMs = params.get('introMs');
    if (forcedMs !== null && !Number.isNaN(Number(forcedMs))) {
      setElapsedMs(Number(forcedMs));
      return;
    }

    if (prefersReducedMotion && params.get('intro') !== '1') {
      setElapsedMs(4000);
      const quickTimer = window.setTimeout(() => {
        markIntroSeen();
        setIsVisible(false);
        onComplete?.();
      }, 350);
      return () => window.clearTimeout(quickTimer);
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setElapsedMs(Math.min(INTRO_TOTAL_DURATION_MS, elapsed));

      if (elapsed < INTRO_TOTAL_DURATION_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        markIntroSeen();
        setIsVisible(false);
        onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, prefersReducedMotion, onComplete, runNonce, markIntroSeen]);

  // Render the Living ASCII Portrait & floating matrix wisps on the HTML5 canvas
  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.clearRect(0, 0, width, height);

    // Living ASCII matrix starts streaming at 2550ms and locks/breathes through 5600ms
    if (elapsedMs < 2550) return;

    const burstRatio = Math.max(0, Math.min(1, (elapsedMs - 2550) / 400));
    const pts = particlesRef.current;
    const baseFontSize = pts[0]?.fontSize || 9.2;
    const shimmerStep = Math.floor(elapsedMs / 110);

    ctx.font = `700 ${baseFontSize.toFixed(1)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const delay = p.revealDelay ?? 0;
      const cellRaw = Math.max(0, Math.min(1, (elapsedMs - (2800 + delay * 950)) / 920));
      const cellEased = 1 - Math.pow(1 - cellRaw, 3);

      let drawX: number;
      let drawY: number;
      let alpha: number;
      let glyph = p.char || '@';

      if (p.isPortraitPoint) {
        // Matrix vertical stream convergence into the crisp monospace portrait grid
        const startX = p.scatterX;
        const startY = p.scatterY;
        drawX = startX + (p.targetX - startX) * cellEased;
        drawY = startY + (p.targetY - startY) * cellEased;

        const wave = Math.sin(p.targetY * 0.024 - elapsedMs * 0.0045 + (p.shimmerSeed || 0));
        const livingPulse = cellEased > 0.9 ? 0.88 + 0.12 * wave : 1;
        alpha = p.alpha * Math.min(1, burstRatio * 1.25) * (0.3 + 0.7 * cellEased) * livingPulse;

        if (cellRaw < 0.92) {
          // Rapidly decode through ASCII scramble pool while falling/rising into place
          const scrambleIdx =
            (i + shimmerStep * 3) % LIVING_ASCII_SCRAMBLE_POOL.length;
          glyph = LIVING_ASCII_SCRAMBLE_POOL[scrambleIdx];
        } else if (p.altChars && p.altChars.length > 0) {
          // Subtle living character flicker (~7% of cells shimmer at each beat)
          const flickerHash = Math.abs(Math.sin((i + 1) * 19.31 + shimmerStep * 7.13));
          if (flickerHash > 0.93) {
            glyph = p.altChars[shimmerStep % p.altChars.length];
          }
        }
      } else {
        // Ambient floating ASCII matrix wisps around the portrait silhouette
        const driftY = ((elapsedMs * 0.015 + i * 7) % 36) - 18;
        drawX = p.targetX + Math.sin(elapsedMs * 0.0018 + i) * 4;
        drawY = p.targetY - driftY * 0.45;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsedMs * 0.005 + (p.shimmerSeed || i));
        alpha = p.alpha * burstRatio * twinkle;

        if (p.altChars && p.altChars.length > 0 && (shimmerStep + i) % 11 === 0) {
          glyph = p.altChars[shimmerStep % p.altChars.length];
        }
      }

      if (alpha < 0.04) continue;

      const pr = p.r ?? 255;
      const pg = p.g ?? 255;
      const pb = p.b ?? 255;

      ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${Math.min(1, alpha).toFixed(3)})`;
      ctx.fillText(glyph, drawX, drawY);
    }
  }, [isVisible, elapsedMs, portraitSampleReady]);

  const handleSkip = useCallback(() => {
    markIntroSeen();
    setIsVisible(false);
    onComplete?.();
  }, [onComplete, markIntroSeen]);

  const handleReplay = useCallback(() => {
    setElapsedMs(0);
    setRunNonce((n) => n + 1);
  }, []);

  const showTopNavPreview =
    stage === 'particle-portrait' || stage === 'revealing' || elapsedMs >= 2900;
  const showPortfolioLockup =
    stage === 'morph-portfolio' || stage === 'particle-portrait' || stage === 'revealing';
  const isPortraitStage = stage === 'particle-portrait' || stage === 'revealing' || elapsedMs >= 2950;
  const isRevealing = stage === 'revealing';
  const activeStageIndex = INTRO_STAGES.findIndex((spec) => spec.id === stage);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`site-opening-preloader-${runNonce}`}
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          animate={{
            // Curtain reveal: the intro lifts away upward and the site appears beneath it
            clipPath: isRevealing ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)',
          }}
          exit={{
            opacity: 0,
            transition: { duration: 0.2, ease: 'linear' },
          }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#050505] text-white overflow-hidden select-none"
          aria-label="S.M. Toha Portfolio Intro Animation"
          role="status"
        >
          {/* Radial Center Spotlight Vignette (Matches 00:00 - 00:03 of reference video) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.12) 0%, rgba(190, 190, 195, 0.04) 30%, rgba(5, 5, 5, 0.98) 68%, #040404 100%)',
            }}
          />

          {/* Interactive Starfield & S.M. Toha Point-Cloud Portrait Canvas (00:04 - 00:06) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          />

          {/* Perspective floor grid that fades in with the PORTFOLIO lockup */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: showPortfolioLockup ? 1 : 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="intro-floor-grid pointer-events-none absolute inset-x-0 bottom-0 h-[42%] z-[5]"
          />

          {/* Copper light on the leading edge of the curtain as the intro lifts away */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, bottom: '0%' }}
            animate={
              isRevealing ? { opacity: [0, 1, 1, 0], bottom: '100%' } : { opacity: 0, bottom: '0%' }
            }
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none absolute inset-x-0 z-40 h-[3px] bg-gradient-to-r from-transparent via-[#D89D70] to-transparent shadow-[0_0_28px_6px_rgba(216,157,112,0.55)]"
          />

          {/* Top Navigation Bar Reveal (Matches 00:05 - 00:06 top bar in video) */}
          <div className="relative z-30 max-w-[1440px] w-full mx-auto px-6 sm:px-12 pt-6 flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={
                showTopNavPreview
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0.65, y: 0 }
              }
              transition={{ duration: 0.4 }}
              className="flex items-center gap-3"
            >
              <span className="text-xs sm:text-sm font-black tracking-[0.14em] uppercase text-white">
                S.M. TOHA
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-[#9E9890]">
                · {INTRO_STAGES_LABEL(stage, language)}
              </span>
            </motion.div>

            <div className="flex items-center gap-4 sm:gap-7">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: showTopNavPreview ? 0.85 : 0 }}
                transition={{ duration: 0.45 }}
                className="hidden lg:flex items-center gap-6 text-[10px] font-extrabold tracking-[0.18em] uppercase text-[#D4D4D4]"
                aria-hidden="true"
              >
                <span>HOME</span>
                <span>ABOUT</span>
                <span>SERVICES</span>
                <span>PROJECTS</span>
                <span>EXPERIENCE</span>
                <span>CONTACT</span>
              </motion.div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReplay}
                  title="Replay Opening Animation"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-[#E5E5E5] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">
                    {language === 'bn' ? 'রিপ্লে' : 'Replay'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                >
                  {language === 'bn' ? 'স্কিপ করুন' : 'Skip Intro'}
                </button>
              </div>
            </div>
          </div>

          {/* Center Choreographed Stage */}
          <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-8">
            {/* STAGE 1: Glowing Singularity Dot (00:00) */}
            {stage === 'singularity-dot' && (
              <motion.div
                key="stage-singularity-dot"
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0.2, 1.25, 1],
                  opacity: 1,
                }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex items-center justify-center"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white shadow-[0_0_36px_10px_rgba(255,255,255,0.85)]" />
                <div className="absolute w-16 h-16 rounded-full border border-white/25 animate-ping" />
              </motion.div>
            )}

            {/* STAGE 2: Cascading Metallic Letters Unfolding into "S.M. TOHA" (00:01 - 00:02) */}
            {stage === 'unfolding-name' && (
              <div
                key="stage-unfolding-name"
                className="relative flex items-center justify-center"
              >
                <div
                  className="flex items-center justify-center select-none"
                  aria-label="S.M. TOHA"
                >
                  {cascadeLetters.map((item) => {
                    if (item.char === ' ') {
                      return <span key={item.index} className="w-3 sm:w-6 md:w-8" />;
                    }
                    return (
                      <motion.span
                        key={item.index}
                        initial={{
                          x: item.initialX,
                          y: item.initialY,
                          rotate: item.initialRotate,
                          scale: 0.45,
                          opacity: 0,
                        }}
                        animate={{
                          x: 0,
                          y: 0,
                          rotate: 0,
                          scale: 1,
                          opacity: 1,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 210,
                          damping: 19,
                          delay: item.staggerDelaySec,
                        }}
                        className="inline-block font-hero-wide text-4xl sm:text-6xl md:text-7xl lg:text-[84px] font-black tracking-[-0.03em] bg-gradient-to-b from-white via-[#E5E5E5] to-[#737373] bg-clip-text text-transparent drop-shadow-[0_10px_28px_rgba(0,0,0,0.9)]"
                      >
                        {item.char}
                      </motion.span>
                    );
                  })}
                </div>

                {/* Orbiting / Bouncing White Singularity Dot beside the unfolding letters (00:01) */}
                <motion.div
                  initial={{ x: -60, y: -45, scale: 1 }}
                  animate={{
                    x: [-60, 28, 72, 160],
                    y: [-45, 38, 46, 18],
                    scale: [1.1, 0.95, 0.85, 0],
                    opacity: [1, 1, 0.9, 0],
                  }}
                  transition={{ duration: 1.05, ease: 'easeInOut' }}
                  className="pointer-events-none absolute w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white shadow-[0_0_24px_6px_rgba(255,255,255,0.9)]"
                />
              </div>
            )}

            {/* STAGE 3 & 4: Monumental Metallic "PORTFOLIO" + Subtitle & Point-Cloud Portrait (00:03 - 00:06) */}
            {showPortfolioLockup && (
              <motion.div
                key="stage-portfolio-lockup"
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{
                  opacity: 1,
                  scale: isPortraitStage ? 0.95 : 1,
                  y: isPortraitStage ? 115 : 0,
                }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center"
              >
                {/* Monumental Metallic Chrome PORTFOLIO Wordmark */}
                <div
                  className="relative flex items-center justify-center leading-none overflow-hidden"
                  aria-label="PORTFOLIO"
                >
                  {/* Light sweep across the chrome letters */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ left: '-30%', opacity: 0 }}
                    animate={{ left: '112%', opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 0.95, delay: 0.45, ease: [0.4, 0, 0.2, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-[18%] -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent blur-[2px] z-10"
                  />
                  {portfolioLetters.map((char, idx) => (
                    <motion.span
                      key={`${char}-${idx}`}
                      initial={{
                        opacity: 0,
                        y: 22,
                        rotateX: -65,
                        scale: 0.88,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        scale: 1,
                      }}
                      transition={{
                        duration: 0.42,
                        delay: idx * 0.032,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block font-hero-wide text-5xl sm:text-7xl md:text-[96px] lg:text-[122px] font-black tracking-[-0.045em] bg-gradient-to-b from-white via-[#DCDCDC] to-[#686868] bg-clip-text text-transparent drop-shadow-[0_14px_36px_rgba(0,0,0,0.95)]"
                    >
                      {char}
                    </motion.span>
                  ))}
                </div>

                {/* Copper rule that draws in under the wordmark */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-px mt-2 origin-left bg-gradient-to-r from-[#D89D70] via-[#D89D70]/50 to-transparent"
                />

                {/* Role line directly beneath PORTFOLIO */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  className="w-full flex items-center justify-between gap-4 mt-2 sm:mt-3 px-1 sm:px-2"
                >
                  <div className="text-xs sm:text-base md:text-lg tracking-tight">
                    <span className="font-extrabold text-white">
                      {language === 'bn'
                        ? 'সিএফও, GiKPiK · সিটিও, BuildIoTBD'
                        : 'CFO, GiKPiK · CTO, BuildIoTBD'}
                    </span>{' '}
                    <span className="font-normal text-[#A3A3A3]">
                      {language === 'bn'
                        ? '· ফুল-স্ট্যাক, এআই ও আইওটি ডেভেলপার'
                        : '· Full-Stack, AI & IoT Developer'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[#D4D4D4]">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D89D70]" />
                    <span>{language === 'bn' ? 'প্রজেক্টের জন্য উন্মুক্ত' : 'Available for projects'}</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>

          {/* Bottom Timeline & Stage Progress Footer */}
          <div className="relative z-30 max-w-[1440px] w-full mx-auto px-6 sm:px-12 pb-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8E8880]">
            <div className="flex items-center gap-2 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>S.M. TOHA · CREATIVE ENGINEERING PORTFOLIO</span>
            </div>

            <div className="w-48 sm:w-64 flex items-center gap-3">
              <div className="relative flex-1">
                <div className="h-[2px] bg-white/12 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-white/60 via-white to-[#D89D70] transition-all duration-75"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                {/* One marker per stage; reached stages light up */}
                {INTRO_STAGES.map((spec, idx) => (
                  <span
                    key={spec.id}
                    aria-hidden="true"
                    className={`absolute top-1/2 w-[5px] h-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${
                      idx <= activeStageIndex ? 'bg-[#D89D70]' : 'bg-white/25'
                    }`}
                    style={{ left: `${(spec.startMs / INTRO_TOTAL_DURATION_MS) * 100}%` }}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#D4D4D4] tabular-nums w-8 text-right">
                {overallProgress}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function INTRO_STAGES_LABEL(stage: IntroStageId, language: 'en' | 'bn'): string {
  if (language === 'bn') {
    return 'পোর্টফোলিও ইন্ট্রো অ্যানিমেশন';
  }
  switch (stage) {
    case 'singularity-dot':
      return '01 / SINGULARITY';
    case 'unfolding-name':
      return '02 / IDENTITY UNFOLD';
    case 'morph-portfolio':
      return '03 / PORTFOLIO LOCKUP';
    case 'particle-portrait':
      return '04 / LIVING ASCII PORTRAIT';
    case 'revealing':
      return '05 / LAUNCHING';
  }
}
