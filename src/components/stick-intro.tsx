import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { INTRO_SEEN_SESSION_KEY } from '../lib/preloader-choreography';

/**
 * Opening intro: a dot appears, a bar drops onto it like an exclamation mark,
 * then swings round the dot and flings out the letters of the name. The dot
 * rolls into the final full stop, the name scrambles into PORTFOLIO, which
 * settles low on the screen with the role line, then the intro fades away.
 *
 * Plays once per browser session. `?intro=1` forces it, `?introMs=2400` freezes
 * it at one moment (used for screenshots), and the `sm-toha-replay-intro`
 * window event replays it.
 */

const NAME_LEFT = 'S.M.';
const NAME_RIGHT = 'TOHA';
const NAME_ROW = `${NAME_LEFT} ${NAME_RIGHT}.`; // 10 characters: the last "." is where the dot ends up
const TARGET_WORD = 'PORTFOLIO';

// Timeline, in milliseconds.
const T = {
  dotIn: [0, 320],
  drop: [320, 720],
  swingLeft: [760, 1380],
  swingRight: [1380, 2080],
  swingBack: [2080, 2380],
  settle: [2380, 2780],
  scramble: [3000, 3800],
  lower: [3850, 4550],
  details: [4250, 4750],
  out: [5250, 5800],
} as const;
export const STICK_INTRO_TOTAL_MS = T.out[1];

// Bar angle limits (degrees, 0 = upright, negative = leaning left).
const LEFT_ANGLE = -112;
const RIGHT_ANGLE = 112;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const progress = (t: number, [a, b]: readonly [number, number]) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const easeOutBack = (k: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const easeOutBounce = (k: number) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (k < 1 / d1) return n1 * k * k;
  if (k < 2 / d1) return n1 * (k -= 1.5 / d1) * k + 0.75;
  if (k < 2.5 / d1) return n1 * (k -= 2.25 / d1) * k + 0.9375;
  return n1 * (k -= 2.625 / d1) * k + 0.984375;
};

function barAngleAt(t: number): number {
  if (t < T.swingLeft[0]) return 0;
  if (t < T.swingLeft[1]) return lerp(0, LEFT_ANGLE, easeInOut(progress(t, T.swingLeft)));
  if (t < T.swingRight[1]) return lerp(LEFT_ANGLE, RIGHT_ANGLE, easeInOut(progress(t, T.swingRight)));
  if (t < T.swingBack[1]) return lerp(RIGHT_ANGLE, 0, easeOut(progress(t, T.swingBack)));
  return 0;
}

/** When the bar first points at a given angle on its swing, so a letter leaves the bar right then. */
function timeForAngle(angle: number): number {
  const from = angle < 0 ? T.swingLeft[0] : T.swingRight[0];
  const to = angle < 0 ? T.swingLeft[1] : T.swingRight[1];
  for (let ms = from; ms <= to; ms += 4) {
    const a = barAngleAt(ms);
    if ((angle < 0 && a <= angle) || (angle > 0 && a >= angle)) return ms;
  }
  return to;
}

interface Layout {
  ready: boolean;
  fontPx: number;
  /** Centre of each character of NAME_ROW, relative to the stage centre. */
  chars: { x: number; y: number; w: number }[];
  /** The same characters with a normal word space, where the name settles. */
  finalChars: { x: number; y: number; w: number }[];
  pivot: { x: number; y: number };
  barLength: number;
  barWidth: number;
  barGap: number;
  dot: number;
  portfolioScale: number;
}

const EMPTY_LAYOUT: Layout = {
  ready: false,
  fontPx: 100,
  chars: [],
  finalChars: [],
  pivot: { x: 0, y: 0 },
  barLength: 70,
  barWidth: 16,
  barGap: 14,
  dot: 20,
  portfolioScale: 1,
};

function readInitialVisibility(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('intro') === '1' || params.get('introMs') !== null) return true;
  if (params.get('autostart') === '1' || window.location.pathname.startsWith('/admin')) return false;
  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_SESSION_KEY) === '1') return false;
  } catch {
    // Session storage unavailable: play the intro.
  }
  return true;
}

