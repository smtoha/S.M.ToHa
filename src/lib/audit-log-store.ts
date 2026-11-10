import type { SiteCmsSnapshot } from './cms-store';

export const CMS_AUDIT_STORAGE_KEY = 'sm-toha-cms-audit-log-v1';
export const CMS_AUDIT_ACTOR_STORAGE_KEY = 'sm-toha-cms-audit-actor-v1';
export const CMS_AUDIT_EVENT_NAME = 'sm-toha-cms-audit-updated';

export type AuditActionType =
  | 'UPDATE'
  | 'CREATE'
  | 'DELETE'
  | 'RESET'
  | 'IMPORT'
  | 'SECURITY';

export type AuditSectionType =
  | 'Hero & Identity'
  | 'Projects'
  | 'Experience'
  | 'Services'
  | 'Skills'
  | 'About & Philosophy'
  | 'Research'
  | 'Nav & Contact'
  | 'Security & System';

export interface AuditActorIdentity {
  name: string;
  email: string;
  role: string;
  session: string;
}

export interface CmsAuditLogEntry {
  id: string;
  actor: AuditActorIdentity;
  action: AuditActionType;
  section: AuditSectionType;
  targetLabel: string;
  fieldPath: string;
  summary: string;
  previousValue?: string;
  nextValue?: string;
  timestamp: string;
}

export interface CmsAuditLogState {
  entries: CmsAuditLogEntry[];
  updatedAt: string;
}

export const DEFAULT_AUDIT_ACTOR: AuditActorIdentity = {
  name: 'S.M. Toha',
  email: 'ifthekhartohasm11@gmail.com',
  role: 'Primary Administrator',
  session: 'Admin Studio Session',
};

function truncateVal(val: unknown, maxLen = 72): string {
  if (val === undefined || val === null) return '—';
  const str = typeof val === 'string' ? val.trim() : JSON.stringify(val);
  if (!str) return '(empty)';
  return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
}

export function createInitialAuditLogState(): CmsAuditLogState {
  const now = Date.now();
  return {
    entries: [
      {
        id: 'audit_seed_1',
        actor: {
          name: 'S.M. Toha',
          email: 'ifthekhartohasm11@gmail.com',
          role: 'Primary Administrator',
          session: 'Admin Studio Session',
        },
        action: 'UPDATE',
        section: 'Projects',
        targetLabel: 'IoT Based Energy Monitoring System',
        fieldPath: 'projects.iot-energy-monitor.metricValue',
        summary: 'Verified real-time MQTT telemetry benchmark metric (50 Hz)',
        previousValue: '40 Hz',
        nextValue: '50 Hz',
        timestamp: new Date(now - 1000 * 60 * 14).toISOString(),
      },
      {
        id: 'audit_seed_2',
        actor: {
          name: 'S.M. Toha',
          email: 'ifthekhartohasm11@gmail.com',
          role: 'Primary Administrator',
          session: 'Admin Studio Session',
        },
        action: 'UPDATE',
        section: 'Hero & Identity',
        targetLabel: 'Venture Affiliations (GikPik & BuildIoTBD)',
        fieldPath: 'siteMetadata.eyebrow',
        summary: 'Synced dual-venture affiliation metadata & hero eyebrow',
        previousValue: 'CSE STUDENT · DEVELOPER',
        nextValue: 'CSE STUDENT  ·  DEVELOPER  ·  RESEARCHER',
        timestamp: new Date(now - 1000 * 60 * 48).toISOString(),
      },
      {
        id: 'audit_seed_3',
        actor: {
          name: 'S.M. Toha',
          email: 'ifthekhartohasm11@gmail.com',
          role: 'Primary Administrator',
          session: 'Admin Studio Session',
        },
        action: 'SECURITY',
        section: 'Security & System',
        targetLabel: 'Admin Studio Passcode Gate',
        fieldPath: 'adminPasscode',
        summary: 'Verified Admin Control Panel passcode protection & session policy',
        previousValue: '••••',
        nextValue: 'Active (PIN #2026)',
        timestamp: new Date(now - 1000 * 60 * 115).toISOString(),
      },
      {
        id: 'audit_seed_4',
        actor: {
          name: 'S.M. Toha',
          email: 'ifthekhartohasm11@gmail.com',
          role: 'Primary Administrator',
          session: 'Admin Studio Session',
        },
        action: 'CREATE',
        section: 'Research',
        targetLabel: 'NILM for Appliance Monitoring',
        fieldPath: 'researchItems.nilm',
        summary: 'Published Sequence-to-Point NILM disaggregation research note',
        previousValue: '—',
        nextValue: 'In progress · Deep Learning & Smart Grid',
        timestamp: new Date(now - 1000 * 60 * 210).toISOString(),
      },
    ],
    updatedAt: new Date(now).toISOString(),
  };
}

