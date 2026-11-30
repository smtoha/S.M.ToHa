import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion, Variants } from 'motion/react';
import { ArrowRight, Download, Github, Linkedin, Mail, ExternalLink, Building2, Cpu } from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import { ThemeMode } from '../App';
import { useLanguage } from '../context/language-context';

interface HeroSectionProps {
  onViewWork: () => void;
  onOpenContact: () => void;
  onOpenResume?: () => void;
  theme?: ThemeMode;
}

const HERO_BAND_SERVICES_EN = [
  'Websites',
  'Web Apps',
  'Mobile Apps',
  'Automation',
  'AI Workflows',
  'E-Commerce',
  'IoT Telemetry',
  'Custom Dashboards',
];

const HERO_BAND_SERVICES_BN = [
  'ওয়েবসাইট',
  'ওয়েব অ্যাপ',
  'মোবাইল অ্যাপ',
  'অটোমেশন',
  'এআই ওয়ার্কফ্লো',
  'ই-কমার্স',
  'আইওটি সিস্টেম',
  'ড্যাশবোর্ড',
];

const HERO_BAND_TECH = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Python',
  'FastAPI',
  'ESP32 IoT',
  'PostgreSQL',
  'Tailwind CSS',
  'Docker',
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onViewWork,
  onOpenContact,
  onOpenResume,
  theme = 'light',
}) => {
  const [imgFallback, setImgFallback] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [statCounts, setStatCounts] = useState([0, 0, 0]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { t, language } = useLanguage();

  const parseStatValue = (rawVal: string | undefined, fallbackNum: number) => {
    if (!rawVal) return { target: fallbackNum, suffix: '+' };
    const match = rawVal.trim().match(/^(\d+)(.*)$/);
    if (match) {
      return { target: parseInt(match[1], 10) || fallbackNum, suffix: match[2] || '' };
    }
    return { target: fallbackNum, suffix: '' };
  };

  const stat0 = parseStatValue(siteMetadata.heroStats?.[0]?.value, 4);
  const stat1 = parseStatValue(siteMetadata.heroStats?.[1]?.value, 18);
  const stat2 = parseStatValue(siteMetadata.heroStats?.[2]?.value, 2);

  const heroStats = [
    {
      target: stat0.target,
      suffix: stat0.suffix,
      label: t.hero.stats.projects,
      accent: siteMetadata.heroStats?.[0]?.accent ?? false,
    },
    {
      target: stat1.target,
      suffix: stat1.suffix,
      label: t.hero.stats.technologies,
      accent: siteMetadata.heroStats?.[1]?.accent ?? false,
    },
    {
      target: stat2.target,
      suffix: stat2.suffix,
      label: t.hero.stats.yearsLearning,
      accent: siteMetadata.heroStats?.[2]?.accent ?? true,
    },
  ];

  const nameTokens = (siteMetadata.name || 'S.M. TOHA').trim().split(/\s+/);
  const heroFirstLine = nameTokens[0] || 'S.M.';
  const heroSecondLine = nameTokens.slice(1).join(' ') || 'TOHA';

  // Count-up numbers like GiKPiK stats
  useEffect(() => {
    const targets = [stat0.target, stat1.target, stat2.target];
    if (prefersReducedMotion) {
      setStatCounts(targets);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setStatCounts(targets.map((val) => Math.max(0, Math.round(val * eased))));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, stat0.target, stat1.target, stat2.target]);

  // Interactive GiKPiK Particle Field that climbs from bottom to top, forms the geometric peak crest, repels on pointermove & bursts on click
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined') return;

    // GiKPiK signature peak geometry path
    const PEAK_PATH =
      'M256.5,0 L512,265.5 L268.5,512 L268.5,240 L272.5,240 L318,285.5 L318,342 L394,266 L256.5,126 L119,266 L195,342 L195,285.5 L240.5,240 L244.5,240 L244.5,512 L0,265.5 Z';

    const COLORS =
      theme === 'dark'
        ? ['#D89D70', '#E5B087', '#BD875D', '#4EA470']
        : ['#6E452F', '#B86B35', '#BD875D', '#438A60'];

    const S = 512;
    const INSET = 0.08;
    const off = document.createElement('canvas');
    off.width = S;
    off.height = S;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;
    octx.fillStyle = '#fff';
    octx.fill(new Path2D(PEAK_PATH));
    const mask = octx.getImageData(0, 0, S, S).data;
    const inside = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < S && y < S && mask[((y | 0) * S + (x | 0)) * 4 + 3] > 128;

    interface Particle {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      s: number;
      ph: number;
      delay: number;
      c: number;
    }

    let W = 0;
    let H = 0;
    let parts: Particle[] = [];
    const t0 = performance.now();
    const ptr = { x: -9999, y: -9999, on: false };

    const build = () => {
      const r = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = W < 420 ? 10 : 8.5;
      const markPx = W * (1 - 2 * INSET);
      const step = (gap * S) / Math.max(markPx, 1);
      const targets: [number, number][] = [];

      for (let y = step / 2; y < S; y += step) {
        const row = Math.round(y / step) % 2;
        for (let x = step / 2 + (row ? step / 2 : 0); x < S; x += step) {
          if (inside(x, y)) {
            targets.push([W * INSET + (x / S) * markPx, H * INSET + (y / S) * markPx]);
          }
        }
      }

      parts = targets.map(([tx, ty], i) => {
        const prev = parts[i];
        return {
          x: prev ? prev.x : Math.random() * W,
          y: prev ? prev.y : H * (0.7 + Math.random() * 0.45),
          tx,
          ty,
          vx: prev ? prev.vx : 0,
          vy: prev ? prev.vy : 0,
          s: 1.8 + (i % 3) * 0.6,
          ph: (i * 1.37) % 6.28,
          delay: 180 + (1 - ty / H) * 780 + (i % 7) * 35,
          c: Math.min(3, Math.floor((ty / H) * 4)),
        };
      });
    };

    build();

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(now - last, 40) / 16.67;
      last = now;
      const el = now - t0;
      const damp = Math.pow(0.84, dt);
      const R = 92;
      const R2 = R * R;

      for (const p of parts) {
        if (el > p.delay) {
          let ax = (p.tx - p.x) * 0.055;
          let ay = (p.ty - p.y) * 0.055;
          if (ptr.on) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 1;
              const f = (1 - d / R) * (1 - d / R) * 6.5;
              ax += (dx / d) * f;
              ay += (dy / d) * f;
            }
          }
          p.vx = (p.vx + ax * dt) * damp;
          p.vy = (p.vy + ay * dt) * damp;
        } else {
          p.vx += Math.sin(now / 900 + p.ph) * 0.02 * dt;
          p.vy += Math.cos(now / 1100 + p.ph) * 0.02 * dt;
          p.vx *= 0.97;
          p.vy *= 0.97;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = theme === 'dark' ? 0.52 : 0.36;

      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = COLORS[c];
        ctx.beginPath();
        for (const p of parts) {
          if (p.c !== c || el <= p.delay) continue;
          ctx.rect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
        }
        ctx.fill();
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    const getLocalCoords = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [
        (e.clientX - r.left) * (W / Math.max(r.width, 1)),
        (e.clientY - r.top) * (H / Math.max(r.height, 1)),
      ];
    };

    const handlePointerMove = (e: PointerEvent) => {
      const [lx, ly] = getLocalCoords(e);
      ptr.x = lx;
      ptr.y = ly;
      ptr.on = true;
    };

    const handlePointerLeave = () => {
      ptr.on = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const [cx, cy] = getLocalCoords(e);
      for (const p of parts) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 240) {
          const f = (1 - d / 240) * 18;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }
    };

    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerleave', handlePointerLeave);
    stage.addEventListener('pointerdown', handlePointerDown);

    const ro = new ResizeObserver(() => {
      build();
    });
    ro.observe(stage);

    return () => {
      window.cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      stage.removeEventListener('pointerdown', handlePointerDown);
      ro.disconnect();
    };
  }, [prefersReducedMotion, theme]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const relY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setPointerOffset({
      x: Math.round(relX * 26),
      y: Math.round(relY * 18),
    });
  };

  const handleMouseLeave = () => {
    setPointerOffset({ x: 0, y: 0 });
  };

  const heroGridVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.14,
        delayChildren: prefersReducedMotion ? 0 : 0.06,
      },
    },
  };

  const heroZoneVariants: Variants = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.58,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  const servicesBand = language === 'bn' ? HERO_BAND_SERVICES_BN : HERO_BAND_SERVICES_EN;

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden hero-surface border-b border-[#E5DDD0]/80 dark:border-[#2A241E]"
    >
      {/* 1. GiKPiK Swaying Skewed Aurora Curtains (.aurora) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <i className="gk-aurora-curtain left-[12%] w-[18vw]" />
        <i
          className="gk-aurora-curtain left-[44%] w-[15vw]"
          style={{ animationDuration: '28s', animationDelay: '-9s', opacity: 0.22 }}
        />
        <i
          className="gk-aurora-curtain left-[72%] w-[20vw]"
          style={{ animationDuration: '25s', animationDelay: '-16s', opacity: 0.26 }}
        />
      </div>

      {/* 2. GiKPiK 3D Perspective Scrolling Grid Floor (.grid-floor) */}
      <div className="gk-grid-floor" aria-hidden="true" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-0 lg:pt-3 lg:pb-0">
        {/* Ambient Connecting Trajectory Arcs Behind the 3 Columns (z-0, never over face) */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full z-0 opacity-45 dark:opacity-55"
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="heroArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#BD875D" stopOpacity="0.05" />
              <stop offset="35%" stopColor="#BD875D" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#B86B35" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#BD875D" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <motion.path
            d="M 80 340 Q 420 120 720 260 T 1360 140"
            stroke="url(#heroArcGrad)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
          />
          {!prefersReducedMotion && (
            <>
              <circle r="3.5" fill="#B86B35">
                <animateMotion
                  dur="7s"
                  repeatCount="indefinite"
                  path="M 80 340 Q 420 120 720 260 T 1360 140"
                />
              </circle>
              <circle r="3" fill="#BD875D">
                <animateMotion
                  dur="7s"
                  begin="3.5s"
                  repeatCount="indefinite"
                  path="M 80 340 Q 420 120 720 260 T 1360 140"
                />
              </circle>
            </>
          )}
        </svg>

        <motion.div
          className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-2"
          variants={heroGridVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Zone 1: Left Identity Column */}
          <motion.div
            variants={heroZoneVariants}
            style={{
              transform: `translate3d(${pointerOffset.x * 0.2}px, ${pointerOffset.y * 0.2}px, 0)`,
            }}
            className="lg:col-span-5 z-10 py-4 lg:py-6 transition-transform duration-200 ease-out"
          >
            {/* GiKPiK Animated Eyebrow with Expanding Lead Line */}
            <div className="flex items-center gap-2.5 mb-2">
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 0.8, 0.2, 1], delay: 0.1 }}
                className="inline-block w-7 h-[2px] origin-left bg-gradient-to-r from-[#6E452F] dark:from-[#D89D70] to-transparent"
                aria-hidden="true"
              />
              <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.26em] text-[#4E4841] dark:text-[#B5ABA0] uppercase">
                {t.hero.eyebrow}
              </p>
            </div>

            {/* GiKPiK Line-by-Line Masked Display Headline Reveal + Flowing Gradient Shimmer */}
            <h1 className="font-hero-wide uppercase select-none leading-[0.86] mb-3">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: prefersReducedMotion ? 0 : '108%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 0.8, 0.2, 1], delay: 0.08 }}
                  className="block text-[54px] sm:text-[68px] xl:text-[78px] font-black text-[#171512] dark:text-[#F5EFE6] tracking-[-0.04em]"
                >
                  {heroFirstLine}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: prefersReducedMotion ? 0 : '108%' }}
                  animate={{
                    y: 0,
                    backgroundPosition: prefersReducedMotion ? '0% 50%' : ['0% 50%', '200% 50%'],
                  }}
                  transition={{
                    y: { duration: 0.78, ease: [0.22, 0.8, 0.2, 1], delay: 0.18 },
                    backgroundPosition: { duration: 6, repeat: Infinity, ease: 'linear' },
                  }}
                  style={{ backgroundSize: '200% 100%' }}
                  className="block text-[54px] sm:text-[68px] xl:text-[78px] font-black bg-gradient-to-r from-[#6E452F] via-[#B86B35] to-[#6E452F] dark:from-[#D89D70] dark:via-[#F3C69F] dark:to-[#D89D70] bg-clip-text text-transparent tracking-[-0.03em]"
                >
                  {heroSecondLine}
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="text-[14px] sm:text-[15px] text-[#3E3933] dark:text-[#C8BEB3] leading-[1.45] max-w-[390px] mb-5 font-medium"
            >
              {t.hero.intro}
            </motion.p>

            {/* Primary & Secondary CTAs with GiKPiK 45-Deg Cut Corners, Light Sweep & Spring Lift */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <motion.button
                type="button"
                onClick={onViewWork}
                whileHover={prefersReducedMotion ? undefined : { y: -2.5, scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="gk-cut-btn group inline-flex items-center gap-2.5 px-6 py-2.5 bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-[13px] font-bold shadow-sm hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t.hero.viewWork}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
              </motion.button>

              <motion.a
                href={onOpenResume ? '/resume' : siteMetadata.cvUrl}
                download={onOpenResume ? undefined : 'SM-Toha-CV.pdf'}
                onClick={(e) => {
                  if (onOpenResume) {
                    e.preventDefault();
                    onOpenResume();
                  }
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2.5, scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="gk-cut-btn inline-flex items-center gap-2 px-5 py-2.5 bg-[#FBF7F0] dark:bg-[#221D19] text-[#171512] dark:text-[#F5EFE6] border border-[#D8CBB8] dark:border-[#3A312A] text-[13px] font-semibold hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-all whitespace-nowrap shrink-0 shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />
                <span>{t.hero.downloadCv}</span>
              </motion.a>
            </div>

            {/* Social Links Strip with Staggered Hover Lift */}
            <div className="flex flex-wrap items-center gap-5 text-[12px] font-semibold text-[#3B352F] dark:text-[#C8BEB3]">
              <motion.a
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                href={siteMetadata.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap"
              >
                <Github className="w-3.5 h-3.5 text-[#171512] dark:text-[#F5EFE6]" />
                <span>GitHub</span>
              </motion.a>
              <motion.a
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                href={siteMetadata.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#171512] dark:text-[#F5EFE6]" />
                <span>LinkedIn</span>
              </motion.a>
              <motion.a
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                href={siteMetadata.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap"
              >
                <svg
                  className="w-3.5 h-3.5 text-[#171512] dark:text-[#F5EFE6]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>Twitter (X)</span>
              </motion.a>
              <motion.button
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#171512] dark:text-[#F5EFE6]" />
                <span>Email</span>
              </motion.button>
            </div>

            {/* Side-by-Side Ventures / Companies Strip: GiKPiK.tech & BuildIoT BD */}
            <div className="mt-4 pt-3.5 border-t border-[#E6DDD0]/80 dark:border-[#2C2621] flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E452F] dark:text-[#D89D70] font-semibold mr-1">
                {language === 'bn' ? 'আমার কোম্পানি:' : 'VENTURES:'}
              </span>
              <a
                href={siteMetadata.gikpikUrl || 'https://gikpik.tech/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFE7DA]/90 dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#3A312A] text-[11.5px] font-semibold text-[#171512] dark:text-[#F5EFE6] hover:border-[#6E452F] dark:hover:border-[#D89D70] transition-all group"
              >
                <Building2 className="w-3 h-3 text-[#6E452F] dark:text-[#A3E635]" />
                <span>GiKPiK</span>
                <span className="text-[10px] font-mono text-[#756C63] dark:text-[#9E9287]">
                  {language === 'bn' ? '· CFO' : '· CFO'}
                </span>
                <ExternalLink className="w-2.5 h-2.5 text-[#756C63] dark:text-[#9E9287] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <a
                href={siteMetadata.buildiotUrl || 'https://buildiotbd.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFE7DA]/90 dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#3A312A] text-[11.5px] font-semibold text-[#171512] dark:text-[#F5EFE6] hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-all group"
              >
                <Cpu className="w-3 h-3 text-[#BD875D] dark:text-[#D89D70]" />
                <span>BuildIoTBD</span>
                <span className="text-[10px] font-mono text-[#756C63] dark:text-[#9E9287]">
                  {language === 'bn' ? '· CTO' : '· CTO'}
                </span>
                <ExternalLink className="w-2.5 h-2.5 text-[#756C63] dark:text-[#9E9287] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          </motion.div>

          {/* Zone 2: Center GiKPiK Interactive Stage (Particle Peak Canvas + Dual Back-Halo + Unobstructed Portrait) */}
          <motion.div
            ref={stageRef}
            variants={heroZoneVariants}
            className="lg:col-span-4 relative flex items-end justify-center self-end min-h-[300px] sm:min-h-[350px]"
          >
            {/* Interactive GiKPiK Particle Peak Canvas (Pointer-Repel + Click-Burst) */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-auto absolute inset-0 w-full h-full z-0 cursor-crosshair"
              title="Interactive GiKPiK particle field — move cursor or click to burst"
            />

            {/* Dual Counter-Rotating Geometric Halo Rings Strictly Behind Portrait (z-0) */}
            <motion.svg
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
              transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute bottom-3 w-64 h-64 sm:w-80 sm:h-80 z-0 opacity-50 dark:opacity-45"
              viewBox="0 0 280 280"
              fill="none"
            >
              <circle
                cx="140"
                cy="140"
                r="128"
                stroke="#BD875D"
                strokeWidth="1"
                strokeDasharray="8 12"
              />
              <circle
                cx="140"
                cy="140"
                r="108"
                stroke="#B86B35"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                strokeDasharray="4 14"
              />
              <circle cx="140" cy="12" r="3.5" fill="#B86B35" />
              <circle cx="268" cy="140" r="3" fill="#BD875D" />
              <circle cx="12" cy="140" r="3" fill="#BD875D" />
            </motion.svg>

            {/* Center Portrait (Unobstructed Face, Subtle Depth Parallax, Seamless Bottom-Flush Composite) */}
            <div
              style={{
                transform: `translate3d(${pointerOffset.x * -0.22}px, 0, 0)`,
              }}
              className="relative z-10 w-full flex items-end justify-center pointer-events-none transition-transform duration-200 ease-out"
            >
              {!imgFallback ? (
                <img
                  src={
                    theme === 'dark'
                      ? '/images/hero-portrait-dark.webp'
                      : siteMetadata.heroCompositeUrl ||
                        '/images/hero-portrait-clean.webp'
                  }
                  alt="Portrait of S.M. Toha in black suit and tie against a warm circular backdrop"
                  width={540}
                  height={350}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFallback(true)}
                  className="w-full max-w-[540px] h-auto object-contain object-bottom select-none hero-portrait-mask"
                />
              ) : (
                <div className="relative w-full max-w-[380px] flex items-end justify-center pt-6">
                  <div className="absolute bottom-0 w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#DEC3A8] dark:bg-[#3A2B20] opacity-85" />
                  <img
                    src={siteMetadata.portraitUrl || '/images/toha-portrait.png'}
                    alt="Portrait of S.M. Toha"
                    width={360}
                    height={360}
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-64 sm:w-72 h-72 sm:h-80 object-cover object-top rounded-t-full"
                  />
                </div>
              )}
            </div>
          </motion.div>

          {/* Zone 3: Right Engineering Value Column */}
          <motion.div
            variants={heroZoneVariants}
            style={{
              transform: `translate3d(${pointerOffset.x * -0.18}px, ${pointerOffset.y * 0.18}px, 0)`,
            }}
            className="lg:col-span-3 z-10 py-4 lg:py-6 lg:pl-2 transition-transform duration-200 ease-out"
          >
            <div className="flex items-center gap-2 mb-2">
              <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#5A534A] dark:text-[#B5ABA0] uppercase">
                {t.hero.valueEyebrow}
              </p>
              {/* GiKPiK Animated Telemetry Pulse Wave (viz-pulse) */}
              <svg
                viewBox="0 0 110 24"
                className="w-20 h-4 overflow-visible shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M0 13H28L34 4L41 21L47 9L52 13H76L81 8L86 17L91 13H110"
                  fill="none"
                  stroke="rgba(189, 135, 93, 0.25)"
                  strokeWidth="1.4"
                />
                <motion.path
                  d="M0 13H28L34 4L41 21L47 9L52 13H76L81 8L86 17L91 13H110"
                  fill="none"
                  stroke="#B86B35"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={
                    prefersReducedMotion
                      ? { pathLength: 1, opacity: 1 }
                      : { pathLength: [0, 1, 0], opacity: [0.4, 1, 0.4] }
                  }
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </svg>
            </div>

            <h2 className="text-[28px] sm:text-[32px] xl:text-[35px] font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6] leading-[1.08] mb-3 text-balance">
              {t.hero.valueHeadlinePrefix}{' '}
              <span className="relative inline-block text-[#6E452F] dark:text-[#D89D70]">
                {t.hero.valueHeadlineAccent}
                {/* Self-Drawing Architectural Accent Curve */}
                <svg
                  className="pointer-events-none absolute -bottom-1 left-0 w-full h-2 overflow-visible"
                  viewBox="0 0 200 8"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M 2 6 Q 100 1 198 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.75 }}
                    transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 0.8, 0.2, 1] }}
                  />
                </svg>
              </span>
            </h2>

            <p className="text-[12.5px] sm:text-[13px] text-[#5C554E] dark:text-[#B8AFA4] leading-[1.55] mb-5">
              {t.hero.valueSupporting}
            </p>

            {/* 3-Column Truthful Stats Bar with GiKPiK Count-Up & Interactive Hover Lift */}
            <div className="grid grid-cols-3 border-t border-[#E5DDD0] dark:border-[#2E2721] pt-3.5">
              {heroStats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.18 }}
                  className={`${
                    idx > 0
                      ? 'pl-4 border-l border-[#DFD6C7] dark:border-[#2E2721]'
                      : 'pr-3'
                  }`}
                >
                  <div
                    className={`text-[21px] sm:text-[23px] font-extrabold leading-none tabular-nums mb-1 ${
                      stat.accent
                        ? 'text-[#6E452F] dark:text-[#D89D70]'
                        : 'text-[#171512] dark:text-[#F5EFE6]'
                    }`}
                  >
                    {statCounts[idx]}
                    {stat.suffix}
                  </div>
                  <div className="text-[11px] font-medium text-[#6B635B] dark:text-[#A89F94] whitespace-nowrap">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 3. GiKPiK Signature Dual Crossed Marquee Bands (.bands: warm espresso + parchment sand) */}
      <div
        aria-hidden="true"
        className="relative z-20 overflow-hidden pt-3 pb-4 select-none pointer-events-none"
      >
        {/* Top Angled Accent Band */}
        <div className="relative z-20 bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] py-1.5 -rotate-[0.9deg] scale-[1.03] shadow-md overflow-hidden">
          <div className="animate-gikpik-marquee flex items-center gap-7 text-[10.5px] font-extrabold uppercase tracking-[0.18em]">
            {[...servicesBand, ...servicesBand, ...servicesBand].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#BD875D] dark:bg-[#171512]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Counter-Scrolling Outlined Tech Band */}
        <div className="relative z-10 -mt-1.5 bg-[#EFE7DA]/95 dark:bg-[#181512]/95 border-y border-[#D8CBB8] dark:border-[#2E2721] text-[#6E452F] dark:text-[#D89D70] py-1.5 rotate-[0.7deg] scale-[1.03] overflow-hidden">
          <div className="animate-gikpik-marquee-reverse flex items-center gap-7 text-[10px] font-bold uppercase tracking-[0.2em]">
            {[...HERO_BAND_TECH, ...HERO_BAND_TECH, ...HERO_BAND_TECH].map((tech, idx) => (
              <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
                <span className="w-1 h-1 rounded-full bg-[#BD875D] dark:bg-[#D89D70]" />
                <span>{tech}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
