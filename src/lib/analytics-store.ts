export const ANALYTICS_STORAGE_KEY = 'sm-toha-portfolio-analytics-v1';
export const ADMIN_UNLOCK_SESSION_KEY = 'sm-toha-admin-unlocked-v1';
/**
 * Kept empty on purpose. The real passcode is the ADMIN_PASSCODE environment
 * variable on the server, and only the server checks it.
 */
export const DEFAULT_ADMIN_PASSCODE = '';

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

/** Analytics start empty and only ever count real visitor events. */
export function createInitialAnalyticsState(): PortfolioAnalyticsState {
  return {
    totalPageViews: 0,
    pageViewsByRoute: {},
    projectViews: {},
    architectureNodeClicks: {},
    repoClicks: {},
    recentEvents: [],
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

export function verifyAdminPasscode(
  entered: string,
  expected = DEFAULT_ADMIN_PASSCODE
): boolean {
  const cleanEntered = entered.trim();
  const cleanExpected = (expected || DEFAULT_ADMIN_PASSCODE).trim();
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
