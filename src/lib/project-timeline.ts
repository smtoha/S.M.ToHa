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

export const TIMELINE_SEED_METADATA: Record<string, TimelineSeedMeta> = {
  synapse: {
    timestamp: '2023-09-15T00:00:00.000Z',
    year: '2023',
    periodEn: 'Q3 2023 · Sep 2023',
    periodBn: 'কিউ৩ ২০২৩ · সেপ্টেম্বর ২০২৩',
    versionTag: 'v1.2.0',
    phaseEn: 'Phase I · Cognitive Workspace & State Architecture',
    phaseBn: 'ধাপ ১ · কগনিটিভ ওয়ার্কস্পেস ও স্টেট আর্কিটেকচার',
    evolutionSummaryEn:
      'Initiated full-stack product engineering by building an offline-resilient academic workspace combining spaced-repetition algorithms with graph-linked research notes.',
    evolutionSummaryBn:
      'স্পেসড-রিপিটিশন অ্যালগরিদম এবং গ্রাফ-লিঙ্কড রিসার্চ নোটের সমন্বয়ে অফলাইন-সহনশীল একাডেমিক ওয়ার্কস্পেস তৈরির মাধ্যমে ফুল-স্ট্যাক প্রোডাক্ট ইঞ্জিনিয়ারিং যাত্রা শুরু।',
    keyBreakthroughEn:
      'Custom SM-2 interval decay scheduler with sub-15ms local IndexedDB state hydration.',
    keyBreakthroughBn:
      'সাব-১৫ মিলিসেকেন্ড লোকাল স্টেট হাইড্রেশনসহ কাস্টম SM-2 ইন্টারভাল ডিকে শিডিউলার।',
    commitCount: 148,
    durationWeeks: 10,
    accent: '#5072A7',
    deliverablesEn: [
      'Spaced-Repetition Scheduler',
      'Course Graph Workspace',
      'Keyboard-First Command Palette',
    ],
    deliverablesBn: [
      'স্পেসড-রিপিটিশন শিডিউলার',
      'কোর্স গ্রাফ ওয়ার্কস্পেস',
      'কীবোর্ড-ফার্স্ট কমান্ড প্যালেট',
    ],
  },
  'banglish-compiler': {
    timestamp: '2024-02-18T00:00:00.000Z',
    year: '2024',
    periodEn: 'Q1 2024 · Feb 2024',
    periodBn: 'কিউ১ ২০২৪ · ফেব্রুয়ারি ২০২৪',
    versionTag: 'v1.4.2',
    phaseEn: 'Phase II · Compiler Theory & AST Execution',
    phaseBn: 'ধাপ ২ · কম্পাইলার থিওরি ও AST এক্সিকিউশন',
    evolutionSummaryEn:
      'Deepened core computer science fundamentals by designing a zero-dependency lexical analyzer, recursive-descent AST parser, and live runtime interpreter for phonetic Banglish syntax.',
    evolutionSummaryBn:
      'ফোনেটিক বাংলিশ সিনট্যাক্সের জন্য জিরো-ডিপেন্ডেন্সি লেক্সিক্যাল অ্যানালাইজার, রিকার্সিভ-ডিসেন্ট AST পার্সার এবং লাইভ রানটাইম ইন্টারপ্রেটার ডিজাইন।',
    keyBreakthroughEn:
      'Deterministic finite automaton (DFA) tokenizer with bilingual line/column syntax diagnostics.',
    keyBreakthroughBn:
      'দ্বিভাষিক লাইন/কলাম সিনট্যাক্স ডায়াগনস্টিকসহ ডিটারমিনিস্টিক ফাইনাইট অটোমাটন (DFA) টোকেনাইজার।',
    commitCount: 194,
    durationWeeks: 12,
    accent: '#B86B35',
    deliverablesEn: [
      'DFA Lexical Tokenizer',
      'Recursive-Descent AST Tree',
      'Scoped Memory Interpreter',
    ],
    deliverablesBn: [
      'DFA লেক্সিক্যাল টোকেনাইজার',
      'রিকার্সিভ-ডিসেন্ট AST ট্রি',
      'স্কোপড মেমোরি ইন্টারপ্রেটার',
    ],
  },
  'iot-energy-monitor': {
    timestamp: '2024-08-22T00:00:00.000Z',
    year: '2024',
    periodEn: 'Q3 2024 · Aug 2024',
    periodBn: 'কিউ৩ ২০২৪ · আগস্ট ২০২৪',
    versionTag: 'v2.1.0-fw',
    phaseEn: 'Phase III · Embedded Edge Firmware & NILM Telemetry',
    phaseBn: 'ধাপ ৩ · এমবেডেড এজ ফার্মওয়্যার ও NILM টেলিমেট্রি',
    evolutionSummaryEn:
      'Bridged hardware and cloud software by engineering an ESP32 current/voltage acquisition node streaming 1.2kHz RMS telemetry over MQTT & WebSockets for Non-Intrusive Load Monitoring research.',
    evolutionSummaryBn:
      'নন-ইনট্রুসিভ লোড মনিটরিং গবেষণার জন্য MQTT এবং WebSocket-এর মাধ্যমে ১.২ কিলোহার্টজ RMS টেলিমেট্রি স্ট্রিমিংসহ ESP32 হার্ডওয়্যার ও ক্লাউড সফটওয়্যারের সমন্বয়।',
    keyBreakthroughEn:
      'Ring-buffered dual-core FreeRTOS ADC sampling pipeline with zero packet drop during Wi-Fi reconnects.',
    keyBreakthroughBn:
      'ওয়াই-ফাই রিকানেক্টের সময় জিরো প্যাকেট ড্রপসহ রিং-বাফারড ডুয়াল-কোর FreeRTOS ADC স্যাম্পলিং পাইপলাইন।',
    commitCount: 276,
    durationWeeks: 16,
    accent: '#3E8A60',
    deliverablesEn: [
      'ESP32 FreeRTOS Firmware',
      'MQTT / WebSocket Stream Broker',
      'Appliance Signature Dataset',
    ],
    deliverablesBn: [
      'ESP32 FreeRTOS ফার্মওয়্যার',
      'MQTT / WebSocket স্ট্রিম ব্রোকার',
      'অ্যাপ্লায়েন্স সিগনেচার ডেটাসেট',
    ],
  },
  'tender-package-builder': {
    timestamp: '2025-01-20T00:00:00.000Z',
    year: '2025',
    periodEn: 'Q1 2025 · Jan 2025',
    periodBn: 'কিউ১ ২০২৫ · জানুয়ারি ২০২৫',
    versionTag: 'v2.4.0',
    phaseEn: 'Phase IV · Applied LLM Document Automation',
    phaseBn: 'ধাপ ৪ · অ্যাপ্লাইড LLM ডকুমেন্ট অটোমেশন',
    evolutionSummaryEn:
      'Expanded into production enterprise AI by building an automated procurement compliance engine that parses tender RFPs, cross-checks mandatory schedules, and compiles bilingual PDF dossiers.',
    evolutionSummaryBn:
      'টেন্ডার RFP পার্সিং, কমপ্লায়েন্স যাচাই এবং দ্বিভাষিক PDF ডসিয়ার তৈরির জন্য অটোমেটেড প্রকিউরমেন্ট কমপ্লায়েন্স ইঞ্জিন নির্মাণ।',
    keyBreakthroughEn:
      'Structured JSON-schema LLM extraction pipeline paired with Unicode Bangla + English vector PDF typesetting.',
    keyBreakthroughBn:
      'ইউনিকোড বাংলা ও ইংরেজি ভেক্টর PDF টাইপসেটিংসহ স্ট্রাকচার্ড JSON-স্কিমা LLM এক্সট্রাকশন পাইপলাইন।',
    commitCount: 232,
    durationWeeks: 11,
    accent: '#5072A7',
    deliverablesEn: [
      'RFP Clause Extractor',
      'Compliance Gap Matrix',
      'Bilingual Vector PDF Compiler',
    ],
    deliverablesBn: [
      'RFP ক্লজ এক্সট্রাক্টর',
      'কমপ্লায়েন্স গ্যাপ ম্যাট্রিক্স',
      'দ্বিভাষিক ভেক্টর PDF কম্পাইলার',
    ],
  },
  tradingspark: {
    timestamp: '2025-07-14T00:00:00.000Z',
    year: '2025',
    periodEn: 'Q3 2025 · Jul 2025',
    periodBn: 'কিউ৩ ২০২৫ · জুলাই ২০২৫',
    versionTag: 'v3.1.0',
    phaseEn: 'Phase V · Quantitative AI & Vectorized Backtesting',
    phaseBn: 'ধাপ ৫ · কোয়ান্টিটেটিভ এআই ও ভেক্টরাইজড ব্যাকটেস্টিং',
    evolutionSummaryEn:
      'Engineered a high-throughput Python FastAPI quantitative analytics platform translating natural-language trading hypotheses into vectorized multi-asset OHLCV backtests with Sharpe and drawdown telemetry.',
    evolutionSummaryBn:
      'ন্যাচারাল-ল্যাঙ্গুয়েজ ট্রেডিং হাইপোথিসিসকে ভেক্টরাইজড মাল্টি-অ্যাসেট OHLCV ব্যাকটেস্টে রূপান্তরকারী পাইথন FastAPI কোয়ান্টিটেটিভ প্ল্যাটফর্ম তৈরি।',
    keyBreakthroughEn:
      'NumPy/Pandas vectorized execution engine evaluating 50,000+ historical candles in under 120ms.',
    keyBreakthroughBn:
      '১২০ মিলিসেকেন্ডের নিচে ৫০,০০০+ হিস্টোরিক্যাল ক্যান্ডেল মূল্যায়নকারী ভেক্টরাইজড এক্সিকিউশন ইঞ্জিন।',
    commitCount: 318,
    durationWeeks: 14,
    accent: '#3E8A60',
    deliverablesEn: [
      'LLM Strategy AST Synthesizer',
      'Vectorized OHLCV Backtester',
      'Drawdown & Sharpe Telemetry',
    ],
    deliverablesBn: [
      'LLM স্ট্র্যাটেজি AST সিনথেসাইজার',
      'ভেক্টরাইজড OHLCV ব্যাকটেস্টার',
      'ড্রডাউন ও শার্প টেলিমেট্রি',
    ],
  },
  shopixxobd: {
    timestamp: '2026-02-10T00:00:00.000Z',
    year: '2026',
    periodEn: 'Q1 2026 · Feb 2026',
    periodBn: 'কিউ১ ২০২৬ · ফেব্রুয়ারি ২০২৬',
    versionTag: 'v4.2.0',
    phaseEn: 'Phase VI · Distributed Multi-Vendor Commerce Scale',
    phaseBn: 'ধাপ ৬ · ডিস্ট্রিবিউটেড মাল্টি-ভেন্ডর কমার্স স্কেল',
    evolutionSummaryEn:
      'Culminated full-stack systems architecture into a production multi-vendor e-commerce platform for Bangladesh featuring RBAC vendor portals, Redis-cached catalogs, and 64-district logistics routing.',
    evolutionSummaryBn:
      'বাংলাদেশের ৬৪ জেলায় লজিস্টিকস রাউটিং, RBAC ভেন্ডর পোর্টাল এবং রেডিস-ক্যাশড ক্যাটালগসহ প্রোডাকশন মাল্টি-ভেন্ডর ই-কমার্স আর্কিটেকচার।',
    keyBreakthroughEn:
      'Idempotent split-order settlement ledger with sub-180ms edge-cached product discovery.',
    keyBreakthroughBn:
      'সাব-১৮০ মিলিসেকেন্ড এজ-ক্যাশড প্রোডাক্ট ডিসকভারিসহ আইডেমপোটেন্ট স্প্লিট-অর্ডার সেটেলমেন্ট লেজার।',
    commitCount: 440,
    durationWeeks: 18,
    accent: '#B86B35',
    deliverablesEn: [
      'Multi-Vendor Split Checkout',
      '64-District Courier Engine',
      'Real-Time Inventory Ledger',
    ],
    deliverablesBn: [
      'মাল্টি-ভেন্ডর স্প্লিট চেকআউট',
      '৬৪-জেলা কুরিয়ার ইঞ্জিন',
      'রিয়েল-টাইম ইনভেন্টরি লেজার',
    ],
  },
};

function createFallbackMeta(project: Project, index: number): TimelineSeedMeta {
  const yearNum = 2023 + Math.min(index, 3);
  const accents = ['#B86B35', '#3E8A60', '#5072A7'];
  return {
    timestamp: `${yearNum}-06-15T00:00:00.000Z`,
    year: String(yearNum),
    periodEn: `Q2 ${yearNum}`,
    periodBn: `কিউ২ ${yearNum}`,
    versionTag: `v1.${index}.0`,
    phaseEn: `Engineering Milestone · ${project.category}`,
    phaseBn: `ইঞ্জিনিয়ারিং মাইলফলক · ${project.category}`,
    evolutionSummaryEn: project.longDescription || project.description,
    evolutionSummaryBn: project.longDescription || project.description,
    keyBreakthroughEn: project.highlights[0] || project.description,
    keyBreakthroughBn: project.highlights[0] || project.description,
    commitCount: 120 + index * 35,
    durationWeeks: 8 + index * 2,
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
