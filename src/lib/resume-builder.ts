import {
  Project,
  ExperienceItem,
  ResearchItem,
} from '../types/project';
import {
  siteMetadata as defaultSiteMetadata,
  experienceItems as defaultExperienceItems,
} from './site-data';

export type SiteMetadataType = typeof defaultSiteMetadata;

export type ResumeDocumentType = 'resume' | 'cv' | 'portfolio';
export type ResumeLookType = 'clean' | 'split' | 'architectural';
export type ResumeFocusType =
  | 'all-round'
  | 'backend'
  | 'full-stack'
  | 'automation-ai'
  | 'iot-embedded';
export type ResumeAccentId = 'copper' | 'emerald' | 'cobalt' | 'amethyst' | 'obsidian';

export type ResumeSectionKey =
  | 'summary'
  | 'experience'
  | 'companies'
  | 'projects'
  | 'research'
  | 'skills'
  | 'education';

export interface ResumeAccentPalette {
  id: ResumeAccentId;
  label: string;
  primaryHex: string;
  secondaryHex: string;
  softBgHex: string;
  borderHex: string;
  swatchHex: string;
}

export const RESUME_ACCENT_PALETTES: ResumeAccentPalette[] = [
  {
    id: 'copper',
    label: 'Portfolio Copper',
    primaryHex: '#B86B35',
    secondaryHex: '#6E452F',
    softBgHex: '#F4ECE1',
    borderHex: '#DFD2C0',
    swatchHex: '#B86B35',
  },
  {
    id: 'emerald',
    label: 'Forest Emerald',
    primaryHex: '#15803D',
    secondaryHex: '#14532D',
    softBgHex: '#EBF5EE',
    borderHex: '#C5DEC9',
    swatchHex: '#15803D',
  },
  {
    id: 'cobalt',
    label: 'Royal Cobalt',
    primaryHex: '#2563EB',
    secondaryHex: '#1E3A8A',
    softBgHex: '#EDF3FC',
    borderHex: '#C7D7F4',
    swatchHex: '#2563EB',
  },
  {
    id: 'amethyst',
    label: 'Deep Amethyst',
    primaryHex: '#6D28D9',
    secondaryHex: '#4C1D95',
    softBgHex: '#F2ECF9',
    borderHex: '#D7C8EE',
    swatchHex: '#6D28D9',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Slate',
    primaryHex: '#27272A',
    secondaryHex: '#18181B',
    softBgHex: '#EFEFEF',
    borderHex: '#D4D4D8',
    swatchHex: '#27272A',
  },
];

export interface ResumeBuilderState {
  documentType: ResumeDocumentType;
  look: ResumeLookType;
  accentId: ResumeAccentId;
  focus: ResumeFocusType;
  customHeadline: string;
  customSummary: string;
  sections: Record<ResumeSectionKey, boolean>;
  projectsCount: number;
  contact: {
    email: boolean;
    location: boolean;
    links: boolean;
    photo: boolean;
    logo: boolean;
  };
  phone: string;
}

export interface ResumeCompanyVenture {
  name: string;
  role: string;
  period: string;
  url: string;
  summary: string;
}

export interface TailoredResumeContent {
  headline: string;
  summary: string;
  location: string;
  accent: ResumeAccentPalette;
  skillGroups: { category: string; skills: string[] }[];
  projects: Project[];
  experiences: ExperienceItem[];
  companies: ResumeCompanyVenture[];
  research: ResearchItem[];
  education: {
    degree: string;
    institution: string;
    period: string;
    details: string;
  };
  estimatedPages: number;
}

export const FOCUS_PRESETS: Record<
  ResumeFocusType,
  {
    headline: string;
    summary: string;
    projectPriorityIds: string[];
    skillCategoryOrder: string[];
  }