export interface DetectedCmsMutation {
  action: AuditActionType;
  section: AuditSectionType;
  targetLabel: string;
  fieldPath: string;
  summary: string;
  previousValue?: string;
  nextValue?: string;
}

/**
 * Pure diffing engine that compares two SiteCmsSnapshots and extracts structured
 * Who/What/When mutation descriptors for security observability.
 */
export function detectCmsAuditMutations(
  prev: SiteCmsSnapshot,
  next: SiteCmsSnapshot
): DetectedCmsMutation[] {
  const mutations: DetectedCmsMutation[] = [];

  // 1. Check Admin Passcode
  if ((prev.adminPasscode || '2026') !== (next.adminPasscode || '2026')) {
    mutations.push({
      action: 'SECURITY',
      section: 'Security & System',
      targetLabel: 'Admin Access Passcode',
      fieldPath: 'adminPasscode',
      summary: 'Updated Admin Control Panel unlock passcode',
      previousValue: `PIN (${prev.adminPasscode || '2026'})`,
      nextValue: `PIN (${next.adminPasscode || '2026'})`,
    });
  }

  // 2. Check SiteMetadata fields
  const metaKeys = Object.keys(next.siteMetadata) as Array<keyof typeof next.siteMetadata>;
  for (const key of metaKeys) {
    const pVal = prev.siteMetadata?.[key];
    const nVal = next.siteMetadata?.[key];
    if (JSON.stringify(pVal) !== JSON.stringify(nVal)) {
      const isAbout = key === 'aboutCopy';
      mutations.push({
        action: 'UPDATE',
        section: isAbout ? 'About & Philosophy' : 'Hero & Identity',
        targetLabel: `siteMetadata.${String(key)}`,
        fieldPath: `siteMetadata.${String(key)}`,
        summary: `Updated ${isAbout ? 'About biography copy' : `Hero/Identity field "${String(key)}"`}`,
        previousValue: truncateVal(pVal),
        nextValue: truncateVal(nVal),
      });
    }
  }

  // 3. Check Projects array
  const prevProjectsById = new Map(prev.projects.map((p) => [p.id, p]));
  const nextProjectsById = new Map(next.projects.map((p) => [p.id, p]));

  for (const nextProj of next.projects) {
    const prevProj = prevProjectsById.get(nextProj.id);
    if (!prevProj) {
      mutations.push({
        action: 'CREATE',
        section: 'Projects',
        targetLabel: nextProj.name || nextProj.id,
        fieldPath: `projects.${nextProj.id}`,
        summary: `Added new project "${nextProj.name || nextProj.id}" (${nextProj.category})`,
        previousValue: '—',
        nextValue: `${nextProj.name} · ${nextProj.category}`,
      });
      continue;
    }

    const projFields: Array<keyof typeof nextProj> = [
      'name',
      'category',
      'description',
      'longDescription',
      'featured',
      'status',
      'repoUrl',
      'demoUrl',
      'image',
      'metricValue',
      'metricLabel',
      'archTag',
      'latencyOrStat',
      'challenge',
      'tags',
      'highlights',
      'tradeoffs',
      'benchmarks',
      'architectureNodes',
    ];

    for (const f of projFields) {
      if (JSON.stringify(prevProj[f]) !== JSON.stringify(nextProj[f])) {
        mutations.push({
          action: 'UPDATE',
          section: 'Projects',
          targetLabel: nextProj.name || nextProj.id,
          fieldPath: `projects.${nextProj.id}.${String(f)}`,
          summary: `Modified "${String(f)}" on project "${nextProj.name || nextProj.id}"`,
          previousValue: truncateVal(prevProj[f]),
          nextValue: truncateVal(nextProj[f]),
        });
      }
    }
  }

  for (const prevProj of prev.projects) {
    if (!nextProjectsById.has(prevProj.id)) {
      mutations.push({
        action: 'DELETE',
        section: 'Projects',
        targetLabel: prevProj.name || prevProj.id,
        fieldPath: `projects.${prevProj.id}`,
        summary: `Removed project "${prevProj.name || prevProj.id}"`,
        previousValue: `${prevProj.name} (${prevProj.category})`,
        nextValue: 'Deleted',
      });
    }
  }

  // 4. Check Experience Items
  const prevExpById = new Map(prev.experienceItems.map((e) => [e.id, e]));
  const nextExpById = new Map(next.experienceItems.map((e) => [e.id, e]));

  for (const nextExp of next.experienceItems) {
    const prevExp = prevExpById.get(nextExp.id);
    if (!prevExp) {
      mutations.push({
        action: 'CREATE',
        section: 'Experience',
        targetLabel: nextExp.role || nextExp.id,
        fieldPath: `experienceItems.${nextExp.id}`,
        summary: `Added experience milestone "${nextExp.role}"`,
        previousValue: '—',
        nextValue: `${nextExp.role} (${nextExp.period})`,
      });
    } else if (JSON.stringify(prevExp) !== JSON.stringify(nextExp)) {
      mutations.push({
        action: 'UPDATE',
        section: 'Experience',
        targetLabel: nextExp.role || nextExp.id,
        fieldPath: `experienceItems.${nextExp.id}`,
        summary: `Updated experience entry "${nextExp.role}"`,
        previousValue: truncateVal(`${prevExp.role} · ${prevExp.period} · ${prevExp.description}`),
        nextValue: truncateVal(`${nextExp.role} · ${nextExp.period} · ${nextExp.description}`),
      });
    }
  }

  for (const prevExp of prev.experienceItems) {
    if (!nextExpById.has(prevExp.id)) {
      mutations.push({
        action: 'DELETE',
        section: 'Experience',
        targetLabel: prevExp.role || prevExp.id,
        fieldPath: `experienceItems.${prevExp.id}`,
        summary: `Deleted experience milestone "${prevExp.role}"`,
        previousValue: prevExp.role,
        nextValue: 'Deleted',
      });
    }
  }

  // 5. Check Service Items
  if (JSON.stringify(prev.serviceItems) !== JSON.stringify(next.serviceItems)) {
    const countDiff = next.serviceItems.length - prev.serviceItems.length;
    mutations.push({
      action: countDiff > 0 ? 'CREATE' : countDiff < 0 ? 'DELETE' : 'UPDATE',
      section: 'Services',
      targetLabel: 'Services & Deliverables',
      fieldPath: 'serviceItems',
      summary:
        countDiff > 0
          ? `Added new service card (${next.serviceItems.length} total)`
          : countDiff < 0
            ? `Removed service card (${next.serviceItems.length} remaining)`
            : 'Updated service card title, description, or deliverables',
      previousValue: `${prev.serviceItems.length} services`,
      nextValue: `${next.serviceItems.length} services`,
    });
  }

  // 6. Check Skill Items
  if (JSON.stringify(prev.skillItems) !== JSON.stringify(next.skillItems)) {
    const countDiff = next.skillItems.length - prev.skillItems.length;
    mutations.push({
      action: countDiff > 0 ? 'CREATE' : countDiff < 0 ? 'DELETE' : 'UPDATE',
      section: 'Skills',
      targetLabel: 'Technical Toolkit',
      fieldPath: 'skillItems',
      summary:
        countDiff > 0
          ? `Added technology to Technical Toolkit (${next.skillItems.length} total)`
          : countDiff < 0
            ? `Removed technology from Technical Toolkit (${next.skillItems.length} remaining)`
            : 'Updated Technical Toolkit skill item or core badge',
      previousValue: `${prev.skillItems.length} skills`,
      nextValue: `${next.skillItems.length} skills`,
    });
  }

  // 7. Check Research Items
  if (JSON.stringify(prev.researchItems) !== JSON.stringify(next.researchItems)) {
    const countDiff = next.researchItems.length - prev.researchItems.length;
    mutations.push({
      action: countDiff > 0 ? 'CREATE' : countDiff < 0 ? 'DELETE' : 'UPDATE',
      section: 'Research',
      targetLabel: 'Research Notes & Lab',
      fieldPath: 'researchItems',
      summary:
        countDiff > 0
          ? `Added new research note (${next.researchItems.length} total)`
          : countDiff < 0
            ? `Removed research note (${next.researchItems.length} remaining)`
            : 'Updated research topic title, methodology, or status',
      previousValue: `${prev.researchItems.length} topics`,
      nextValue: `${next.researchItems.length} topics`,
    });
  }

  // 8. Check Principles
  if (JSON.stringify(prev.principles) !== JSON.stringify(next.principles)) {
    mutations.push({
      action: 'UPDATE',
      section: 'About & Philosophy',
      targetLabel: 'Engineering Principles',
      fieldPath: 'principles',
      summary: 'Updated core engineering principles',
      previousValue: `${prev.principles.length} principles`,
      nextValue: `${next.principles.length} principles`,
    });
  }

  // 8b. Check Sprint Packages
  if (JSON.stringify(prev.sprintPackages || []) !== JSON.stringify(next.sprintPackages || [])) {
    const prevLen = (prev.sprintPackages || []).length;
    const nextLen = (next.sprintPackages || []).length;
    const countDiff = nextLen - prevLen;
    mutations.push({
      action: countDiff > 0 ? 'CREATE' : countDiff < 0 ? 'DELETE' : 'UPDATE',
      section: 'Services',
      targetLabel: 'Fixed-Scope Sprint Packages',
      fieldPath: 'sprintPackages',
      summary:
        countDiff > 0
          ? `Added new Fixed-Scope Sprint Package (${nextLen} total)`
          : countDiff < 0
            ? `Removed Fixed-Scope Sprint Package (${nextLen} remaining)`
            : 'Updated Fixed-Scope Sprint Package pricing, timeline, or deliverables',
      previousValue: `${prevLen} sprint packages`,
      nextValue: `${nextLen} sprint packages`,
    });
  }

  // 8c. Check Client Testimonials & ROI Proof
  if (JSON.stringify(prev.testimonials || []) !== JSON.stringify(next.testimonials || [])) {
    const prevLen = (prev.testimonials || []).length;
    const nextLen = (next.testimonials || []).length;
    const countDiff = nextLen - prevLen;
    mutations.push({
      action: countDiff > 0 ? 'CREATE' : countDiff < 0 ? 'DELETE' : 'UPDATE',
      section: 'Services',
      targetLabel: 'Client Proof & ROI Testimonials',
      fieldPath: 'testimonials',
      summary:
        countDiff > 0
          ? `Added new Client ROI Testimonial (${nextLen} total)`
          : countDiff < 0
            ? `Removed Client ROI Testimonial (${nextLen} remaining)`
            : 'Updated Client Testimonial quote or Before → After ROI metrics',
      previousValue: `${prevLen} testimonials`,
      nextValue: `${nextLen} testimonials`,
    });
  }

  // 9. Fallback: if translations changed directly (e.g. Bengali copy, Nav labels, Footer copy)
  if (
    mutations.length === 0 &&
    JSON.stringify(prev.translations) !== JSON.stringify(next.translations)
  ) {
    mutations.push({
      action: 'UPDATE',
      section: 'Nav & Contact',
      targetLabel: 'Bilingual Copy & Navigation Labels',
      fieldPath: 'translations',
      summary: 'Updated localized navigation, footer, or page copy (EN / বাংলা)',
      previousValue: 'Previous translation state',
      nextValue: 'Updated translation state',
    });
  }

  return mutations;
}

