/**
 * Theme 2: a black and violet single-page portfolio, shown when the visitor picks
 * "Theme 2" in the theme switch. All content comes from the same site data the classic
 * theme uses, so edits made in the admin studio show up here too.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  experienceItems,
  projects,
  researchItems,
  siteMetadata,
  skillItems,
} from '../lib/site-data';
import type { Project } from '../types/project';
import './theme2.css';

type Theme2SiteProps = {
  onSwitchToClassic: () => void;
  onOpenAdmin: () => void;
};

const SECTIONS = [
  { id: 't2-journey', label: 'Journey' },
  { id: 't2-projects', label: 'Projects' },
  { id: 't2-research', label: 'Research' },
  { id: 't2-skills', label: 'Skills' },
  { id: 't2-contact', label: 'Contact' },
] as const;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/* ---------------- Small hooks ---------------- */

/** 0 when the element's top reaches the bottom of the screen, 1 when its bottom leaves the top. */
function useScrollProgress<T extends HTMLElement>(ref: React.RefObject<T | null>): number {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = rect.height + vh;
      const passed = vh - rect.top;
      const next = Math.min(1, Math.max(0, passed / total));
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref]);
  return progress;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

/** Adds .is-in to every .t2-reveal element once it scrolls into view. */
function useRevealOnScroll(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('.t2-reveal'));
    if (typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });
}

/* ---------------- Ribbon (the thick violet line) ---------------- */

type RibbonProps = {
  d: string;
  viewBox: string;
  progress: number;
  width?: number;
  endDot?: boolean;
  className?: string;
  shadow?: string;
};

function Ribbon({ d, viewBox, progress, width = 28, endDot = false, className, shadow = '#2a2633' }: RibbonProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const [dot, setDot] = useState<{ x: number; y: number } | null>(null);
  const clamped = Math.min(1, Math.max(0, progress));

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !endDot) return;
    try {
      const len = path.getTotalLength();
      const point = path.getPointAtLength(len * clamped);
      setDot({ x: point.x, y: point.y });
    } catch {
      setDot(null);
    }
  }, [clamped, d, endDot]);

  const dash = { strokeDasharray: 1, strokeDashoffset: 1 - clamped } as const;

  return (
    <svg
      className={className ?? 't2-ribbon-layer'}
      viewBox={viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={shadow}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(6 10)"
        style={dash}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke="#4b22c8"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(0 6)"
        style={dash}
        vectorEffect="non-scaling-stroke"
      />
      <path
        ref={pathRef}
        d={d}
        pathLength={1}
        fill="none"
        stroke="#7c4dff"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={dash}
        vectorEffect="non-scaling-stroke"
      />
      {endDot && dot && clamped > 0.01 && (
        <ellipse cx={dot.x} cy={dot.y} rx={5} ry={5} fill="#ffffff" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

/* ---------------- Header ---------------- */

function Theme2Header({
  activeLabel,
  lightBackground,
  onSwitchToClassic,
}: {
  activeLabel: string;
  lightBackground: boolean;
  onSwitchToClassic: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollTo = useCallback((id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <header className={`t2-header${lightBackground ? ' is-light' : ''}`}>
        <button
          type="button"
          className="t2-pill"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={`Back to the start of ${activeLabel}`}
        >
          {activeLabel}
        </button>

        <nav className="t2-nav" aria-label="Page">
          <div className="t2-nav-links">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(section.id);
                }}
              >
                {section.label}
              </a>
            ))}
          </div>
          <a className="t2-cta" href={siteMetadata.cvUrl} target="_blank" rel="noopener noreferrer">
            Get CV
          </a>
          <button
            type="button"
            className="t2-theme-switch"
            onClick={onSwitchToClassic}
            title="Switch back to Theme 1"
          >
            <span className="t2-dot" aria-hidden="true" />
            Theme 1
          </button>
          <button
            type="button"
            className="t2-pill t2-menu-btn"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </nav>
      </header>

      {menuOpen && (
        <div className="t2-mobile-menu" role="menu">
          {SECTIONS.map((section) => (
            <button key={section.id} type="button" role="menuitem" onClick={() => scrollTo(section.id)}>
              {section.label}
            </button>
          ))}
          <a role="menuitem" href={siteMetadata.cvUrl} target="_blank" rel="noopener noreferrer">
            Get CV
          </a>
        </div>
      )}
    </>
  );
}

/* ---------------- Hero ---------------- */

function splitName(full: string): [string, string] {
  const clean = full.trim().replace(/\s+/g, ' ');
  const lastSpace = clean.lastIndexOf(' ');
  if (lastSpace <= 0) return [clean, ''];
  return [clean.slice(0, lastSpace), clean.slice(lastSpace + 1)];
}

function Theme2Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const scroll = useScrollProgress(ref);
  // The ribbon is already drawn when the page opens, and keeps drawing as you scroll.
  const draw = reduced ? 1 : Math.min(1, 0.72 + scroll * 1.2);
  const [first, last] = splitName(siteMetadata.shortName || siteMetadata.name);
  const role = 'Full-Stack, AI & IoT Developer';

  return (
    <section ref={ref} className="t2-hero" aria-labelledby="t2-hero-name">
      <Ribbon
        className="t2-hero-ribbon"
        viewBox="0 0 1200 1000"
        d="M 690 -40 L 690 300 C 690 360 640 380 560 384 C 470 388 410 420 410 490 L 410 560"
        progress={draw}
        width={34}
      />

      <h1 id="t2-hero-name" className="t2-hero-name">
        <span className="t2-word-left">{first}</span>
        <span className="t2-word-right">{last}</span>
      </h1>

      <div className="t2-hero-photo">
        <img
          src="/images/toha-cutout.webp"
          alt={`${siteMetadata.shortName} in a black suit and tie`}
          width={820}
          height={1000}
          fetchPriority="high"
        />
      </div>

      <div className="t2-hero-copy">
        <p className="t2-hero-role">{role}</p>
        <p className="t2-hero-sub">{siteMetadata.heroIntro}</p>
        <div className="t2-hero-actions">
          <a
            className="t2-btn t2-btn-violet"
            href="#t2-contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('t2-contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Get in contact
          </a>
          <a
            className="t2-btn t2-btn-outline"
            href="#t2-projects"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('t2-projects')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            See my work
          </a>
        </div>
        <p className="t2-hero-ventures">
          CFO at{' '}
          <a href={siteMetadata.gikpikUrl} target="_blank" rel="noopener noreferrer">
            GiKPiK
          </a>{' '}
          · CTO at{' '}
          <a href={siteMetadata.buildiotUrl} target="_blank" rel="noopener noreferrer">
            BuildIoTBD
          </a>
        </p>
      </div>
    </section>
  );
}