> = {
  'all-round': {
    headline: 'Full-Stack Software, AI & IoT Systems Developer',
    summary:
      'Computer Science & Engineering student at Daffodil International University and full-stack builder in Dhaka, Bangladesh. Builds production React/Next.js web applications, bilingual AI document automation, and ESP32-based IoT telemetry systems for businesses and research teams.',
    projectPriorityIds: [
      'orderflow-ai',
      'bongoscript',
      'synapse',
      'homemeal-manager',
      'shopixxobd',
      'buildiot-bd',
      'mira-robo',
      'novashop',
    ],
    skillCategoryOrder: ['Backend & APIs', 'Frontend & UI', 'AI & Automation', 'IoT & Edge'],
  },
  backend: {
    headline: 'Backend & Distributed Systems Developer',
    summary:
      'Backend and systems engineer in Dhaka, Bangladesh specializing in high-throughput Node.js, FastAPI, and Laravel architectures, multi-vendor e-commerce workflows, custom compilers, and automated data pipelines.',
    projectPriorityIds: [
      'orderflow-ai',
      'bongoscript',
      'buildiot-bd',
      'homemeal-manager',
      'synapse',
      'mira-robo',
      'shopixxobd',
      'novashop',
    ],
    skillCategoryOrder: ['Backend & APIs', 'AI & Automation', 'Frontend & UI', 'IoT & Edge'],
  },
  'full-stack': {
    headline: 'Full-Stack Web & Product Engineer',
    summary:
      'Full-stack product engineer crafting responsive TypeScript, React, Next.js, and Node.js applications. Experienced in delivering multi-vendor marketplaces, bilingual SaaS platforms, and interactive telemetry dashboards.',
    projectPriorityIds: [
      'shopixxobd',
      'synapse',
      'homemeal-manager',
      'orderflow-ai',
      'novashop',
      'buildiot-bd',
      'portfolio-platform',
      'e-commerce-creator',
    ],
    skillCategoryOrder: ['Frontend & UI', 'Backend & APIs', 'AI & Automation', 'IoT & Edge'],
  },
  'automation-ai': {
    headline: 'AI Workflows & Intelligent Automation Engineer',
    summary:
      'AI and workflow automation developer building algorithmic strategy backtesting pipelines, bilingual Bengali-English tender document engines, and deep-learning Non-Intrusive Load Monitoring (NILM) models.',
    projectPriorityIds: [
      'orderflow-ai',
      'novashop',
      'synapse',
      'mira-robo',
      'bongoscript',
      'homemeal-manager',
      'shopixxobd',
      'buildiot-bd',
    ],
    skillCategoryOrder: ['AI & Automation', 'Backend & APIs', 'IoT & Edge', 'Frontend & UI'],
  },
  'iot-embedded': {
    headline: 'IoT Telemetry & Embedded Edge Systems Engineer',
    summary:
      'Embedded systems and IoT engineer designing ESP32 sensor nodes, real-time MQTT/WebSocket power telemetry dashboards, smart agricultural cold-storage monitors, and NILM appliance disaggregation datasets.',
    projectPriorityIds: [
      'mira-robo',
      'iot-energy-monitor',
      'bongoscript',
      'orderflow-ai',
      'buildiot-bd',
      'synapse',
      'homemeal-manager',
      'shopixxobd',
    ],
    skillCategoryOrder: ['IoT & Edge', 'AI & Automation', 'Backend & APIs', 'Frontend & UI'],
  },
};

export const BASE_SKILL_GROUPS: Record<string, string[]> = {
  'Backend & APIs': [
    'Node.js',
    'Express',
    'Python',
    'FastAPI',
    'Laravel',
    'PHP',
    'PostgreSQL',
    'MongoDB',
    'MySQL',
  ],
  'Frontend & UI': [
    'TypeScript',
    'React 19',
    'Next.js',
    'Tailwind CSS',
    'Framer Motion',
    'Interactive SVG',
  ],
  'AI & Automation': [
    'Gemini SDK',
    'LLM Agents',
    'NILM Deep Learning',
    'Vector Backtesting',
    'Bilingual PDF Automation',
  ],
  'IoT & Edge': [
    'ESP32 / Arduino',
    'MQTT / WebSockets',
    'Smart Energy Telemetry',
    'Sensor Fusion',
    'Docker & Linux',
  ],
};

export const DEFAULT_COMPANIES: ResumeCompanyVenture[] = [
  {
    name: 'GiKPiK.tech',
    role: 'Co-Founder & Lead Full-Stack Engineer',
    period: '2024 – Present',
    url: 'https://rakibulx33.github.io/gikpik/bn/',
    summary:
      'Bilingual software studio delivering custom web platforms, workflow automation, and AI integrations for Bangladesh & global clients.',
  },
  {
    name: 'BuildIoT BD',
    role: 'Embedded Systems & Hardware Lead',
    period: '2024 – Present',
    url: 'https://buildiotbd.com/',
    summary:
      'IoT hardware platform & engineering storefront providing ESP32 telemetry kits, smart sensor nodes, and embedded prototyping.',
  },
  {
    name: 'Smart Systems & NILM Research Lab',
    role: 'Undergraduate Researcher (CSE)',
    period: '2023 – Present',
    url: 'https://daffodilvarsity.edu.bd',
    summary:
      'Conducting applied research in Non-Intrusive Load Monitoring (NILM), smart agriculture telemetry, and device-free wireless sensing.',
  },
];

