import {
  siteMetadata,
  projects,
  experienceItems,
  serviceItems,
  skillItems,
  researchItems,
  principles,
  roadmapItems,
} from './site-data';
import {
  Project,
  ExperienceItem,
  ServiceItem,
  SkillItem,
  ResearchItem,
  PrincipleItem,
  RoadmapItem,
} from '../types/project';
import { getProjectCaseStudy } from './case-study-data';
import type { Translations, LanguageCode } from '../context/language-context';
import {
  SprintPackageItem,
  ClientTestimonialItem,
  DEFAULT_SPRINT_PACKAGES,
  DEFAULT_CLIENT_TESTIMONIALS,
  DEMO_TESTIMONIAL_IDS,
} from './conversion-hub';
import { DEFAULT_ADMIN_PASSCODE } from './analytics-store';

export const CMS_STORAGE_KEY = 'sm-toha-admin-cms-v2';

/**
 * Bump this when the built-in content changes in a way saved snapshots must not override
 * (v2: demo projects replaced by real GitHub-backed projects;
 *  v3: demo testimonials removed and admin passcode updated;
 *  v4: verified CFO/CTO dual leadership roles, lifecycle statuses, and roadmap separation).
 */
export const CMS_DATA_VERSION = 4;

export type SiteMetadataModel = typeof siteMetadata;

