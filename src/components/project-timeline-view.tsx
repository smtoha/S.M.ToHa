import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectStat } from './live-stars';
import {
  ArrowDownUp,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  GitBranch,
  GitCommit,
  Github,
  Layers,
  Sparkles,
  Star,
} from 'lucide-react';
import { Project } from '../types/project';
import {
  buildChronologicalTimeline,
  computeTimelineSvgGeometry,
  TimelineMilestone,
  TimelineSortDirection,
} from '../lib/project-timeline';
import { useLanguage } from '../context/language-context';

interface ProjectTimelineViewProps {
  projects: Project[];
  selectedTag: string | null;
  onTagToggle: (tag: string) => void;
  onSelectProject: (project: Project) => void;
}

export const ProjectTimelineView: React.FC<ProjectTimelineViewProps> = ({
  projects,
  selectedTag,
  onTagToggle,
  onSelectProject,
}) => {
  const { language, t } = useLanguage();
  const [sortDirection, setSortDirection] = useState<TimelineSortDirection>('asc');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const horizontalScrollRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScroll = useRef<boolean>(false);

  const milestones = useMemo(
    () => buildChronologicalTimeline(projects, sortDirection),
    [projects, sortDirection]
  );

  // Vertical SVG geometry for the alternating desktop spine
  const verticalGeometry = useMemo(
    () =>
      computeTimelineSvgGeometry(milestones.length, {
        width: 1000,
        rowHeight: 350,
        topPadding: 110,
        bottomPadding: 110,
        amplitude: 54,
      }),
    [milestones.length]
  );

  // Clamp activeIndex if filtered project count changes
  useEffect(() => {
    if (milestones.length === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= milestones.length) {
      setActiveIndex(milestones.length - 1);
    }
  }, [milestones.length, activeIndex]);

  // Update active milestone automatically as user scrolls down the timeline
  useEffect(() => {
    if (milestones.length <= 1) return;

    const handleScroll = () => {
      if (isProgrammaticScroll.current) return;
      const viewportCenter = window.innerHeight * 0.45;
      let closestIdx = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      milestones.forEach((m, idx) => {
        const el = cardRefs.current[m.project.id];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const distance = Math.abs(cardCenter - viewportCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIdx = idx;
        }
      });

      setActiveIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [milestones]);

  const selectAndScrollToMilestone = (index: number, shouldScrollPage = true) => {
    const clamped = Math.max(0, Math.min(milestones.length - 1, index));
    setActiveIndex(clamped);

    const target = milestones[clamped];
    if (!target) return;

    // Center the node in the horizontal scrollable SVG path strip
    if (horizontalScrollRef.current) {
      const container = horizontalScrollRef.current;
      const nodeX = 110 + clamped * 210;
      const targetScrollLeft = Math.max(0, nodeX - container.clientWidth / 2);
      container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
    }

    if (shouldScrollPage) {
      const cardEl = cardRefs.current[target.project.id];
      if (cardEl) {
        isProgrammaticScroll.current = true;
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          isProgrammaticScroll.current = false;
        }, 650);
      }
    }
  };

  const handleToggleSortDirection = () => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setActiveIndex(0);
  };

  if (milestones.length === 0) {
    return (
      <div className="paper-card rounded-2xl p-10 text-center text-sm text-[#5C554E] dark:text-[#B5ABA0]">
        {t.pages.projects.noProjectsFound}
      </div>
    );
  }

  const activeMilestone: TimelineMilestone =
    milestones[activeIndex] || milestones[0];
  const totalCommits = milestones.reduce((sum, m) => sum + m.commitCount, 0);
  const traversalPercent =
    milestones.length <= 1
      ? 100
      : Math.round(((activeIndex + 1) / milestones.length) * 100);

  // Horizontal scrollable SVG path coordinates
  const horizNodeSpacing = 210;
  const horizPadX = 110;
  const horizWidth = Math.max(
    760,
    horizPadX * 2 + Math.max(0, milestones.length - 1) * horizNodeSpacing
  );
  const horizHeight = 210;
  const horizCenterY = 106;

  const horizNodes = milestones.map((m, idx) => {
    const x = horizPadX + idx * horizNodeSpacing;
    const yOffset = idx % 2 === 0 ? -26 : 26;
    const y = milestones.length === 1 ? horizCenterY : horizCenterY + yOffset;
    return { x, y, milestone: m, index: idx };
  });

  const buildHorizPathUpTo = (limitIndex: number) => {
    if (horizNodes.length === 0) return '';
    const clamped = Math.max(0, Math.min(horizNodes.length - 1, limitIndex));
    const first = horizNodes[0];
    let d = `M 28 ${horizCenterY} C 64 ${horizCenterY}, ${first.x - 36} ${first.y}, ${first.x} ${first.y}`;
    for (let i = 0; i < clamped; i++) {
      const curr = horizNodes[i];
      const next = horizNodes[i + 1];
      const midX = Math.round((curr.x + next.x) / 2);
      d += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }
    if (clamped === horizNodes.length - 1) {
      const last = horizNodes[horizNodes.length - 1];
      d += ` C ${last.x + 36} ${last.y}, ${horizWidth - 64} ${horizCenterY}, ${horizWidth - 28} ${horizCenterY}`;
    }
    return d;
  };

  const fullHorizPathD = buildHorizPathUpTo(horizNodes.length - 1);
  const activeHorizPathD = buildHorizPathUpTo(activeIndex);

  return (
    <section
      aria-label={
        language === 'bn'
          ? 'প্রজেক্ট ডেভেলপমেন্টের কালানুক্রমিক টাইমলাইন'
          : 'Chronological Project Development Timeline'
      }
      className="space-y-6"
    >
      {/* Interactive SVG Trajectory Map & Scrubber Panel */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25] relative overflow-hidden">
        {/* Top Bar: Title, Telemetry Metrics & Chronological Direction Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5DDD0] dark:border-[#2C2621]">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70] mb-1">
              <GitBranch className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? 'প্রজেক্ট টাইমলাইন'
                  : 'PROJECT TIMELINE · BY REPOSITORY START DATE'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              {language === 'bn'
                ? 'ইন্টারঅ্যাক্টিভ ডেভেলপমেন্ট টাইমলাইন ও এসভিজি পাথ'
                : 'Interactive Development History & SVG Trajectory'}
            </h2>
            <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] mt-0.5">
              {language === 'bn'
                ? 'যেকোনো এসভিজি নোডে ক্লিক করুন অথবা নিচে স্ক্রল করে প্রতিটি প্রজেক্টের আর্কিটেকচারাল বিবর্তন দেখুন।'
                : 'Click any interactive node along the SVG spline or scroll through the milestones to trace how each system evolved.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Telemetry Counters */}
            <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-mono">
              <span className="inline-flex items-center gap-1 text-[#171512] dark:text-[#F5EFE6] font-bold">
                <GitCommit className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                <span>{totalCommits.toLocaleString()} commits</span>
              </span>
              <span className="text-[#CFC4B4] dark:text-[#3A312A]">|</span>
              <span className="text-[#6E452F] dark:text-[#D89D70] font-extrabold tabular-nums">
                {language === 'bn' ? 'অগ্রগতি' : 'Path'}: {traversalPercent}%
              </span>
            </div>

            {/* Sort Order Switcher */}
            <button
              type="button"
              onClick={handleToggleSortDirection}
              data-testid="timeline-sort-toggle"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] hover:bg-[#EAE0D1] dark:hover:bg-[#302923] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] transition-colors cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
              <span>
                {sortDirection === 'asc'
                  ? language === 'bn'
                    ? 'পুরনো থেকে নতুন'
                    : 'Oldest first'
                  : language === 'bn'
                  ? 'নতুন থেকে পুরনো'
                  : 'Newest first'}
              </span>
            </button>

            {/* Prev / Next Stepper */}
            <div className="inline-flex items-center rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] p-0.5">
              <button
                type="button"
                onClick={() => selectAndScrollToMilestone(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Previous milestone"
                data-testid="timeline-prev-btn"
                className="p-1.5 rounded-lg text-[#171512] dark:text-[#F5EFE6] disabled:opacity-35 hover:bg-[#E5DDD0] dark:hover:bg-[#342C25] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-[11px] font-mono font-extrabold text-[#171512] dark:text-[#F5EFE6] tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(milestones.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => selectAndScrollToMilestone(activeIndex + 1)}
                disabled={activeIndex >= milestones.length - 1}
                aria-label="Next milestone"
                data-testid="timeline-next-btn"
                className="p-1.5 rounded-lg text-[#171512] dark:text-[#F5EFE6] disabled:opacity-35 hover:bg-[#E5DDD0] dark:hover:bg-[#342C25] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Interactive Horizontal SVG Path Schematic */}
        <div
          ref={horizontalScrollRef}
          data-testid="timeline-svg-scroll-container"
          className="mt-4 overflow-x-auto pb-2 scrollbar-thin"
        >
          <div style={{ minWidth: `${horizWidth}px` }} className="relative">
            <svg
              viewBox={`0 0 ${horizWidth} ${horizHeight}`}
              className="w-full h-[210px] select-none overflow-visible"
              role="img"
              aria-label="Interactive SVG development path connecting project milestones chronologically"
              data-testid="timeline-interactive-svg"
            >
              <defs>
                <linearGradient
                  id="timelineHorizActiveGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#B86B35" />
                  <stop offset="50%" stopColor="#3E8A60" />
                  <stop offset="100%" stopColor="#5072A7" />
                </linearGradient>
                <filter
                  id="timelineNodeGlow"
                  x="-30%"
                  y="-30%"
                  width="160%"
                  height="160%"
                >
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="4"
                    floodColor="#B86B35"
                    floodOpacity="0.35"
                  />
                </filter>
              </defs>

              {/* Subtle Horizontal Engineering Grid Lines */}
              <line
                x1="20"
                y1={horizCenterY}
                x2={horizWidth - 20}
                y2={horizCenterY}
                stroke="currentColor"
                className="text-[#E5DDD0] dark:text-[#2C2621]"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <line
                x1="20"
                y1={horizCenterY - 56}
                x2={horizWidth - 20}
                y2={horizCenterY - 56}
                stroke="currentColor"
                className="text-[#EFE7DA] dark:text-[#241F1B]"
                strokeWidth="1"
              />
              <line
                x1="20"
                y1={horizCenterY + 56}
                x2={horizWidth - 20}
                y2={horizCenterY + 56}
                stroke="currentColor"
                className="text-[#EFE7DA] dark:text-[#241F1B]"
                strokeWidth="1"
              />

              {/* Background Unvisited Dashed SVG Spline */}
              <path
                d={fullHorizPathD}
                fill="none"
                stroke="currentColor"
                className="text-[#D6C9B8] dark:text-[#3A312A]"
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />

              {/* Illuminated Traversed SVG Spline up to Active Node */}
              <path
                d={activeHorizPathD}
                fill="none"
                stroke="url(#timelineHorizActiveGrad)"
                strokeWidth="4.5"
                strokeLinecap="round"
                data-testid="timeline-active-svg-path"
              />

              {/* Start & End Terminal Port Markers */}
              <circle
                cx={28}
                cy={horizCenterY}
                r={5}
                className="fill-[#B86B35] dark:fill-[#D89D70]"
              />
              <circle
                cx={horizWidth - 28}
                cy={horizCenterY}
                r={5}
                className="fill-[#5072A7]"
              />

              {/* Interactive Milestone Nodes along the SVG Curve */}
              {horizNodes.map(({ x, y, milestone, index }) => {
                const isSelected = index === activeIndex;
                const isVisited = index <= activeIndex;
                const isTopNode = index % 2 === 0;
                const labelY = isTopNode ? y - 34 : y + 40;
                const subLabelY = isTopNode ? y - 19 : y + 55;
                const yearBadgeY = isTopNode ? y + 28 : y - 28;

                return (
                  <g
                    key={milestone.project.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${milestone.stepNumber} ${milestone.project.name} (${milestone.periodEn})`}
                    data-testid={`timeline-svg-node-${milestone.project.id}`}
                    onClick={() => selectAndScrollToMilestone(index, true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectAndScrollToMilestone(index, true);
                      }
                    }}
                    className="cursor-pointer group focus:outline-none"
                  >
                    {/* Vertical datum tick to centerline */}
                    <line
                      x1={x}
                      y1={horizCenterY}
                      x2={x}
                      y2={y}
                      stroke={isVisited ? milestone.accent : '#C8BBA8'}
                      strokeWidth="1.5"
                      strokeDasharray="2 3"
                    />

                    {/* Outer pulse ring on active milestone */}
                    {isSelected && (
                      <circle
                        cx={x}
                        cy={y}
                        r={20}
                        fill="none"
                        stroke={milestone.accent}
                        strokeWidth="2"
                        strokeOpacity="0.45"
                      />
                    )}

                    {/* Main Interactive Station Circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 13 : 10}
                      fill={isVisited ? milestone.accent : '#FBF7F0'}
                      stroke={milestone.accent}
                      strokeWidth={isSelected ? 3.5 : 2.5}
                      filter={isSelected ? 'url(#timelineNodeGlow)' : undefined}
                    />

                    {/* Step Index inside Circle */}
                    <text
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      className={`text-[9.5px] font-mono font-extrabold ${
                        isVisited
                          ? 'fill-[#FBF7F0]'
                          : 'fill-[#171512] dark:fill-[#171512]'
                      }`}
                    >
                      {milestone.stepNumber}
                    </text>

                    {/* Project Name Callout */}
                    <text
                      x={x}
                      y={labelY}
                      textAnchor="middle"
                      className={`text-[11.5px] font-extrabold transition-colors ${
                        isSelected
                          ? 'fill-[#B86B35] dark:fill-[#D89D70]'
                          : 'fill-[#171512] dark:fill-[#F5EFE6]'
                      }`}
                    >
                      {milestone.project.name}
                    </text>

                    {/* Period & Version Callout */}
                    <text
                      x={x}
                      y={subLabelY}
                      textAnchor="middle"
                      className="text-[10px] font-mono font-bold fill-[#6E452F] dark:fill-[#B8AFA4]"
                    >
                      {language === 'bn' ? milestone.periodBn : milestone.periodEn} ·{' '}
                      {milestone.versionTag}
                    </text>

                    {/* Opposite-side Category & Commit Chip */}
                    <text
                      x={x}
                      y={yearBadgeY}
                      textAnchor="middle"
                      className="text-[9.5px] font-mono font-bold uppercase tracking-wider fill-[#5C554E] dark:fill-[#9E9488]"
                    >
                      {milestone.project.category}
                      {milestone.commitCount > 0 ? ` · ${milestone.commitCount}c` : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Active Milestone Telemetry Bar */}
        <div className="mt-3 pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-2.5 py-1 rounded-md text-[11px] font-mono font-extrabold text-[#FBF7F0]"
              style={{ backgroundColor: activeMilestone.accent }}
            >
              #{activeMilestone.stepNumber} ·{' '}
              {language === 'bn'
                ? activeMilestone.periodBn
                : activeMilestone.periodEn}
            </span>
            <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              {activeMilestone.project.name}
            </span>
            <span className="text-xs text-[#6E452F] dark:text-[#D89D70] font-semibold">
              —{' '}
              {language === 'bn'
                ? activeMilestone.phaseBn
                : activeMilestone.phaseEn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectProject(activeMilestone.project)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? 'সক্রিয় প্রজেক্টের কেস স্টাডি খুলুন'
                  : `Inspect ${activeMilestone.project.name} Case Study`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Vertical Scrollable SVG Spine + Alternating Chronological Milestone Cards */}
      <div className="relative">
        {/* Desktop Center Interactive SVG Spine Overlay */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none z-0"
        >
          <svg
            viewBox={`0 0 ${verticalGeometry.width} ${verticalGeometry.height}`}
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
          >
            <defs>
              <linearGradient
                id="timelineVerticalSplineGrad"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#B86B35" />
                <stop offset="50%" stopColor="#3E8A60" />
                <stop offset="100%" stopColor="#5072A7" />
              </linearGradient>
            </defs>

            {/* Center vertical datum guide line */}
            <line
              x1={verticalGeometry.centerX}
              y1={24}
              x2={verticalGeometry.centerX}
              y2={verticalGeometry.height - 24}
              stroke="currentColor"
              className="text-[#E5DDD0] dark:text-[#2C2621]"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            {/* Unvisited full vertical sinusoidal Bezier path */}
            <path
              d={verticalGeometry.fullPathD}
              fill="none"
              stroke="currentColor"
              className="text-[#D5C7B4] dark:text-[#3A312A]"
              strokeWidth="3.5"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />

            {/* Active illuminated vertical Bezier path */}
            <path
              d={
                verticalGeometry.partialPathsByIndex[activeIndex] ||
                verticalGeometry.fullPathD
              }
              fill="none"
              stroke="url(#timelineVerticalSplineGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Branch connectors & spline nodes */}
            {verticalGeometry.nodes.map((node) => {
              const m = milestones[node.index];
              if (!m) return null;
              const isVisited = node.index <= activeIndex;
              const isCurrent = node.index === activeIndex;
              return (
                <g key={m.project.id}>
                  <path
                    d={node.branchPathD}
                    fill="none"
                    stroke={isVisited ? m.accent : '#CFC2B0'}
                    strokeWidth={isCurrent ? '3' : '2'}
                    strokeDasharray={isVisited ? undefined : '4 4'}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isCurrent ? 11 : 8}
                    fill={isVisited ? m.accent : '#FBF7F0'}
                    stroke={m.accent}
                    strokeWidth="3"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile Left SVG Spine */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute left-4 top-6 bottom-6 w-1 bg-gradient-to-b from-[#B86B35] via-[#3E8A60] to-[#5072A7] rounded-full opacity-40"
        />

        {/* Milestone Cards List */}
        <div className="space-y-8 relative z-10">
          {milestones.map((milestone, idx) => {
            const { project } = milestone;
            const localized = t.projectsSection.items[project.id];
            const shortDescription =
              localized?.description || project.description;
            const isLeftCard = idx % 2 === 0;
            const isCurrent = idx === activeIndex;
            const deliverables =
              language === 'bn'
                ? milestone.deliverablesBn
                : milestone.deliverablesEn;

            return (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[project.id] = el;
                }}
                data-testid={`timeline-milestone-card-${project.id}`}
                onClick={() => setActiveIndex(idx)}
                className={`relative pl-10 lg:pl-0 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-8`}
              >
                {/* Mobile Node Badge */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectAndScrollToMilestone(idx, false);
                  }}
                  aria-label={`Select milestone ${milestone.stepNumber}`}
                  className="lg:hidden absolute left-1 top-8 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono font-extrabold text-[#FBF7F0] shadow-xs cursor-pointer"
                  style={{ backgroundColor: milestone.accent }}
                >
                  {milestone.stepNumber}
                </button>

                {/* Left Column (Card when even index, Chronological Stamp when odd index) */}
                <div
                  className={`lg:col-span-5 ${
                    isLeftCard
                      ? 'lg:order-1'
                      : 'lg:order-1 hidden lg:flex lg:flex-col lg:items-end lg:text-right lg:pr-6'
                  }`}
                >
                  {!isLeftCard && (
                    <div className="inline-flex flex-col items-end space-y-1.5">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-mono font-extrabold text-[#FBF7F0] shadow-2xs"
                        style={{ backgroundColor: milestone.accent }}
                      >
                        {language === 'bn'
                          ? milestone.periodBn
                          : milestone.periodEn}
                      </span>
                      <span className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {language === 'bn'
                          ? milestone.phaseBn
                          : milestone.phaseEn}
                      </span>
                      <span className="text-xs font-mono text-[#6E452F] dark:text-[#D89D70]">
                        {milestone.versionTag}
                        {milestone.commitCount > 0 && ` · ${milestone.commitCount} commits`}
                        {milestone.durationWeeks > 0 && ` · ${milestone.durationWeeks} weeks`}
                      </span>
                    </div>
                  )}

                  {isLeftCard && (
                    <TimelineMilestoneCardBody
                      milestone={milestone}
                      shortDescription={shortDescription}
                      deliverables={deliverables}
                      isCurrent={isCurrent}
                      language={language}
                      selectedTag={selectedTag}
                      onTagToggle={onTagToggle}
                      onSelectProject={onSelectProject}
                      starsSuffix={t.projectsSection.starsSuffix}
                      viewSourceLabel={t.projectsSection.modalViewSource}
                    />
                  )}
                </div>

                {/* Center Spine Interactive Node Button (Desktop) */}
                <div className="hidden lg:flex lg:col-span-2 lg:order-2 flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectAndScrollToMilestone(idx, true);
                    }}
                    className={`w-12 h-12 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer shadow-sm ${
                      isCurrent
                        ? 'scale-110 bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] border-[#B86B35] dark:border-[#F5EFE6]'
                        : 'bg-[#FBF7F0] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] border-[#DFD5C7] dark:border-[#342C25] hover:border-[#B86B35]'
                    }`}
                    title={`${milestone.stepNumber} · ${project.name}`}
                  >
                    <span className="text-[10px] font-mono font-extrabold leading-none">
                      {milestone.stepNumber}
                    </span>
                    <span className="text-[9px] font-mono opacity-80 mt-0.5">
                      {milestone.year}
                    </span>
                  </button>
                </div>

                {/* Right Column (Chronological Stamp when even index, Card when odd index) */}
                <div
                  className={`lg:col-span-5 ${
                    isLeftCard
                      ? 'lg:order-3 hidden lg:flex lg:flex-col lg:items-start lg:text-left lg:pl-6'
                      : 'lg:order-3'
                  }`}
                >
                  {isLeftCard && (
                    <div className="inline-flex flex-col items-start space-y-1.5">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-mono font-extrabold text-[#FBF7F0] shadow-2xs"
                        style={{ backgroundColor: milestone.accent }}
                      >
                        {language === 'bn'
                          ? milestone.periodBn
                          : milestone.periodEn}
                      </span>
                      <span className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {language === 'bn'
                          ? milestone.phaseBn
                          : milestone.phaseEn}
                      </span>
                      <span className="text-xs font-mono text-[#6E452F] dark:text-[#D89D70]">
                        {milestone.versionTag}
                        {milestone.commitCount > 0 && ` · ${milestone.commitCount} commits`}
                        {milestone.durationWeeks > 0 && ` · ${milestone.durationWeeks} weeks`}
                      </span>
                    </div>
                  )}

                  {!isLeftCard && (
                    <TimelineMilestoneCardBody
                      milestone={milestone}
                      shortDescription={shortDescription}
                      deliverables={deliverables}
                      isCurrent={isCurrent}
                      language={language}
                      selectedTag={selectedTag}
                      onTagToggle={onTagToggle}
                      onSelectProject={onSelectProject}
                      starsSuffix={t.projectsSection.starsSuffix}
                      viewSourceLabel={t.projectsSection.modalViewSource}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

interface TimelineMilestoneCardBodyProps {
  milestone: TimelineMilestone;
  shortDescription: string;
  deliverables: string[];
  isCurrent: boolean;
  language: 'en' | 'bn';
  selectedTag: string | null;
  onTagToggle: (tag: string) => void;
  onSelectProject: (project: Project) => void;
  starsSuffix: string;
  viewSourceLabel: string;
}

const TimelineMilestoneCardBody: React.FC<TimelineMilestoneCardBodyProps> = ({
  milestone,
  shortDescription,
  deliverables,
  isCurrent,
  language,
  selectedTag,
  onTagToggle,
  onSelectProject,
  starsSuffix,
  viewSourceLabel,
}) => {
  const { project } = milestone;

  return (
    <article
      className={`paper-card paper-card-hover rounded-2xl p-5 sm:p-6 transition-all border ${
        isCurrent
          ? 'border-[#B86B35] dark:border-[#D89D70] ring-2 ring-[#B86B35]/20 dark:ring-[#D89D70]/20'
          : 'border-[#E5DDD0] dark:border-[#2C2621]'
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded text-[10.5px] font-mono font-extrabold text-[#FBF7F0]"
            style={{ backgroundColor: milestone.accent }}
          >
            {milestone.stepNumber} · {milestone.versionTag}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {language === 'bn' ? milestone.periodBn : milestone.periodEn}
            </span>
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] text-[10.5px] font-mono font-bold text-[#171512] dark:text-[#F5EFE6]">
            {project.language}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] text-[11px] font-bold text-[#171512] dark:text-[#F5EFE6] inline-flex items-center gap-1 tabular-nums">
            <ProjectStat project={project} iconClassName="w-3 h-3 text-[#B86B35] dark:text-[#D89D70] fill-[#B86B35] dark:fill-[#D89D70]" suffix={starsSuffix} />
          </span>
        </div>
      </div>

      {/* Phase Label */}
      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70] mb-1">
        {language === 'bn' ? milestone.phaseBn : milestone.phaseEn}
      </div>

      {/* Project Title & Summary */}
      <h3 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
        {project.name}
      </h3>
      <p className="text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] mt-0.5">
        {shortDescription}
      </p>

      {/* Evolution Narrative */}
      <p className="text-xs sm:text-[13px] text-[#3E3933] dark:text-[#C8BEB3] leading-relaxed mt-3">
        {language === 'bn'
          ? milestone.evolutionSummaryBn
          : milestone.evolutionSummaryEn}
      </p>

      {/* Key Architectural Breakthrough Callout */}
      <div className="mt-3.5 p-3 rounded-xl bg-[#F4EEE5]/90 dark:bg-[#221D19] border border-[#E2D9C8] dark:border-[#342C25]">
        <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-extrabold uppercase tracking-wider text-[#3E8A60] dark:text-[#58A87A] mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {language === 'bn'
              ? 'প্রধান আর্কিটেকচারাল ব্রেকথ্রু'
              : 'Key Architectural Breakthrough'}
          </span>
        </div>
        <p className="text-xs font-medium text-[#171512] dark:text-[#EFE7DA]">
          {language === 'bn'
            ? milestone.keyBreakthroughBn
            : milestone.keyBreakthroughEn}
        </p>
      </div>

      {/* Key Deliverables */}
      <div className="mt-3.5">
        <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#5C554E] dark:text-[#A89F94] mb-1.5 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
          <span>
            {language === 'bn'
              ? 'মাইলফলক ডেলিভারেবলস'
              : 'Milestone Deliverables'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {deliverables.map((item) => (
            <div
              key={item}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] text-[11px] font-semibold text-[#2B2620] dark:text-[#E5DCD0]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#3E8A60] dark:text-[#58A87A]" />
              <span className="truncate">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tags & Action Buttons Footer */}
      <div className="mt-4 pt-3.5 border-t border-[#E5DDD0] dark:border-[#2C2621] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {project.tags.map((tag) => {
            const isTagActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagToggle(tag);
                }}
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold transition-colors cursor-pointer ${
                  isTagActive
                    ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-bold'
                    : 'bg-[#F4EEE5] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#3F3933] dark:text-[#D8CFC3] hover:border-[#6E452F]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(project);
            }}
            data-testid={`timeline-open-case-study-${project.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#2A241E] hover:bg-[#E4D9C8] dark:hover:bg-[#362E27] border border-[#DFD5C7] dark:border-[#3A312A] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
            <span>
              {language === 'bn' ? 'কেস স্টাডি' : 'Explore Case Study'}
            </span>
          </button>

          {project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <Github className="w-3.5 h-3.5" />
            <span>{viewSourceLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          )}
        </div>
      </div>
    </article>
  );
};