export const RESUME_BUILDER_STORAGE_KEY = 'sm-toha-resume-studio-state-v1';
export const RESUME_CONFIG_EVENT_NAME = 'sm-toha-resume-config-updated';

export function createDefaultResumeBuilderState(): ResumeBuilderState {
  return {
    documentType: 'resume',
    look: 'split',
    accentId: 'copper',
    focus: 'all-round',
    customHeadline: '',
    customSummary: '',
    sections: {
      summary: true,
      experience: true,
      companies: true,
      projects: true,
      research: false,
      skills: true,
      education: true,
    },
    projectsCount: 3,
    contact: {
      email: true,
      location: true,
      links: true,
      photo: false,
      logo: true,
    },
    phone: '',
  };
}

export function loadSavedResumeBuilderState(): ResumeBuilderState {
  const base = createDefaultResumeBuilderState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(RESUME_BUILDER_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ResumeBuilderState>;
    return {
      ...base,
      ...parsed,
      sections: { ...base.sections, ...(parsed.sections || {}) },
      contact: { ...base.contact, ...(parsed.contact || {}) },
    };
  } catch {
    return base;
  }
}

export function saveResumeBuilderState(state: ResumeBuilderState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RESUME_BUILDER_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(RESUME_CONFIG_EVENT_NAME, { detail: state }));
  } catch {
    // Ignore storage errors
  }
}

export function applyDocumentPresetToState(
  state: ResumeBuilderState,
  documentType: ResumeDocumentType
): ResumeBuilderState {
  if (documentType === 'resume') {
    return {
      ...state,
      documentType: 'resume',
      projectsCount: 3,
      sections: {
        ...state.sections,
        summary: true,
        experience: true,
        companies: true,
        projects: true,
        research: false,
        skills: true,
        education: true,
      },
    };
  }
  if (documentType === 'cv') {
    return {
      ...state,
      documentType: 'cv',
      projectsCount: 5,
      sections: {
        summary: true,
        experience: true,
        companies: true,
        projects: true,
        research: true,
        skills: true,
        education: true,
      },
    };
  }
  return {
    ...state,
    documentType: 'portfolio',
    look: 'architectural',
    projectsCount: 6,
    sections: {
      summary: true,
      experience: true,
      companies: true,
      projects: true,
      research: true,
      skills: true,
      education: true,
    },
    contact: {
      ...state.contact,
      photo: true,
      logo: true,
    },
  };
}

