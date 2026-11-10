export const ANALYTICS_STORAGE_KEY = 'sm-toha-portfolio-analytics-v1';
export const ADMIN_UNLOCK_SESSION_KEY = 'sm-toha-admin-unlocked-v1';

export type TelemetryEventType =
  | 'page_view'
  | 'case_study_open'
  | 'arch_node_inspect'
  | 'repo_click'
  | 'dossier_download';

export interface TelemetryEvent {
  id: string;
  type: TelemetryEventType;
  targetId: string;
  label: string;
  detail?: string;
  timestamp: string;
}

export interface PortfolioAnalyticsState {
  totalPageViews: number;
  pageViewsByRoute: Record<string, number>;
  projectViews: Record<string, number>;
  architectureNodeClicks: Record<string, number>;
  repoClicks: Record<string, number>;
  recentEvents: TelemetryEvent[];
  updatedAt: string;
}

export function createInitialAnalyticsState(): PortfolioAnalyticsState {
  return {
    totalPageViews: 48,
    pageViewsByRoute: {
      home: 26,
      projects: 11,
      research: 5,
      experience: 4,
      about: 2,
    },
    projectViews: {
      shopixxobd: 14,
      tradingspark: 12,
      'iot-energy-monitor': 11,
      'tender-package-builder': 8,
      'banglish-compiler': 7,
      synapse: 6,
    },
    architectureNodeClicks: {
      shopixxobd: 9,
      tradingspark: 8,
      'iot-energy-monitor': 10,
      'tender-package-builder': 5,
      'banglish-compiler': 6,
      synapse: 5,
    },
    repoClicks: {
      shopixxobd: 5,
      tradingspark: 6,
      'iot-energy-monitor': 4,
      'tender-package-builder': 3,
      'banglish-compiler': 4,
      synapse: 3,
    },
    recentEvents: [
      {
        id: 'evt_seed_1',
        type: 'case_study_open',
        targetId: 'iot-energy-monitor',
        label: 'IoT Based Energy Monitoring System',
        detail: 'Opened Case Study Deep-Dive Drawer',
        timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      },
      {
        id: 'evt_seed_2',
        type: 'arch_node_inspect',
        targetId: 'tradingspark',
        label: 'TradingSpark — Vectorized Indicator Engine',
        detail: 'Inspected 02 · COMPUTATION node',
        timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      },
      {
        id: 'evt_seed_3',
        type: 'case_study_open',
        targetId: 'shopixxobd',
        label: 'ShopixxoBD',
        detail: 'Opened Case Study Deep-Dive Drawer',
        timestamp: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function recordTelemetryEventToState(
  state: PortfolioAnalyticsState,
  input: {
    type: TelemetryEventType;
    targetId: string;
    label: string;
    detail?: string;
    timestamp?: string;
  }
): PortfolioAnalyticsState {
  const next: PortfolioAnalyticsState = {
    totalPageViews: state.totalPageViews,
    pageViewsByRoute: { ...state.pageViewsByRoute },
    projectViews: { ...state.projectViews },
    architectureNodeClicks: { ...state.architectureNodeClicks },
    repoClicks: { ...state.repoClicks },
    recentEvents: [...state.recentEvents],
    updatedAt: input.timestamp || new Date().toISOString(),
  };

  if (input.type === 'page_view') {
    next.totalPageViews += 1;
    next.pageViewsByRoute[input.targetId] = (next.pageViewsByRoute[input.targetId] || 0) + 1;
  } else if (input.type === 'case_study_open') {
    next.projectViews[input.targetId] = (next.projectViews[input.targetId] || 0) + 1;
  } else if (input.type === 'arch_node_inspect') {
    next.architectureNodeClicks[input.targetId] =
      (next.architectureNodeClicks[input.targetId] || 0) + 1;
  } else if (input.type === 'repo_click') {
    next.repoClicks[input.targetId] = (next.repoClicks[input.targetId] || 0) + 1;
  }

  const event: TelemetryEvent = {
    id: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type: input.type,
    targetId: input.targetId,
    label: input.label,
    detail: input.detail,
    timestamp: next.updatedAt,
  };

  next.recentEvents = [event, ...next.recentEvents].slice(0, 35);
  return next;
}

export function getTopViewedProjects(
  state: PortfolioAnalyticsState,
  projectCatalog: Array<{ id: string; name: string; category: string }>
): Array<{
  id: string;
  name: string;
  category: string;
  caseStudyOpens: number;
  nodeInspections: number;
  repoClicks: number;
  totalEngagement: number;
}> {
  return projectCatalog
    .map((proj) => {
      const caseStudyOpens = state.projectViews[proj.id] || 0;
      const nodeInspections = state.architectureNodeClicks[proj.id] || 0;
      const repoClicks = state.repoClicks[proj.id] || 0;
      return {
        id: proj.id,
        name: proj.name,
        category: proj.category,
        caseStudyOpens,
        nodeInspections,
        repoClicks,
        totalEngagement: caseStudyOpens + nodeInspections + repoClicks,
      };
    })
    .sort((a, b) => b.totalEngagement - a.totalEngagement);
}

export function verifyAdminPasscode(entered: string, expected = '2026'): boolean {
  const cleanEntered = entered.trim();
  const cleanExpected = (expected || '2026').trim();
  return cleanEntered.length > 0 && cleanEntered === cleanExpected;
}

export function loadLocalAnalytics(): PortfolioAnalyticsState {
  if (typeof window === 'undefined') return createInitialAnalyticsState();
  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortfolioAnalyticsState>;
      if (parsed && typeof parsed.totalPageViews === 'number') {
        const fallback = createInitialAnalyticsState();
        return {
          totalPageViews: parsed.totalPageViews,
          pageViewsByRoute: parsed.pageViewsByRoute || fallback.pageViewsByRoute,
          projectViews: parsed.projectViews || fallback.projectViews,
          architectureNodeClicks:
            parsed.architectureNodeClicks || fallback.architectureNodeClicks,
          repoClicks: parsed.repoClicks || fallback.repoClicks,
          recentEvents: Array.isArray(parsed.recentEvents)
            ? parsed.recentEvents
            : fallback.recentEvents,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return createInitialAnalyticsState();
}

export function trackPortfolioEvent(input: {
  type: TelemetryEventType;
  targetId: string;
  label: string;
  detail?: string;
}): PortfolioAnalyticsState {
  const current = loadLocalAnalytics();
  const updated = recordTelemetryEventToState(current, input);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors
    }
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }).catch(() => {
      // Ignore network errors
    });
  }
  return updated;
}