/* ---------------- Journey ---------------- */

function monogram(text: string): string {
  const words = text.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function Theme2Journey() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();

  // Group roles by organisation so a company shows once with its role cards.
  const groups = useMemo(() => {
    const map = new Map<string, typeof experienceItems>();
    experienceItems.forEach((item) => {
      const key = item.organization || item.role;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, []);

  const typeLabel = (type: string): string => {
    switch (type) {
      case 'leadership':
        return 'Leadership';
      case 'education':
        return 'Education';
      case 'research':
        return 'Research';
      default:
        return 'Freelance';
    }
  };

  const skillsFor = (type: string): string => {
    switch (type) {
      case 'leadership':
        return 'Leadership, Planning, Pricing, Product direction, Team work';
      case 'education':
        return 'Software engineering, Compiler design, Artificial intelligence, Embedded IoT';
      case 'research':
        return 'NILM, Smart agriculture IoT, Computer vision, ESP32 systems';
      default:
        return 'Full-stack web, Automation, Custom software';
    }
  };

  return (
    <section ref={ref} id="t2-journey" className="t2-section" aria-label="Journey">
      <Ribbon
        viewBox="0 0 1200 2400"
        d="M 1140 0 C 1140 120 1100 170 980 200 C 700 270 300 120 180 260 C 150 300 150 340 150 400 L 150 2380"
        progress={reduced ? 1 : Math.min(1, progress * 1.45)}
        width={30}
      />
      <div className="t2-inner">
        {groups.map(([org, items], index) => {
          const first = items[0];
          return (
            <article key={org} className="t2-journey-item t2-reveal" style={{ paddingTop: index === 0 ? 220 : undefined }}>
              <div className="t2-logo-tile" aria-hidden="true">
                <span>{monogram(org)}</span>
              </div>
              <div>
                <h3 className="t2-journey-title">{org}</h3>
                {first.organizationUrl && (
                  <a
                    className="t2-journey-handle"
                    href={first.organizationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {first.organizationUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </a>
                )}
                <div className="t2-role-stack">
                  {items.map((item) => (
                    <div key={item.id} className="t2-role-card">
                      <strong>{first.organization ? item.role : item.period}</strong>
                      <span>{first.organization ? item.period : typeLabel(item.type)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="t2-journey-side">
                {first.organization && <h3>{first.role}</h3>}
                <p style={first.organization ? undefined : { marginTop: 0 }}>{first.description}</p>
                <p className="t2-skill-list">{skillsFor(first.type)}</p>
                {first.organizationUrl && (
                  <a
                    className="t2-btn t2-btn-outline"
                    href={first.organizationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    More about this
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- Big counter with the growth line ---------------- */

function parseStartMonth(period?: string): { year: number; month: number } | null {
  if (!period) return null;
  const match = period.trim().toLowerCase().match(/^([a-z]{3})[a-z]*\s+(\d{4})/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1]);
  if (month < 0) return null;
  return { year: Number(match[2]), month };
}

function Theme2Counter() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();

  const timeline = useMemo(() => {
    const dated = projects
      .map((p) => ({ project: p, start: parseStartMonth(p.developmentPeriod) }))
      .filter((x): x is { project: Project; start: { year: number; month: number } } => x.start !== null)
      .sort((a, b) => a.start.year - b.start.year || a.start.month - b.start.month);
    if (dated.length === 0) return null;
    const first = dated[0].start;
    const last = dated[dated.length - 1].start;
    const firstIndex = first.year * 12 + first.month;
    const span = Math.max(1, last.year * 12 + last.month - firstIndex);
    const points = dated.map((d, i) => ({
      x: (d.start.year * 12 + d.start.month - firstIndex) / span,
      y: (i + 1) / dated.length,
    }));
    const label = (s: { year: number; month: number }) =>
      `${MONTHS[s.month][0].toUpperCase()}${MONTHS[s.month].slice(1)} ${s.year}`;
    const mid = dated[Math.floor(dated.length / 2)].start;
    return { total: dated.length, points, first: label(first), mid: label(mid), last: label(last) };
  }, []);

  if (!timeline) return null;

  // Map the line into a 1200 x 1000 box. It starts low on the left and climbs right.
  const left = 90;
  const right = 1150;
  const bottom = 820;
  const top = 160;
  const pts = timeline.points.map((p) => ({
    x: left + p.x * (right - left),
    y: bottom - p.y * (bottom - top),
  }));
  let d = `M ${left} -20 L ${left} ${bottom - 40} Q ${left} ${bottom} ${left + 60} ${bottom - 6}`;
  pts.forEach((p, i) => {
    const prev = i === 0 ? { x: left + 60, y: bottom - 6 } : pts[i - 1];
    const cx = (prev.x + p.x) / 2;
    d += ` C ${cx} ${prev.y} ${cx} ${p.y} ${p.x} ${p.y}`;
  });

  const draw = reduced ? 1 : Math.min(1, Math.max(0, (progress - 0.12) * 1.9));
  const shown = Math.round(timeline.total * draw);
  // White area under the line, revealed left to right as the line draws.
  const area = `${d.replace(/^M [^L]+L/, `M ${left} ${bottom} L`)} L ${right + 60} ${pts[pts.length - 1].y} L ${right + 60} 1000 L 0 1000 L 0 ${bottom} Z`;

  return (
    <section ref={ref} className="t2-counter" aria-labelledby="t2-counter-title">
      <svg className="t2-ribbon-layer" viewBox="0 0 1200 1000" preserveAspectRatio="none" aria-hidden="true" style={{ zIndex: 0 }}>
        <defs>
          <clipPath id="t2-counter-clip">
            <rect x="0" y="0" width={1200 * draw} height="1000" />
          </clipPath>
        </defs>
        <path d={area} fill="#ffffff" clipPath="url(#t2-counter-clip)" />
      </svg>
      <Ribbon viewBox="0 0 1200 1000" d={d} progress={draw} width={30} shadow="#9b9aa3" />
      <h2 id="t2-counter-title" className="t2-counter-head">
        0 to {timeline.total} projects in a year, across web, AI and IoT.
      </h2>
      <p className="t2-counter-number" aria-label={`${timeline.total} projects`}>
        {shown}
      </p>
      <div className="t2-counter-foot">
        <div className="t2-counter-axis" aria-hidden="true">
          <span>{timeline.first}</span>
          <span>{timeline.mid}</span>
          <span>{timeline.last}</span>
        </div>
        <p className="t2-counter-caption">
          Running total of projects, by the month each one started. {timeline.first} to {timeline.last}.
        </p>
      </div>
    </section>
  );
}

/* ---------------- Highlights ---------------- */

function Theme2Highlights() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();
  const stats = siteMetadata.heroStats.slice(0, 3);
  const cards = [
    ...stats.map((s) => ({ value: s.value, title: s.label, note: 'Across my work' })),
    { value: '3rd', title: 'Year of CSE at DIU', note: 'B.Sc. in Computer Science & Engineering' },
  ];

  return (
    <section ref={ref} className="t2-section is-white" aria-labelledby="t2-highlights-title">
      <Ribbon
        viewBox="0 0 1200 600"
        d="M 60 0 L 60 360 C 60 400 90 420 140 420 L 1060 420 C 1100 420 1110 440 1110 450"
        progress={reduced ? 1 : Math.min(1, progress * 1.7)}
        width={26}
        shadow="#e7e6ec"
      />
      <div className="t2-inner">
        <h2 id="t2-highlights-title" className="t2-big-title t2-reveal" style={{ paddingLeft: 'clamp(0px, 9vw, 126px)' }}>
          Highlights
        </h2>
        <div className="t2-highlights">
          {cards.map((card) => (
            <div key={card.title} className="t2-hl-card t2-reveal">
              <span className="t2-hl-value">{card.value}</span>
              <strong>{card.title}</strong>
              <span className="t2-hl-note">{card.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Projects ---------------- */

type Filter = 'All' | Project['category'];

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      className="t2-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="t2-modal" role="dialog" aria-modal="true" aria-labelledby="t2-modal-title">
        <button ref={closeRef} type="button" className="t2-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="t2-modal-media">
          <img src={project.image} alt="" />
        </div>
        <div className="t2-modal-body">
          <h3 id="t2-modal-title">{project.name}</h3>
          <p>{project.longDescription || project.description}</p>
          {project.highlights?.length > 0 && (
            <ul>
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          <div className="t2-modal-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="t2-modal-actions">
            {project.demoUrl && (
              <a className="t2-btn t2-btn-violet" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                Open live site
              </a>
            )}
            {project.repoUrl && (
              <a className="t2-btn t2-btn-light" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                View code
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Theme2Projects() {
  const [filter, setFilter] = useState<Filter>('All');
  const [open, setOpen] = useState<Project | null>(null);
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { All: projects.length, Web: 0, AI: 0, IoT: 0, Systems: 0 };
    projects.forEach((p) => {
      result[p.category] += 1;
    });
    return result;
  }, []);

  const filters = (['All', 'Web', 'AI', 'IoT', 'Systems'] as Filter[]).filter((f) => counts[f] > 0);
  const shown = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section ref={ref} id="t2-projects" className="t2-section is-white" aria-labelledby="t2-projects-title">
      <Ribbon
        viewBox="0 0 1200 1400"
        d="M 1060 -20 C 1060 200 1100 300 1180 360"
        progress={reduced ? 1 : Math.min(1, progress * 2)}
        width={26}
        endDot={false}
        shadow="#e7e6ec"
      />
      <div className="t2-inner">
        <div className="t2-projects-head">
          <h2 id="t2-projects-title" className="t2-big-title">
            Projects
          </h2>
          <div className="t2-tabs" role="group" aria-label="Show projects">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`t2-tab${filter === f ? ' is-active' : ''}`}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
                <sup>{counts[f]}</sup>
              </button>
            ))}
          </div>
        </div>

        <div className="t2-grid">
          {shown.map((project) => (
            <button
              key={project.id}
              type="button"
              className="t2-card"
              onClick={() => setOpen(project)}
              aria-label={`${project.name}. ${project.description}`}
            >
              <div className="t2-card-media">
                <img src={project.image} alt="" loading="lazy" />
                {project.isLive && <span className="t2-card-tag">Live</span>}
              </div>
              <div className="t2-card-body">
                <strong>{project.name}</strong>
                <span>{project.description}</span>
                <span className="t2-plus" aria-hidden="true">
                  +
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
      {open && <ProjectModal project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ---------------- Research ---------------- */

function Theme2Research() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();
  const icons: Record<string, string> = { nilm: 'kW', agri: '°C', vision: '◉', wireless: '((·))' };

  return (
    <section ref={ref} id="t2-research" className="t2-section" aria-labelledby="t2-research-title">
      <Ribbon
        viewBox="0 0 1200 1100"
        d="M 440 -20 L 440 700 C 440 820 520 860 640 850 C 820 836 900 860 900 960 L 900 1120"
        progress={reduced ? 1 : Math.min(1, progress * 1.5)}
        width={30}
        endDot={false}
      />
      <div className="t2-inner">
        <h2 id="t2-research-title" className="t2-big-title t2-reveal">
          Research
        </h2>
        <ul className="t2-research-list">
          {researchItems.map((item) => (
            <li key={item.id} className="t2-research-card t2-reveal">
              <div className="t2-research-art" aria-hidden="true">
                {icons[item.icon] ?? '◆'}
              </div>
              <strong>{item.shortTitle}</strong>
              <span>{item.description}</span>
              <span className="t2-research-status">{item.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Skills ---------------- */

function Theme2Skills() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();

  const groups = useMemo(() => {
    const order: Array<{ title: string; cats: string[] }> = [
      { title: 'Frontend', cats: ['Frontend'] },
      { title: 'Backend', cats: ['Backend', 'Databases'] },
      { title: 'AI and IoT', cats: ['AI & Data', 'Embedded & Tools'] },
    ];
    return order
      .map((g) => ({ title: g.title, items: skillItems.filter((s) => g.cats.includes(s.category)).map((s) => s.name) }))
      .filter((g) => g.items.length > 0);
  }, []);

  const tools = ['GitHub', 'Vercel', 'Supabase', 'Gemini', 'Groq', 'Three.js', 'Arduino IDE', 'VS Code'];

  return (
    <section ref={ref} id="t2-skills" className="t2-section is-white" aria-labelledby="t2-skills-title">
      <Ribbon
        viewBox="0 0 1200 1600"
        d="M 760 -20 L 760 260 C 760 320 720 350 660 350 L 140 350 C 90 350 70 380 70 430 L 70 470"
        progress={reduced ? 1 : Math.min(1, progress * 2.4)}
        width={28}
        shadow="#e7e6ec"
      />
      <div className="t2-inner">
        <h2 id="t2-skills-title" className="t2-big-title t2-reveal">
          Skills
        </h2>
        <div style={{ marginTop: 120 }}>
          {groups.map((group) => (
            <div key={group.title} className="t2-skill-group t2-reveal">
              <h3>{group.title}</h3>
              <p className="t2-skill-words">
                {group.items.map((name, i) => (
                  <span key={name}>
                    {name}
                    <span className="t2-comma">{i === group.items.length - 1 ? '.' : ','}</span>
                  </span>
                ))}
              </p>
            </div>
          ))}
          <div className="t2-skill-group t2-reveal">
            <h3>Tools</h3>
            <div className="t2-tools">
              {tools.map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Contact ---------------- */

type Topic = 'A job' | 'A project' | 'Something else';

function Theme2Contact() {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useScrollProgress(ref);
  const reduced = usePrefersReducedMotion();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<Topic | ''>('');
  const [message, setMessage] = useState('');
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trap) return;
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (message.trim().length < 10) next.message = 'Please write at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const details = [
      company.trim() && `Company or industry: ${company.trim()}`,
      phone.trim() && `Phone: ${phone.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: topic ? `Portfolio enquiry: ${topic}` : 'Portfolio enquiry',
          message: details ? `${message.trim()}\n\n${details}` : message.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setState('sent');
        setName('');
        setCompany('');
        setEmail('');
        setPhone('');
        setTopic('');
        setMessage('');
      } else {
        setState('failed');
      }
    } catch {
      setState('failed');
    }
  };

  return (
    <section ref={ref} id="t2-contact" className="t2-section" aria-labelledby="t2-contact-title">
      <Ribbon
        viewBox="0 0 1200 900"
        d="M 520 -20 L 520 120"
        progress={reduced ? 1 : Math.min(1, progress * 2.6)}
        width={28}
      />
      <div className="t2-inner t2-contact">
        <div className="t2-reveal">
          <h2 id="t2-contact-title" className="t2-big-title">
            Get in
            <br />
            contact
          </h2>
          <p className="t2-contact-lead">
            Hiring, or need something built?
            <br />
            Tell me a little and I’ll write back.
          </p>
          <a className="t2-contact-email" href={`mailto:${siteMetadata.email}`}>
            {siteMetadata.email}
          </a>
          <div className="t2-contact-links">
            <a href={siteMetadata.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={siteMetadata.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={siteMetadata.twitterUrl} target="_blank" rel="noopener noreferrer">
              X
            </a>
          </div>
        </div>

        <form className="t2-form t2-reveal" onSubmit={submit} noValidate>
          <div className="t2-form-row">
            <div className="t2-field">
              <label htmlFor="t2-name">Your name</label>
              <input id="t2-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              {errors.name && <p className="t2-error">{errors.name}</p>}
            </div>
            <div className="t2-field">
              <label htmlFor="t2-company">Company or industry</label>
              <input
                id="t2-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. an online shop"
                autoComplete="organization"
              />
            </div>
          </div>
          <div className="t2-form-row">
            <div className="t2-field">
              <label htmlFor="t2-email">Email</label>
              <input
                id="t2-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {errors.email && <p className="t2-error">{errors.email}</p>}
            </div>
            <div className="t2-field">
              <label htmlFor="t2-phone">
                Phone <small>· optional</small>
              </label>
              <input
                id="t2-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
          </div>
          <div className="t2-field" role="radiogroup" aria-labelledby="t2-topic-label">
            <span id="t2-topic-label" className="t2-label">
              What is it about?
            </span>
            <div className="t2-chips">
              {(['A job', 'A project', 'Something else'] as Topic[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={topic === t}
                  className={`t2-chip${topic === t ? ' is-on' : ''}`}
                  onClick={() => setTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="t2-field">
            <label htmlFor="t2-message">What do you need?</label>
            <textarea id="t2-message" rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
            {errors.message && <p className="t2-error">{errors.message}</p>}
          </div>
          <div className="t2-hp" aria-hidden="true">
            <label htmlFor="t2-website">Leave this empty</label>
            <input
              id="t2-website"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
          </div>
          <button type="submit" className="t2-btn t2-btn-violet" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          {state === 'sent' && (
            <p className="t2-form-note is-ok" role="status">
              Thanks, your message is in. I’ll write back soon.
            </p>
          )}
          {state === 'failed' && (
            <p className="t2-form-note is-bad" role="alert">
              That didn’t send. Please try again, or email me directly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

/* ---------------- Page ---------------- */

export function Theme2Site({ onSwitchToClassic, onOpenAdmin }: Theme2SiteProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeLabel, setActiveLabel] = useState(siteMetadata.shortName);
  const [lightBackground, setLightBackground] = useState(false);

  useRevealOnScroll(rootRef);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    const previous = meta?.getAttribute('content') ?? null;
    meta?.setAttribute('content', '#08080A');
    const previousBodyBg = document.body.style.backgroundColor;
    const previousHtmlBg = document.documentElement.style.backgroundColor;
    document.body.style.backgroundColor = '#08080A';
    document.documentElement.style.backgroundColor = '#08080A';
    return () => {
      if (meta && previous) meta.setAttribute('content', previous);
      document.body.style.backgroundColor = previousBodyBg;
      document.documentElement.style.backgroundColor = previousHtmlBg;
    };
  }, []);

  // Header pill shows the section you are in, and flips colour over white sections.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const probeY = 40;
      let label = siteMetadata.shortName;
      SECTIONS.forEach((s) => {
        const el = document.getElementById(s.id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= probeY + 40 && r.bottom > probeY) label = s.label;
      });
      setActiveLabel(label);
      const under = document.elementsFromPoint(window.innerWidth / 2, probeY);
      const section = under.find((n) => n.classList?.contains('t2-section') || n.classList?.contains('t2-counter'));
      setLightBackground(Boolean(section?.classList.contains('is-white')));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="t2">
      <a className="t2-skip" href="#t2-journey">
        Skip to the journey
      </a>
      <Theme2Header
        activeLabel={activeLabel}
        lightBackground={lightBackground}
        onSwitchToClassic={onSwitchToClassic}
      />
      <main>
        <Theme2Hero />
        <Theme2Journey />
        <Theme2Counter />
        <Theme2Highlights />
        <Theme2Projects />
        <Theme2Research />
        <Theme2Skills />
        <Theme2Contact />
      </main>
      <footer className="t2-footer">
        <span>
          © {new Date().getFullYear()} {siteMetadata.shortName}
        </span>
        <span>
          <button type="button" onClick={onSwitchToClassic}>
            Switch to Theme 1
          </button>
          {' · '}
          <button type="button" onClick={onOpenAdmin}>
            Admin
          </button>
        </span>
      </footer>
    </div>
  );
}

export default Theme2Site;