export function resolveTailoredResumeContent(
  state: ResumeBuilderState,
  siteMeta: SiteMetadataType,
  allProjects: Project[],
  allResearch: ResearchItem[],
  allExperiences: ExperienceItem[] = defaultExperienceItems
): TailoredResumeContent {
  const preset = FOCUS_PRESETS[state.focus] || FOCUS_PRESETS['all-round'];
  const accent =
    RESUME_ACCENT_PALETTES.find((p) => p.id === state.accentId) || RESUME_ACCENT_PALETTES[0];

  const headline = state.customHeadline.trim() || preset.headline;
  const summary = state.customSummary.trim() || preset.summary;

  const sortedProjects = [...allProjects].sort((a, b) => {
    const idxA = preset.projectPriorityIds.indexOf(a.id);
    const idxB = preset.projectPriorityIds.indexOf(b.id);
    const rankA = idxA === -1 ? 999 : idxA;
    const rankB = idxB === -1 ? 999 : idxB;
    return rankA - rankB;
  });

  const clampedCount = Math.max(1, Math.min(allProjects.length, state.projectsCount));
  const projects = state.sections.projects ? sortedProjects.slice(0, clampedCount) : [];

  const skillGroups = preset.skillCategoryOrder.map((category) => ({
    category,
    skills: BASE_SKILL_GROUPS[category] || [],
  }));

  const enabledSectionsCount = Object.values(state.sections).filter(Boolean).length;
  const estimatedPages =
    state.documentType === 'resume' && state.projectsCount <= 4 && !state.sections.research
      ? 1
      : enabledSectionsCount >= 6 || state.projectsCount >= 5
      ? 2
      : 1;

  return {
    headline,
    summary,
    location: 'Dhaka, Bangladesh',
    accent,
    skillGroups,
    projects,
    experiences: allExperiences,
    companies: DEFAULT_COMPANIES,
    research: allResearch,
    education: {
      degree: 'B.Sc. in Computer Science & Engineering (CSE)',
      institution: 'Daffodil International University · Dhaka, Bangladesh',
      period: '2023 – Present (3rd Year Undergraduate)',
      details:
        'Focus: Software Architecture, Embedded IoT Telemetry, Compiler Design, and Non-Intrusive Load Monitoring (NILM) Deep Learning.',
    },
    estimatedPages,
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPrintableResumeDocumentHtml(
  state: ResumeBuilderState,
  siteMeta: SiteMetadataType,
  allProjects: Project[],
  allResearch: ResearchItem[],
  allExperiences: ExperienceItem[] = defaultExperienceItems
): string {
  const resolved = resolveTailoredResumeContent(
    state,
    siteMeta,
    allProjects,
    allResearch,
    allExperiences
  );
  const { accent } = resolved;

  const contactItems: string[] = [];
  if (state.contact.location) {
    contactItems.push(`<span>${escapeHtml(resolved.location)}</span>`);
  }
  if (state.contact.email && siteMeta.email) {
    contactItems.push(
      `<a href="mailto:${escapeHtml(siteMeta.email)}">${escapeHtml(siteMeta.email)}</a>`
    );
  }
  if (state.phone.trim()) {
    contactItems.push(`<span>${escapeHtml(state.phone.trim())}</span>`);
  }
  if (state.contact.links) {
    if (siteMeta.githubUrl) {
      contactItems.push(
        `<a href="${escapeHtml(siteMeta.githubUrl)}">${escapeHtml(
          siteMeta.githubUrl.replace(/^https?:\/\//, '')
        )}</a>`
      );
    }
    if (siteMeta.linkedinUrl) {
      contactItems.push(
        `<a href="${escapeHtml(siteMeta.linkedinUrl)}">${escapeHtml(
          siteMeta.linkedinUrl.replace(/^https?:\/\//, '')
        )}</a>`
      );
    }
  }

  const skillsHtml = state.sections.skills
    ? `<div class="sec">
        <div class="sec-title">Skills</div>
        ${resolved.skillGroups
          .map(
            (g) => `<div class="skill-group">
              <div class="skill-cat">${escapeHtml(g.category)}</div>
              <div class="skill-list">${escapeHtml(g.skills.join(', '))}</div>
            </div>`
          )
          .join('')}
      </div>`
    : '';

  const educationHtml = state.sections.education
    ? `<div class="sec">
        <div class="sec-title">Education</div>
        <div class="item">
          <div class="item-head">
            <strong>${escapeHtml(resolved.education.degree)}</strong>
            <span class="muted">${escapeHtml(resolved.education.period)}</span>
          </div>
          <div class="sub">${escapeHtml(resolved.education.institution)}</div>
          <div class="desc">${escapeHtml(resolved.education.details)}</div>
        </div>
      </div>`
    : '';

  const summaryHtml = state.sections.summary
    ? `<div class="sec">
        <div class="sec-title">Summary</div>
        <p class="desc">${escapeHtml(resolved.summary)}</p>
      </div>`
    : '';

  const experienceHtml = state.sections.experience
    ? `<div class="sec">
        <div class="sec-title">Experience</div>
        ${resolved.experiences
          .map(
            (exp) => `<div class="item">
              <div class="item-head">
                <strong>${escapeHtml(exp.role)}${
              exp.organization
                ? ` <span class="org">— ${escapeHtml(exp.organization)}</span>`
                : ''
            }</strong>
                <span class="muted">${escapeHtml(exp.period)}</span>
              </div>
              <div class="desc">${escapeHtml(exp.description)}</div>
            </div>`
          )
          .join('')}
      </div>`
    : '';

  const companiesHtml = state.sections.companies
    ? `<div class="sec">
        <div class="sec-title">Ventures &amp; Leadership</div>
        ${resolved.companies
          .map(
            (c) => `<div class="item">
              <div class="item-head">
                <strong>${escapeHtml(c.name)} <span class="org">· ${escapeHtml(c.role)}</span></strong>
                <span class="muted">${escapeHtml(c.period)}</span>
              </div>
              <div class="desc">${escapeHtml(c.summary)}</div>
            </div>`
          )
          .join('')}
      </div>`
    : '';

  const projectsHtml = state.sections.projects
    ? `<div class="sec">
        <div class="sec-title">Selected Projects</div>
        ${resolved.projects
          .map(
            (p) => `<div class="item">
              <div class="item-head">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="tags">${escapeHtml(p.tags.slice(0, 4).join(' · '))}</span>
              </div>
              <div class="desc">${escapeHtml(p.description)}</div>
            </div>`
          )
          .join('')}
      </div>`
    : '';

  const researchHtml = state.sections.research
    ? `<div class="sec">
        <div class="sec-title">Research &amp; Publications</div>
        ${resolved.research
          .map(
            (r) => `<div class="item">
              <div class="item-head">
                <strong>${escapeHtml(r.title)}</strong>
                <span class="muted">${escapeHtml(r.status)}</span>
              </div>
              <div class="desc">${escapeHtml(r.description)}</div>
            </div>`
          )
          .join('')}
      </div>`
    : '';

  const isSplit = state.look === 'split';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(siteMeta.name)} — ${escapeHtml(state.documentType.toUpperCase())}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #181512;
      background: #FFFFFF;
      line-height: 1.45;
      font-size: 11.5px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    a { color: inherit; text-decoration: none; }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      display: ${isSplit ? 'grid' : 'block'};
      ${isSplit ? 'grid-template-columns: 68mm 1fr;' : 'padding: 14mm 16mm;'}
    }
    .sidebar {
      background: ${accent.softBgHex};
      border-right: 1px solid ${accent.borderHex};
      padding: 14mm 8mm;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .main {
      padding: ${isSplit ? '14mm 12mm' : '0'};
      display: flex;
      flex-direction: column;
      gap: 13px;
    }
    .name {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: -0.03em;
      color: #141210;
      line-height: 1.1;
    }
    .headline {
      font-size: 11.5px;
      font-weight: 700;
      color: ${accent.primaryHex};
      margin-top: 4px;
    }
    .contact-stack {
      display: flex;
      flex-direction: ${isSplit ? 'column' : 'row'};
      flex-wrap: wrap;
      gap: ${isSplit ? '4px' : '12px'};
      font-size: 10.5px;
      color: #4A443E;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid ${accent.borderHex};
    }
    .sec { display: flex; flex-direction: column; gap: 6px; }
    .sec-title {
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      color: ${accent.primaryHex};
      border-bottom: 1px solid ${accent.borderHex};
      padding-bottom: 3px;
      margin-bottom: 2px;
    }
    .item { display: flex; flex-direction: column; gap: 2px; margin-bottom: 5px; }
    .item-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .org { font-weight: 500; color: #5A534A; }
    .muted { font-size: 10px; color: #6E655C; white-space: nowrap; }
    .tags { font-size: 10px; font-weight: 600; color: ${accent.primaryHex}; }
    .sub { font-size: 10.5px; font-weight: 600; color: #3E3832; }
    .desc { font-size: 11px; color: #2E2924; line-height: 1.48; }
    .skill-group { margin-bottom: 5px; }
    .skill-cat { font-size: 10.5px; font-weight: 700; color: #181512; }
    .skill-list { font-size: 10.5px; color: #4A443E; }
    .top-banner {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2px solid ${accent.primaryHex};
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid ${accent.primaryHex};
    }
  </style>
</head>
<body>
  ${
    isSplit
      ? `<div class="sheet">
          <aside class="sidebar">
            <div>
              ${
                state.contact.photo && siteMeta.portraitUrl
                  ? `<img class="avatar" src="${escapeHtml(siteMeta.portraitUrl)}" alt="${escapeHtml(siteMeta.name)}" style="margin-bottom:8px;" />`
                  : ''
              }
              <div class="name">${escapeHtml(siteMeta.name)}</div>
              <div class="headline">${escapeHtml(resolved.headline)}</div>
              <div class="contact-stack">${contactItems.join('')}</div>
            </div>
            ${skillsHtml}
            ${educationHtml}
          </aside>
          <main class="main">
            ${summaryHtml}
            ${experienceHtml}
            ${companiesHtml}
            ${projectsHtml}
            ${researchHtml}
          </main>
        </div>`
      : `<div class="sheet">
          <header class="top-banner">
            <div>
              <div class="name">${escapeHtml(siteMeta.name)}</div>
              <div class="headline">${escapeHtml(resolved.headline)}</div>
              <div class="contact-stack">${contactItems.join(' · ')}</div>
            </div>
            ${
              state.contact.photo && siteMeta.portraitUrl
                ? `<img class="avatar" src="${escapeHtml(siteMeta.portraitUrl)}" alt="${escapeHtml(siteMeta.name)}" />`
                : ''
            }
          </header>
          <main class="main">
            ${summaryHtml}
            ${skillsHtml}
            ${experienceHtml}
            ${companiesHtml}
            ${projectsHtml}
            ${researchHtml}
            ${educationHtml}
          </main>
        </div>`
  }
</body>
</html>`;
}