export interface SiteCmsSnapshot {
  siteMetadata: SiteMetadataModel;
  projects: Project[];
  experienceItems: ExperienceItem[];
  serviceItems: ServiceItem[];
  skillItems: SkillItem[];
  researchItems: ResearchItem[];
  principles: PrincipleItem[];
  roadmapItems?: RoadmapItem[];
  sprintPackages?: SprintPackageItem[];
  testimonials?: ClientTestimonialItem[];
  translations: Record<LanguageCode, Translations>;
  adminPasscode?: string;
  dataVersion?: number;
  updatedAt: string;
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

let defaultSnapshotCache: SiteCmsSnapshot | null = null;

export function captureDefaultCmsSnapshot(
  initialTranslations: Record<LanguageCode, Translations>
): SiteCmsSnapshot {
  if (!defaultSnapshotCache) {
    // Fill in case-study fields (challenge, architecture) so the Admin Panel shows them pre-filled
    const enrichedProjects = deepClone(projects).map((p) => {
      const cs = getProjectCaseStudy(p);
      return {
        ...p,
        challenge: p.challenge || cs.challenge,
        tradeoffs: p.tradeoffs || cs.tradeoffs,
        benchmarks: p.benchmarks || cs.benchmarks,
        architectureNodes: p.architectureNodes || cs.architectureNodes,
      };
    });

    defaultSnapshotCache = {
      siteMetadata: deepClone(siteMetadata),
      projects: enrichedProjects,
      experienceItems: deepClone(experienceItems),
      serviceItems: deepClone(serviceItems),
      skillItems: deepClone(skillItems),
      researchItems: deepClone(researchItems),
      principles: deepClone(principles),
      roadmapItems: deepClone(roadmapItems),
      sprintPackages: deepClone(DEFAULT_SPRINT_PACKAGES),
      testimonials: deepClone(DEFAULT_CLIENT_TESTIMONIALS),
      translations: deepClone(initialTranslations),
      adminPasscode: DEFAULT_ADMIN_PASSCODE,
      dataVersion: CMS_DATA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    // Give every default project/experience item its translation entries up front
    defaultSnapshotCache = normalizeCmsSnapshot(defaultSnapshotCache, defaultSnapshotCache);
  }
  return deepClone(defaultSnapshotCache);
}

/**
 * Synchronizes top-level data arrays/metadata with the English translation dictionary
 * and ensures every newly added project/experience/service/research item has an entry in both EN and BN.
 */
export function normalizeCmsSnapshot(
  incomingSnapshot: Partial<SiteCmsSnapshot>,
  fallback: SiteCmsSnapshot
): SiteCmsSnapshot {
  // Snapshots saved before the current data version may still carry old demo content
  // or the legacy default passcode ('2026').
  const incomingVersion = incomingSnapshot.dataVersion || 1;
  const legacyDefaultRemoved =
    incomingVersion < 3 && incomingSnapshot.adminPasscode?.trim() === '2026';
  const cleanedIncomingTestimonials = Array.isArray(incomingSnapshot.testimonials)
    ? incomingSnapshot.testimonials.filter((item) => !DEMO_TESTIMONIAL_IDS.has(item.id))
    : undefined;

  const isPreV4 = incomingVersion < 4;
  const rawSnapshot: Partial<SiteCmsSnapshot> = isPreV4
    ? {
        adminPasscode: legacyDefaultRemoved ? undefined : incomingSnapshot.adminPasscode,
        testimonials: cleanedIncomingTestimonials,
        sprintPackages: incomingSnapshot.sprintPackages,
      }
    : {
        ...incomingSnapshot,
        adminPasscode: legacyDefaultRemoved ? undefined : incomingSnapshot.adminPasscode,
        testimonials: cleanedIncomingTestimonials,
      };

  const next: SiteCmsSnapshot = {
    siteMetadata: {
      ...deepClone(fallback.siteMetadata),
      ...(rawSnapshot.siteMetadata ? deepClone(rawSnapshot.siteMetadata) : {}),
    },
    projects: Array.isArray(rawSnapshot.projects)
      ? deepClone(rawSnapshot.projects).map((proj) => {
          const cs = getProjectCaseStudy(proj);
          return {
            ...proj,
            challenge: proj.challenge || cs.challenge,
            tradeoffs:
              Array.isArray(proj.tradeoffs) && proj.tradeoffs.length > 0
                ? proj.tradeoffs
                : cs.tradeoffs,
            benchmarks:
              Array.isArray(proj.benchmarks) && proj.benchmarks.length > 0
                ? proj.benchmarks
                : cs.benchmarks,
            architectureNodes:
              Array.isArray(proj.architectureNodes) && proj.architectureNodes.length > 0
                ? proj.architectureNodes
                : cs.architectureNodes,
          };
        })
      : deepClone(fallback.projects),
    experienceItems: Array.isArray(rawSnapshot.experienceItems)
      ? deepClone(rawSnapshot.experienceItems)
      : deepClone(fallback.experienceItems),
    serviceItems: Array.isArray(rawSnapshot.serviceItems)
      ? deepClone(rawSnapshot.serviceItems)
      : deepClone(fallback.serviceItems),
    skillItems: Array.isArray(rawSnapshot.skillItems)
      ? deepClone(rawSnapshot.skillItems)
      : deepClone(fallback.skillItems),
    researchItems: Array.isArray(rawSnapshot.researchItems)
      ? deepClone(rawSnapshot.researchItems)
      : deepClone(fallback.researchItems),
    principles: Array.isArray(rawSnapshot.principles)
      ? deepClone(rawSnapshot.principles)
      : deepClone(fallback.principles),
    roadmapItems: Array.isArray(rawSnapshot.roadmapItems)
      ? deepClone(rawSnapshot.roadmapItems)
      : deepClone(fallback.roadmapItems || roadmapItems),
    sprintPackages:
      Array.isArray(rawSnapshot.sprintPackages) && rawSnapshot.sprintPackages.length > 0
        ? deepClone(rawSnapshot.sprintPackages)
        : deepClone(fallback.sprintPackages || DEFAULT_SPRINT_PACKAGES),
    testimonials:
      Array.isArray(rawSnapshot.testimonials) && rawSnapshot.testimonials.length > 0
        ? deepClone(rawSnapshot.testimonials)
        : deepClone(fallback.testimonials || DEFAULT_CLIENT_TESTIMONIALS),
    translations: rawSnapshot.translations
      ? deepClone(rawSnapshot.translations)
      : deepClone(fallback.translations),
    adminPasscode:
      typeof rawSnapshot.adminPasscode === 'string' && rawSnapshot.adminPasscode.trim().length > 0
        ? rawSnapshot.adminPasscode.trim()
        : fallback.adminPasscode || DEFAULT_ADMIN_PASSCODE,
    dataVersion: CMS_DATA_VERSION,
    updatedAt: rawSnapshot.updatedAt || new Date().toISOString(),
  };

  // Sync siteMetadata fields into translations.en
  next.translations.en.hero.eyebrow = next.siteMetadata.eyebrow;
  next.translations.en.hero.intro = next.siteMetadata.heroIntro;
  next.translations.en.hero.valueEyebrow = next.siteMetadata.valueEyebrow;
  next.translations.en.hero.valueHeadlinePrefix = next.siteMetadata.valueHeadlinePrefix;
  next.translations.en.hero.valueHeadlineAccent = next.siteMetadata.valueHeadlineAccent;
  next.translations.en.hero.valueSupporting = next.siteMetadata.valueSupporting;
  if (next.siteMetadata.heroStats?.[0]) {
    next.translations.en.hero.stats.projects = next.siteMetadata.heroStats[0].label;
  }
  if (next.siteMetadata.heroStats?.[1]) {
    next.translations.en.hero.stats.technologies = next.siteMetadata.heroStats[1].label;
  }
  if (next.siteMetadata.heroStats?.[2]) {
    next.translations.en.hero.stats.yearsLearning = next.siteMetadata.heroStats[2].label;
  }
  if (next.siteMetadata.footerStats?.[0]) {
    next.translations.en.footer.projectsCompleted = next.siteMetadata.footerStats[0].label;
  }
  if (next.siteMetadata.footerStats?.[1]) {
    next.translations.en.footer.technologies = next.siteMetadata.footerStats[1].label;
  }
  if (next.siteMetadata.footerStats?.[2]) {
    next.translations.en.footer.alwaysLearning = next.siteMetadata.footerStats[2].label;
  }
  next.translations.en.middleSection.aboutCopy = next.siteMetadata.aboutCopy;

  // Sync projects into translations.en (and ensure bn fallback exists for new projects)
  for (const proj of next.projects) {
    next.translations.en.projectsSection.items[proj.id] = {
      description: proj.description,
      longDescription: proj.longDescription,
      highlights: [...proj.highlights],
      statusLabel: proj.status,
    };
    if (!next.translations.bn.projectsSection.items[proj.id]) {
      next.translations.bn.projectsSection.items[proj.id] = {
        description: proj.description,
        longDescription: proj.longDescription,
        highlights: [...proj.highlights],
        statusLabel: proj.status,
      };
    }
  }

  // Sync experienceItems into translations.en (and ensure bn fallback exists)
  for (const exp of next.experienceItems) {
    next.translations.en.middleSection.experienceItems[exp.id] = {
      period: exp.period,
      role: exp.role,
      organization: exp.organization,
      description: exp.description,
    };
    if (!next.translations.bn.middleSection.experienceItems[exp.id]) {
      next.translations.bn.middleSection.experienceItems[exp.id] = {
        period: exp.period,
        role: exp.role,
        organization: exp.organization,
        description: exp.description,
      };
    }
    if (!next.translations.en.pages.experience.highlights[exp.id]) {
      next.translations.en.pages.experience.highlights[exp.id] = [exp.description];
    }
    if (!next.translations.bn.pages.experience.highlights[exp.id]) {
      next.translations.bn.pages.experience.highlights[exp.id] = [exp.description];
    }
  }

  // Sync serviceItems into translations.en (and ensure bn fallback exists)
  for (const svc of next.serviceItems) {
    next.translations.en.middleSection.services[svc.id] = {
      title: svc.title,
      description: svc.description,
    };
    if (!next.translations.bn.middleSection.services[svc.id]) {
      next.translations.bn.middleSection.services[svc.id] = {
        title: svc.title,
        description: svc.description,
      };
    }
  }

  // Sync principles into translations.en
  next.translations.en.middleSection.principles = next.principles.map((p) => ({
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
  }));
  // Ensure bn principles array matches length
  while (next.translations.bn.middleSection.principles.length < next.principles.length) {
    const idx = next.translations.bn.middleSection.principles.length;
    next.translations.bn.middleSection.principles.push({ ...next.principles[idx] });
  }

  // Sync researchItems into translations.en (and ensure bn fallback exists)
  for (const resItem of next.researchItems) {
    next.translations.en.lowerSection.researchItems[resItem.id] = {
      title: resItem.title,
      description: resItem.description,
      details: resItem.details,
      status: resItem.status,
    };
    if (!next.translations.bn.lowerSection.researchItems[resItem.id]) {
      next.translations.bn.lowerSection.researchItems[resItem.id] = {
        title: resItem.title,
        description: resItem.description,
        details: resItem.details,
        status: resItem.status,
      };
    }
    if (!next.translations.en.pages.research.keywords[resItem.id]) {
      next.translations.en.pages.research.keywords[resItem.id] = ['Applied Research', 'Systems'];
    }
    if (!next.translations.bn.pages.research.keywords[resItem.id]) {
      next.translations.bn.pages.research.keywords[resItem.id] = ['Applied Research', 'Systems'];
    }
  }

  return next;
}

/**
 * Mutates the exported runtime singletons in `site-data.ts` and `language-context.tsx`
 * so all components across the portfolio immediately reflect the CMS snapshot.
 */
export function applyCmsSnapshotToRuntime(
  snapshot: SiteCmsSnapshot,
  runtimeTranslations: Record<LanguageCode, Translations>
): void {
  Object.assign(siteMetadata, deepClone(snapshot.siteMetadata));
  projects.splice(0, projects.length, ...deepClone(snapshot.projects));
  experienceItems.splice(0, experienceItems.length, ...deepClone(snapshot.experienceItems));
  serviceItems.splice(0, serviceItems.length, ...deepClone(snapshot.serviceItems));
  skillItems.splice(0, skillItems.length, ...deepClone(snapshot.skillItems));
  researchItems.splice(0, researchItems.length, ...deepClone(snapshot.researchItems));
  principles.splice(0, principles.length, ...deepClone(snapshot.principles));
  if (Array.isArray(snapshot.roadmapItems)) {
    roadmapItems.splice(0, roadmapItems.length, ...deepClone(snapshot.roadmapItems));
  }

  Object.assign(runtimeTranslations.en, deepClone(snapshot.translations.en));
  Object.assign(runtimeTranslations.bn, deepClone(snapshot.translations.bn));
}
