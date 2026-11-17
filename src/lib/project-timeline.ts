import { Project } from '../types/project';

export type TimelineSortDirection = 'asc' | 'desc';

export interface TimelineSeedMeta {
  timestamp: string;
  year: string;
  periodEn: string;
  periodBn: string;
  versionTag: string;
  phaseEn: string;
  phaseBn: string;
  evolutionSummaryEn: string;
  evolutionSummaryBn: string;
  keyBreakthroughEn: string;
  keyBreakthroughBn: string;
  commitCount: number;
  durationWeeks: number;
  accent: string;
  deliverablesEn: string[];
  deliverablesBn: string[];
}

export interface TimelineMilestone {
  project: Project;
  stepNumber: string;
  orderIndex: number;
  progressRatio: number;
  timestamp: string;
  year: string;
  periodEn: string;
  periodBn: string;
  versionTag: string;
  phaseEn: string;
  phaseBn: string;
  evolutionSummaryEn: string;
  evolutionSummaryBn: string;
  keyBreakthroughEn: string;
  keyBreakthroughBn: string;
  commitCount: number;
  durationWeeks: number;
  accent: string;
  deliverablesEn: string[];
  deliverablesBn: string[];
}

export interface TimelineSvgNodePoint {
  index: number;
  x: number;
  y: number;
  anchorSide: 'left' | 'right';
  branchEndX: number;
  branchPathD: string;
  progressRatio: number;
}

export interface TimelineSvgGeometry {
  width: number;
  height: number;
  centerX: number;
  nodes: TimelineSvgNodePoint[];
  fullPathD: string;
  partialPathsByIndex: string[];
  guideTicks: { y: number; labelPositionX: number }[];
}

/**
 * Real project dates and commit counts taken from each repository on GitHub
 * (first commit / creation date, commits on the default branch, weeks of activity).
 * Projects that are not listed here show no commit count or duration.
 */
export const PROJECT_REPO_FACTS: Record<
  string,
  { startedAt: string; commitCount?: number; durationWeeks?: number }
> = {
  'e-commerce-creator': { startedAt: '2026-01-17T00:00:00.000Z', commitCount: 5 },
  shopixxobd: { startedAt: '2026-01-18T00:00:00.000Z', commitCount: 5 },
  'study-buddy-hub': { startedAt: '2026-02-03T00:00:00.000Z', commitCount: 3 },
  bongoscript: { startedAt: '2026-04-08T00:00:00.000Z', commitCount: 11, durationWeeks: 1 },
  novashop: { startedAt: '2026-05-04T00:00:00.000Z', commitCount: 13 },
  synapse: { startedAt: '2026-05-13T00:00:00.000Z', commitCount: 23, durationWeeks: 6 },
  'homemeal-manager': { startedAt: '2026-06-15T00:00:00.000Z', commitCount: 17, durationWeeks: 16 },
  'orderflow-ai': { startedAt: '2026-08-20T00:00:00.000Z', commitCount: 9, durationWeeks: 11 },
  'buildiot-bd': { startedAt: '2026-10-17T00:00:00.000Z', durationWeeks: 3 },
  'portfolio-platform': { startedAt: '2026-10-23T00:00:00.000Z', durationWeeks: 3 },
  'mira-robo': { startedAt: '2026-11-11T00:00:00.000Z' },
};

/** Optional hand-written milestone copy per project id. Empty by default. */
export const TIMELINE_SEED_METADATA: Record<string, TimelineSeedMeta> = {};

const QUARTER_BN = ['কিউ১', 'কিউ২', 'কিউ৩', 'কিউ৪'];

function statusTag(project: Project): string {
  if (project.status === 'Team Project') return 'Team project';
  if (project.status === 'Case Study') return 'Case study';
  return 'Open source';
}

function createFallbackMeta(project: Project, index: number): TimelineSeedMeta {
  const facts = PROJECT_REPO_FACTS[project.id];
  // Undated projects sort first, in list order, and are labelled as earlier work
  const started = facts ? new Date(facts.startedAt) : null;
  const accents = ['#B86B35', '#3E8A60', '#5072A7'];
  const quarter = started ? Math.floor(started.getUTCMonth() / 3) : 0;
  return {
    timestamp: started ? started.toISOString() : new Date(Date.UTC(2025, 0, 1 + index)).toISOString(),
    year: started ? String(started.getUTCFullYear()) : 'Earlier',
    periodEn: started ? `Q${quarter + 1} ${started.getUTCFullYear()}` : 'Earlier work',
    periodBn: started ? `${QUARTER_BN[quarter]} ${started.getUTCFullYear()}` : 'আগের কাজ',
    versionTag: statusTag(project),
    phaseEn: `${project.category} · ${statusTag(project)}`,
    phaseBn: `${project.category} · ${statusTag(project)}`,
    evolutionSummaryEn: project.longDescription || project.description,
    evolutionSummaryBn: project.longDescription || project.description,
    keyBreakthroughEn: project.highlights[0] || project.description,
    keyBreakthroughBn: project.highlights[0] || project.description,
    commitCount: facts?.commitCount ?? 0,
    durationWeeks: facts?.durationWeeks ?? 0,
    accent: accents[index % accents.length],
    deliverablesEn: project.tags.slice(0, 3),
    deliverablesBn: project.tags.slice(0, 3),
  };
}