/**
 * Appends a mutation to the audit log state, coalescing rapid keystroke edits
 * to the exact same `fieldPath` and `action` within `coalesceWindowMs` (default 3000ms)
 * so typing in an input updates the latest entry cleanly.
 */
export function appendAuditLogEntryToState(
  state: CmsAuditLogState,
  mutation: DetectedCmsMutation,
  actor: AuditActorIdentity = DEFAULT_AUDIT_ACTOR,
  options?: { timestamp?: string; coalesceWindowMs?: number }
): CmsAuditLogState {
  const nowIso = options?.timestamp || new Date().toISOString();
  const coalesceMs = options?.coalesceWindowMs ?? 3000;
  const latest = state.entries[0];

  if (
    latest &&
    latest.action === mutation.action &&
    latest.fieldPath === mutation.fieldPath &&
    latest.actor.email === actor.email &&
    coalesceMs > 0
  ) {
    const prevTime = new Date(latest.timestamp).getTime();
    const nextTime = new Date(nowIso).getTime();
    if (!Number.isNaN(prevTime) && !Number.isNaN(nextTime) && nextTime - prevTime <= coalesceMs) {
      const coalescedEntry: CmsAuditLogEntry = {
        ...latest,
        targetLabel: mutation.targetLabel,
        summary: mutation.summary,
        nextValue: mutation.nextValue,
        timestamp: nowIso,
      };
      return {
        entries: [coalescedEntry, ...state.entries.slice(1)],
        updatedAt: nowIso,
      };
    }
  }

  const newEntry: CmsAuditLogEntry = {
    id: `audit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    actor: { ...actor },
    action: mutation.action,
    section: mutation.section,
    targetLabel: mutation.targetLabel,
    fieldPath: mutation.fieldPath,
    summary: mutation.summary,
    previousValue: mutation.previousValue,
    nextValue: mutation.nextValue,
    timestamp: nowIso,
  };

  return {
    entries: [newEntry, ...state.entries].slice(0, 120),
    updatedAt: nowIso,
  };
}

export function filterAuditLogEntries(
  entries: CmsAuditLogEntry[],
  filters: {
    section?: AuditSectionType | 'ALL';
    action?: AuditActionType | 'ALL';
    searchQuery?: string;
  }
): CmsAuditLogEntry[] {
  const sectionFilter = filters.section || 'ALL';
  const actionFilter = filters.action || 'ALL';
  const query = (filters.searchQuery || '').trim().toLowerCase();

  return entries.filter((entry) => {
    if (sectionFilter !== 'ALL' && entry.section !== sectionFilter) {
      return false;
    }
    if (actionFilter !== 'ALL' && entry.action !== actionFilter) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        entry.actor.name,
        entry.actor.email,
        entry.actor.role,
        entry.section,
        entry.action,
        entry.targetLabel,
        entry.fieldPath,
        entry.summary,
        entry.previousValue || '',
        entry.nextValue || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function loadAuditActor(): AuditActorIdentity {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIT_ACTOR };
  try {
    const raw = window.localStorage.getItem(CMS_AUDIT_ACTOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AuditActorIdentity>;
      if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
        return {
          name: parsed.name.trim(),
          email: (parsed.email || DEFAULT_AUDIT_ACTOR.email).trim(),
          role: (parsed.role || DEFAULT_AUDIT_ACTOR.role).trim(),
          session: (parsed.session || DEFAULT_AUDIT_ACTOR.session).trim(),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_AUDIT_ACTOR };
}

export function saveAuditActor(actor: AuditActorIdentity): AuditActorIdentity {
  const clean: AuditActorIdentity = {
    name: actor.name.trim() || DEFAULT_AUDIT_ACTOR.name,
    email: actor.email.trim() || DEFAULT_AUDIT_ACTOR.email,
    role: actor.role.trim() || DEFAULT_AUDIT_ACTOR.role,
    session: actor.session.trim() || DEFAULT_AUDIT_ACTOR.session,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CMS_AUDIT_ACTOR_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage write errors
    }
  }
  return clean;
}

export function loadLocalAuditLog(): CmsAuditLogState {
  if (typeof window === 'undefined') return createInitialAuditLogState();
  try {
    const raw = window.localStorage.getItem(CMS_AUDIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CmsAuditLogState>;
      if (parsed && Array.isArray(parsed.entries)) {
        return {
          entries: parsed.entries,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return createInitialAuditLogState();
}

export function recordCmsAuditMutation(
  mutation: DetectedCmsMutation,
  customActor?: AuditActorIdentity
): CmsAuditLogState {
  const current = loadLocalAuditLog();
  const actor = customActor || loadAuditActor();
  const updated = appendAuditLogEntryToState(current, mutation, actor);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CMS_AUDIT_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(CMS_AUDIT_EVENT_NAME, { detail: updated }));
    } catch {
      // Ignore storage write errors
    }
    fetch('/api/cms/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mutation, actor }),
    }).catch(() => {
      // Ignore network errors
    });
  }

  return updated;
}

export function recordCmsSnapshotDiff(
  prev: SiteCmsSnapshot,
  next: SiteCmsSnapshot,
  customActor?: AuditActorIdentity
): CmsAuditLogState {
  const mutations = detectCmsAuditMutations(prev, next);
  let state = loadLocalAuditLog();
  if (mutations.length === 0) return state;

  const actor = customActor || loadAuditActor();
  for (const mutation of mutations) {
    state = appendAuditLogEntryToState(state, mutation, actor);
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CMS_AUDIT_STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent(CMS_AUDIT_EVENT_NAME, { detail: state }));
    } catch {
      // Ignore storage write errors
    }
    for (const mutation of mutations) {
      fetch('/api/cms/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mutation, actor }),
      }).catch(() => {
        // Ignore network errors
      });
    }
  }

  return state;
}