function readFrozenTime(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('introMs');
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

interface StickIntroProps {
  /** Colour of the final full stop and the small accents. */
  accent?: string;
  role?: string;
  roleItalic?: string;
  onComplete?: () => void;
}

export const StickIntro: React.FC<StickIntroProps> = ({
  accent = '#D89D70',
  role = 'Full-Stack, AI & IoT',
  roleItalic = 'Developer',
  onComplete,
}) => {
  const [visible, setVisible] = useState(readInitialVisibility);
  const frozen = useMemo(readFrozenTime, []);
  const [t, setT] = useState<number>(frozen ?? 0);
  const [runId, setRunId] = useState(0);
  const [layout, setLayout] = useState<Layout>(EMPTY_LAYOUT);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const measureRowRef = useRef<HTMLDivElement | null>(null);
  const measureWordRef = useRef<HTMLSpanElement | null>(null);
  const measureFinalRef = useRef<HTMLDivElement | null>(null);
  const baselineRef = useRef<HTMLSpanElement | null>(null);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  // Replay from anywhere (the footer's "Replay Intro Animation" button).
  useEffect(() => {
    const replay = () => {
      setT(0);
      setVisible(true);
      setRunId((n) => n + 1);
    };
    window.addEventListener('sm-toha-replay-intro', replay);
    return () => window.removeEventListener('sm-toha-replay-intro', replay);
  }, []);

  // Escape skips.
  useEffect(() => {
    if (!visible || frozen !== null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, frozen, finish]);

  // Keep the page from scrolling under the intro.
  useEffect(() => {
    if (!visible) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [visible]);

  // Measure where each letter sits once the font is ready, and on resize.
  useLayoutEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const measure = () => {
      const stage = stageRef.current;
      const row = measureRowRef.current;
      const finalRow = measureFinalRef.current;
      const word = measureWordRef.current;
      const base = baselineRef.current;
      if (!stage || !row || !finalRow || !word || !base) return;
      const s = stage.getBoundingClientRect();
      const cx = s.left + s.width / 2;
      const cy = s.top + s.height / 2;
      const centres = (parent: HTMLElement) =>
        (Array.from(parent.children) as HTMLElement[])
          .filter((el) => el.dataset.ch !== undefined)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy, w: r.width };
          });
      const chars = centres(row);
      const finalChars = centres(finalRow);
      const fontPx = parseFloat(getComputedStyle(row).fontSize) || 100;
      const gapSlot = chars[NAME_LEFT.length];
      const baseline = base.getBoundingClientRect().bottom - cy;
      const capHeight = fontPx * 0.72;
      const barLength = capHeight;
      const barGap = fontPx * 0.08;
      const dot = fontPx * 0.16;
      // The bar stands on the baseline in the gap between the two words, with
      // the dot just under it, like an upside-down "i".
      const pivot = { x: gapSlot ? gapSlot.x : 0, y: baseline + barGap + dot * 0.5 };
      const wordWidth = word.getBoundingClientRect().width || 1;
      const portfolioScale = Math.min(2.2, (s.width * 0.92) / wordWidth);
      if (!cancelled) {
        setLayout({
          ready: true,
          fontPx,
          chars,
          finalChars,
          pivot,
          barLength,
          barWidth: fontPx * 0.15,
          barGap,
          dot,
          portfolioScale,
        });
      }
    };
    measure();
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(() => {
      if (!cancelled) measure();
    });
    window.addEventListener('resize', measure);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', measure);
    };
  }, [visible, runId]);

  // Clock.
  useEffect(() => {
    if (!visible || frozen !== null) return;
    if (reducedMotion && new URLSearchParams(window.location.search).get('intro') !== '1') {
      const id = window.setTimeout(finish, 250);
      return () => window.clearTimeout(id);
    }
    if (!layout.ready) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      setT(Math.min(STICK_INTRO_TOTAL_MS, elapsed));
      if (elapsed < STICK_INTRO_TOTAL_MS) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, frozen, reducedMotion, layout.ready, runId, finish]);

  // Release times for each letter: the ones nearest the bar leave first.
  const releases = useMemo(() => {
    const left = Array.from(NAME_LEFT).map((_, i) => {
      const order = NAME_LEFT.length - 1 - i; // nearest first
      const angle = -20 - (order * (Math.abs(LEFT_ANGLE) - 30)) / Math.max(1, NAME_LEFT.length - 1);
      return { index: i, angle, time: timeForAngle(angle) };
    });
    const right = Array.from(NAME_RIGHT).map((_, i) => {
      const angle = 20 + (i * (RIGHT_ANGLE - 30)) / Math.max(1, NAME_RIGHT.length - 1);
      return { index: NAME_LEFT.length + 1 + i, angle, time: timeForAngle(angle) };
    });
    return [...left, ...right];
  }, []);

  if (!visible) return null;

  const { pivot, barLength, barWidth, barGap, dot, chars, finalChars, fontPx } = layout;
  const angle = barAngleAt(t);
  const rad = (angle * Math.PI) / 180;
  const releaseRadius = barGap + dot * 0.5 + barLength * 0.6;
  const releasePoint = (a: number) => {
    const r = (a * Math.PI) / 180;
    return { x: pivot.x + Math.sin(r) * releaseRadius, y: pivot.y - Math.cos(r) * releaseRadius };
  };

  // Dot.
  const dotIn = easeOutBack(progress(t, T.dotIn));
  const settle = easeInOut(progress(t, T.settle));
  const periodTarget = finalChars[NAME_ROW.length - 1];
  const dotX = periodTarget ? lerp(pivot.x, periodTarget.x, settle) : pivot.x;
  // The full stop's centre sits a little above the baseline.
  const periodY = pivot.y - barGap - dot * 0.5 - fontPx * 0.09;
  const dotY = lerp(pivot.y, periodY, settle) + Math.sin(Math.PI * settle) * fontPx * 0.22;
  const dotScale = dotIn * lerp(1, 0.95, settle);
  const dotColor = settle > 0.5 ? accent : '#e9eaee';

  // Bar.
  const dropK = progress(t, T.drop);
  const dropOffset = t < T.drop[0] ? -1 : (1 - easeOutBounce(dropK)) * -1;
  const barVisible = t >= T.drop[0];
  const barFade = 1 - progress(t, [T.settle[0], T.settle[0] + 240]);
  const barShrink = lerp(1, 0.2, progress(t, [T.settle[0], T.settle[0] + 240]));

  // Scramble and the move to the lower part of the screen.
  const scrambleK = progress(t, T.scramble);
  const nameRowVisible = scrambleK === 0;
  const lowerK = easeInOut(progress(t, T.lower));
  const detailsK = easeOut(progress(t, T.details));
  const outK = easeInOut(progress(t, T.out));

  // Swap the name for PORTFOLIO one letter at a time, from the left.
  let scrambleText = NAME_ROW;
  if (!nameRowVisible) {
    const swapped = Math.min(TARGET_WORD.length, Math.floor(scrambleK * (TARGET_WORD.length + 1)));
    scrambleText =
      swapped >= TARGET_WORD.length ? TARGET_WORD : TARGET_WORD.slice(0, swapped) + NAME_ROW.slice(swapped);
  }

  const metalText: React.CSSProperties = {
    backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #eef0f3 38%, #a9adb6 78%, #7d828c 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };

  const wordFont: React.CSSProperties = {
    fontFamily: "'Inter Tight', 'Inter', system-ui, sans-serif",
    fontWeight: 900,
    letterSpacing: '-0.045em',
    lineHeight: 1,
    fontSize: 'clamp(54px, 12.5vw, 190px)',
  };

  // How far PORTFOLIO drops and grows at the end.
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const lowerY = lerp(0, viewportH * 0.26, lowerK);
  const wordScale = lerp(1, layout.portfolioScale, lowerK);

  return (
    <div
      role="status"
      aria-label="S.M. Toha portfolio intro"
      data-stick-intro=""
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 45%, #1c1e22 0%, #0e0f11 45%, #050506 100%)',
        opacity: 1 - outK,
        transform: `translateY(${-outK * 3}vh)`,
        pointerEvents: outK > 0.6 ? 'none' : 'auto',
      }}
    >
      {/* Fine specks that fade in with the final layout, like the reel's grain. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: detailsK * 0.9,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.7) 0.6px, transparent 0.9px), radial-gradient(rgba(255,255,255,0.45) 0.5px, transparent 0.8px), radial-gradient(rgba(255,255,255,0.3) 0.5px, transparent 0.8px)',
          backgroundSize: '17px 19px, 29px 31px, 43px 41px',
          backgroundPosition: '0 0, 9px 13px, 21px 5px',
        }}
      />

      {/* Small top bar that appears with the final layout. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'clamp(16px, 3vw, 34px) clamp(18px, 4vw, 48px)',
          fontFamily: "'Inter Tight', 'Inter', system-ui, sans-serif",
          color: '#e9eaee',
          opacity: detailsK,
          transform: `translateY(${(1 - detailsK) * -10}px)`,
        }}
      >
        <span style={{ fontWeight: 800, letterSpacing: '0.14em', fontSize: 13 }}>S.M. TOHA</span>
        <span className="hidden sm:flex" style={{ gap: 26, fontSize: 11, letterSpacing: '0.14em', color: '#9a9ea8' }}>
          <span style={{ color: '#e9eaee', borderBottom: '1px solid #e9eaee', paddingBottom: 3 }}>HOME</span>
          <span>ABOUT</span>
          <span>PROJECTS</span>
          <span>EXPERIENCE</span>
          <span>CONTACT</span>
        </span>
      </div>

      <div ref={stageRef} style={{ position: 'absolute', inset: 0 }}>
        {/* Hidden rows used only to measure letter positions. */}
        <div
          ref={measureRowRef}
          aria-hidden="true"
          style={{
            ...wordFont,
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            whiteSpace: 'pre',
            visibility: 'hidden',
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          {Array.from(NAME_ROW).map((ch, i) =>
            ch === ' ' ? (
              <span key={i} data-ch="" style={{ display: 'inline-block', width: '0.62em' }}>
                {' '}
              </span>
            ) : (
              <span key={i} data-ch="">
                {ch}
              </span>
            )
          )}
          <span ref={baselineRef} style={{ display: 'inline-block', width: 0, height: 0 }} />
        </div>
        <div
          ref={measureFinalRef}
          aria-hidden="true"
          style={{
            ...wordFont,
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            whiteSpace: 'pre',
            visibility: 'hidden',
            display: 'flex',
          }}
        >
          {Array.from(NAME_ROW).map((ch, i) => (
            <span key={i} data-ch="">
              {ch}
            </span>
          ))}
        </div>
        <span
          ref={measureWordRef}
          aria-hidden="true"
          style={{ ...wordFont, position: 'absolute', left: 0, top: 0, visibility: 'hidden', whiteSpace: 'pre' }}
        >
          {TARGET_WORD}
        </span>

        {layout.ready && (
          <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}>
            {/* Soft light that follows the bar while it swings, as in the reel. */}
            {nameRowVisible && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: pivot.x,
                  top: pivot.y - barLength * 0.6,
                  width: barLength * 4.2,
                  height: barLength * 4.2,
                  marginLeft: -barLength * 2.1,
                  marginTop: -barLength * 2.1,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 40%, rgba(255,255,255,0) 70%)',
                  opacity:
                    progress(t, [T.drop[1] - 100, T.swingLeft[0] + 200]) * (1 - progress(t, [T.swingBack[1], T.settle[1]])),
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Letters flung out by the bar. */}
            {nameRowVisible &&
              releases.map(({ index, angle: a, time }) => {
                const swingSlot = chars[index];
                const finalSlot = finalChars[index] ?? swingSlot;
                if (!swingSlot) return null;
                const target = {
                  x: lerp(swingSlot.x, finalSlot.x, settle),
                  y: lerp(swingSlot.y, finalSlot.y, settle),
                };
                const k = clamp01((t - time) / 420);
                if (k <= 0) return null;
                const from = releasePoint(a);
                const e = easeOutBack(k);
                const x = lerp(from.x, target.x, e);
                const y = lerp(from.y, target.y, e);
                const rot = lerp(a * 0.8, 0, easeOut(k));
                const scale = lerp(0.35, 1, easeOut(k));
                return (
                  <span
                    key={index}
                    style={{
                      ...wordFont,
                      ...metalText,
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
                      opacity: clamp01(k * 3),
                      whiteSpace: 'pre',
                    }}
                  >
                    {NAME_ROW[index]}
                  </span>
                );
              })}

            {/* The bar, standing on the dot and turning round it. */}
            {nameRowVisible && barVisible && barFade > 0 && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: pivot.x,
                  top: pivot.y,
                  width: 0,
                  height: 0,
                  transform: `translateY(${dropOffset * (viewportH * 0.7)}px) rotate(${angle}deg)`,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: -barWidth / 2,
                    top: -(barGap + dot * 0.5 + barLength * barShrink),
                    width: barWidth,
                    height: barLength * barShrink,
                    borderRadius: barWidth * 0.12,
                    background: 'linear-gradient(180deg, #f6f7f9 0%, #d8dbe0 45%, #868b95 100%)',
                    opacity: barFade,
                    boxShadow: '0 0 24px rgba(255,255,255,0.08)',
                  }}
                />
              </div>
            )}

            {/* The dot. It ends as the full stop after the name. */}
            {nameRowVisible && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: dotX,
                  top: dotY,
                  width: dot,
                  height: dot,
                  marginLeft: -dot / 2,
                  marginTop: -dot / 2,
                  borderRadius: '50%',
                  background: dotColor,
                  transform: `scale(${dotScale})`,
                  boxShadow: settle > 0.5 ? `0 0 18px ${accent}66` : '0 0 22px rgba(255,255,255,0.25)',
                  transition: 'background 160ms linear',
                }}
              />
            )}

            {/* Scramble into PORTFOLIO, then move it down and grow it. */}
            {!nameRowVisible && (
              <span
                style={{
                  ...wordFont,
                  ...metalText,
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  whiteSpace: 'pre',
                  transform: `translate(-50%, -50%) translateY(${lowerY}px) scale(${wordScale})`,
                  letterSpacing: '-0.03em',
                }}
              >
                {scrambleText}
              </span>
            )}

            {/* Role line under the big word. */}
            {detailsK > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: '-47vw',
                  top: lowerY + fontPx * layout.portfolioScale * 0.42 + 14,
                  width: '94vw',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0 clamp(4px, 2vw, 30px)',
                  boxSizing: 'border-box',
                  opacity: detailsK,
                  transform: `translateY(${(1 - detailsK) * 12}px)`,
                  fontFamily: "'Inter Tight', 'Inter', system-ui, sans-serif",
                  color: '#f1f2f5',
                }}
              >
                <span style={{ fontSize: 'clamp(15px, 1.9vw, 24px)', fontWeight: 700, letterSpacing: '-0.01em' }}>
                  {role}{' '}
                  <em style={{ fontWeight: 400, fontStyle: 'italic', color: '#c9ccd3' }}>{roleItalic}</em>
                </span>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      border: '1px solid #3a3d44',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      color: accent,
                    }}
                  >
                    ●
                  </span>
                  <span
                    style={{
                      height: 30,
                      padding: '0 16px',
                      borderRadius: 999,
                      border: '1px solid #3a3d44',
                      display: 'inline-flex',
                      alignItems: 'center',
                      fontSize: 12,
                      color: '#c9ccd3',
                    }}
                  >
                    Contact
                  </span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {frozen === null && (
        <button
          type="button"
          onClick={finish}
          style={{
            position: 'absolute',
            right: 'clamp(14px, 3vw, 34px)',
            bottom: 'clamp(14px, 3vw, 30px)',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.18)',
            color: '#c9ccd3',
            borderRadius: 999,
            padding: '7px 14px',
            fontSize: 12,
            letterSpacing: '0.08em',
            cursor: 'pointer',
            opacity: 1 - detailsK,
            fontFamily: "'Inter Tight', 'Inter', system-ui, sans-serif",
          }}
        >
          Skip intro
        </button>
      )}
    </div>
  );
};

export default StickIntro;