/**
 * Builds a chronologically ordered list of project development milestones.
 * Supports ascending ('asc': 2023 -> 2026) and descending ('desc': 2026 -> 2023) order.
 */
export function buildChronologicalTimeline(
  projectList: Project[],
  direction: TimelineSortDirection = 'asc'
): TimelineMilestone[] {
  const enriched = projectList.map((project, idx) => {
    const meta = TIMELINE_SEED_METADATA[project.id] || createFallbackMeta(project, idx);
    return {
      project,
      meta,
      timeMs: Date.parse(meta.timestamp) || (2023 + idx) * 100000,
    };
  });

  enriched.sort((a, b) =>
    direction === 'asc' ? a.timeMs - b.timeMs : b.timeMs - a.timeMs
  );

  const total = enriched.length;
  return enriched.map((item, idx) => {
    const progressRatio = total <= 1 ? 1 : Number((idx / (total - 1)).toFixed(4));
    return {
      project: item.project,
      stepNumber: String(idx + 1).padStart(2, '0'),
      orderIndex: idx,
      progressRatio,
      ...item.meta,
    };
  });
}

/**
 * Computes deterministic SVG spline coordinates and cubic Bezier paths for the
 * scrollable chronological project timeline.
 */
export function computeTimelineSvgGeometry(
  milestoneCount: number,
  options?: {
    width?: number;
    rowHeight?: number;
    topPadding?: number;
    bottomPadding?: number;
    amplitude?: number;
  }
): TimelineSvgGeometry {
  const count = Math.max(0, milestoneCount);
  const width = options?.width ?? 1000;
  const rowHeight = options?.rowHeight ?? 320;
  const topPadding = options?.topPadding ?? 110;
  const bottomPadding = options?.bottomPadding ?? 110;
  const centerX = Math.round(width / 2);
  const amplitude = options?.amplitude ?? 56;

  if (count === 0) {
    return {
      width,
      height: topPadding + bottomPadding,
      centerX,
      nodes: [],
      fullPathD: '',
      partialPathsByIndex: [],
      guideTicks: [],
    };
  }

  const height = topPadding + Math.max(0, count - 1) * rowHeight + bottomPadding;

  const nodes: TimelineSvgNodePoint[] = Array.from({ length: count }, (_, index) => {
    const anchorSide: 'left' | 'right' = index % 2 === 0 ? 'left' : 'right';
    const directionSign = anchorSide === 'left' ? -1 : 1;
    const x = count === 1 ? centerX : centerX + directionSign * amplitude;
    const y = topPadding + index * rowHeight;
    const branchEndX = anchorSide === 'left' ? x - 64 : x + 64;
    const branchControlX = anchorSide === 'left' ? x - 32 : x + 32;
    const branchPathD = `M ${x} ${y} C ${branchControlX} ${y}, ${branchControlX} ${y}, ${branchEndX} ${y}`;
    const progressRatio = count <= 1 ? 1 : Number((index / (count - 1)).toFixed(4));

    return {
      index,
      x,
      y,
      anchorSide,
      branchEndX,
      branchPathD,
      progressRatio,
    };
  });

  // Build cubic Bezier segments from lead-in anchor through all milestone nodes to tail anchor
  const leadInY = Math.max(24, topPadding - 68);
  const leadOutY = height - Math.max(24, bottomPadding - 68);

  const buildSegmentsUpTo = (targetIndex: number): string => {
    const clampedIndex = Math.max(0, Math.min(count - 1, targetIndex));
    const first = nodes[0];
    let d = `M ${centerX} ${leadInY} C ${centerX} ${leadInY + 28}, ${first.x} ${first.y - 36}, ${first.x} ${first.y}`;

    for (let i = 0; i < clampedIndex; i++) {
      const curr = nodes[i];
      const next = nodes[i + 1];
      const midY = Math.round((curr.y + next.y) / 2);
      d += ` C ${curr.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
    }

    if (clampedIndex === count - 1) {
      const last = nodes[count - 1];
      d += ` C ${last.x} ${last.y + 36}, ${centerX} ${leadOutY - 28}, ${centerX} ${leadOutY}`;
    }

    return d;
  };

  const partialPathsByIndex = nodes.map((_, idx) => buildSegmentsUpTo(idx));
  const fullPathD = partialPathsByIndex[count - 1] || '';

  // Subtle schematic ticks along the timeline spine
  const tickCount = Math.max(4, count * 3);
  const guideTicks = Array.from({ length: tickCount }, (_, i) => {
    const ratio = tickCount <= 1 ? 0 : i / (tickCount - 1);
    const y = Math.round(leadInY + ratio * (leadOutY - leadInY));
    return {
      y,
      labelPositionX: centerX,
    };
  });

  return {
    width,
    height,
    centerX,
    nodes,
    fullPathD,
    partialPathsByIndex,
    guideTicks,
  };
}
