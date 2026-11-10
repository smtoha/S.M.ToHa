import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Download,
  RotateCcw,
  Minus,
  Plus,
  Check,
  FileText,
  Sparkles,
  ArrowLeft,
  Printer,
  Layers,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import {
  siteMetadata as defaultSiteMetadata,
  projects as defaultProjects,
  researchItems as defaultResearchItems,
  experienceItems as defaultExperienceItems,
} from '../lib/site-data';
import { Project, ResearchItem, ExperienceItem } from '../types/project';
import {
  SiteMetadataType,
  ResumeBuilderState,
  ResumeDocumentType,
  ResumeLookType,
  ResumeFocusType,
  ResumeSectionKey,
  RESUME_ACCENT_PALETTES,
  FOCUS_PRESETS,
  RESUME_BUILDER_STORAGE_KEY,
  RESUME_CONFIG_EVENT_NAME,
  createDefaultResumeBuilderState,
  loadSavedResumeBuilderState,
  saveResumeBuilderState,
  applyDocumentPresetToState,
  resolveTailoredResumeContent,
  buildPrintableResumeDocumentHtml,
} from '../lib/resume-builder';
import { trackPortfolioEvent } from '../lib/analytics-store';
import { useLanguage } from '../context/language-context';

interface ResumeStudioSectionProps {
  /**
   * 'public-view' (default): Homepage / public visitor mode — shows ONLY S.M. Toha's
   * formatted A4 resume and Download PDF / Static CV buttons (no builder controls).
   * 'admin-builder': Admin Control Panel mode — shows the full interactive Resume Builder
   * controls + live A4 preview so the admin can customize and publish the resume.
   */
  mode?: 'public-view' | 'admin-builder';
  isStandalonePage?: boolean;
  onBackHome?: () => void;
  onShowToast?: (msg: string) => void;
}

const DOCUMENT_OPTIONS: {
  id: ResumeDocumentType;
  label: string;
  description: string;
}[] = [
  {
    id: 'resume',
    label: 'Resume',
    description: 'One page: summary, skills, experience and your strongest projects.',
  },
  {
    id: 'cv',
    label: 'CV',
    description:
      'Comprehensive academic & engineering curriculum vitae including research publications and extended projects.',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    description:
      'Architectural executive dossier featuring portrait, SMT crest, venture leadership, and quantitative project impact.',
  },
];

const LOOK_OPTIONS: {
  id: ResumeLookType;
  label: string;
}[] = [
  { id: 'clean', label: 'Clean' },
  { id: 'split', label: 'Split' },
  { id: 'architectural', label: 'Architectural' },
];

const FOCUS_OPTIONS: {
  id: ResumeFocusType;
  label: string;
}[] = [
  { id: 'all-round', label: 'All-round' },
  { id: 'backend', label: 'Backend' },
  { id: 'full-stack', label: 'Full-stack' },
  { id: 'automation-ai', label: 'Automation & AI' },
  { id: 'iot-embedded', label: 'IoT & Embedded' },
];

const SECTION_CHECKBOXES: {
  key: ResumeSectionKey;
  label: string;
}[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'experience', label: 'Experience' },
  { key: 'companies', label: 'Companies' },
  { key: 'projects', label: 'Projects' },
  { key: 'research', label: 'Research' },
  { key: 'skills', label: 'Skills' },
  { key: 'education', label: 'Education' },
];

export const ResumeStudioSection: React.FC<ResumeStudioSectionProps> = ({
  mode = 'public-view',
  isStandalonePage = false,
  onBackHome,
  onShowToast,
}) => {
  const { language } = useLanguage();
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);
  const isAdminBuilder = mode === 'admin-builder';

  const [siteMeta, setSiteMeta] = useState<SiteMetadataType>(defaultSiteMetadata);
  const [projectsList, setProjectsList] = useState<Project[]>(defaultProjects);
  const [researchList, setResearchList] = useState<ResearchItem[]>(defaultResearchItems);
  const [experiencesList, setExperiencesList] =
    useState<ExperienceItem[]>(defaultExperienceItems);

  const [builderState, setBuilderState] = useState<ResumeBuilderState>(() =>
    loadSavedResumeBuilderState()
  );

  const [printStatusNote, setPrintStatusNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.siteMetadata) setSiteMeta(data.siteMetadata);
        if (Array.isArray(data.projects) && data.projects.length > 0) {
          setProjectsList(data.projects);
        }
        if (Array.isArray(data.researchItems) && data.researchItems.length > 0) {
          setResearchList(data.researchItems);
        }
        if (Array.isArray(data.experienceItems) && data.experienceItems.length > 0) {
          setExperiencesList(data.experienceItems);
        }
      })
      .catch(() => {
        // Keep static defaults
      });
    return () => {
      active = false;
    };
  }, []);

  // Listen for live updates in public viewer mode when Admin saves/updates the resume configuration
  useEffect(() => {
    if (isAdminBuilder) return;
    const handleConfigSync = () => {
      setBuilderState(loadSavedResumeBuilderState());
    };
    window.addEventListener(RESUME_CONFIG_EVENT_NAME, handleConfigSync);
    window.addEventListener('storage', handleConfigSync);
    return () => {
      window.removeEventListener(RESUME_CONFIG_EVENT_NAME, handleConfigSync);
      window.removeEventListener('storage', handleConfigSync);
    };
  }, [isAdminBuilder]);

  // Persist changes when in Admin Builder mode
  useEffect(() => {
    if (!isAdminBuilder) return;
    saveResumeBuilderState(builderState);
  }, [builderState, isAdminBuilder]);

  const resolved = useMemo(
    () =>
      resolveTailoredResumeContent(
        builderState,
        siteMeta,
        projectsList,
        researchList,
        experiencesList
      ),
    [builderState, siteMeta, projectsList, researchList, experiencesList]
  );

  const activeDocDescription =
    DOCUMENT_OPTIONS.find((d) => d.id === builderState.documentType)?.description ||
    DOCUMENT_OPTIONS[0].description;

  const focusPreset = FOCUS_PRESETS[builderState.focus] || FOCUS_PRESETS['all-round'];

  const handleSelectDocument = (docType: ResumeDocumentType) => {
    setBuilderState((prev) => applyDocumentPresetToState(prev, docType));
  };

  const handleToggleSection = (key: ResumeSectionKey) => {
    setBuilderState((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [key]: !prev.sections[key],
      },
    }));
  };

  const handleStepProjects = (delta: number) => {
    setBuilderState((prev) => ({
      ...prev,
      projectsCount: Math.max(1, Math.min(6, prev.projectsCount + delta)),
    }));
  };

  const handleResetEverything = () => {
    const fresh = createDefaultResumeBuilderState();
    setBuilderState(fresh);
    try {
      window.localStorage.removeItem(RESUME_BUILDER_STORAGE_KEY);
    } catch {
      // Ignore
    }
    saveResumeBuilderState(fresh);
    setPrintStatusNote('Reset to S.M. Toha studio defaults.');
    onShowToast?.('Resume Builder reset to default configuration.');
    setTimeout(() => setPrintStatusNote(null), 2600);
  };

  const handlePublishResumeConfig = () => {
    saveResumeBuilderState(builderState);
    setPrintStatusNote('Saved & published to live homepage resume view.');
    onShowToast?.('Resume layout published to homepage!');
    setTimeout(() => setPrintStatusNote(null), 2800);
  };

  const handleDownloadPdf = () => {
    trackPortfolioEvent({
      type: 'dossier_download',
      targetId: `resume-${builderState.documentType}-${builderState.look}-${builderState.focus}`,
      label: `Downloaded tailored ${builderState.documentType.toUpperCase()} (${builderState.look} / ${builderState.focus})`,
    });

    const printableHtml = buildPrintableResumeDocumentHtml(
      builderState,
      siteMeta,
      projectsList,
      researchList,
      experiencesList
    );

    const iframe = printFrameRef.current;
    if (iframe && iframe.contentWindow) {
      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(printableHtml);
      doc.close();

      setPrintStatusNote('Opening print dialog — choose "Save as PDF" as destination.');
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          // Ignore if blocked
        }
      }, 220);
      setTimeout(() => setPrintStatusNote(null), 4000);
    }
  };

  const activeAccent = resolved.accent;

  /* Shared Live A4 Paper Sheet Renderer (used in both Public Viewer and Admin Builder) */
  const renderA4PaperSheet = () => (
    <div
      data-testid="resume-live-sheet"
      className="w-full max-w-[850px] rounded-xl bg-white text-[#181512] shadow-2xl border border-[#D8CBB8] overflow-hidden transition-all"
    >
      {builderState.look === 'split' ? (
        /* ============================================================
         * LOOK 1: SPLIT LAYOUT (Left Tinted Sidebar + Right Main Column)
         * ============================================================ */
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[920px]">
          {/* Left Sidebar (4 cols) */}
          <div
            className="md:col-span-4 p-6 sm:p-7 flex flex-col justify-between border-b md:border-b-0 md:border-r"
            style={{
              backgroundColor: activeAccent.softBgHex,
              borderColor: activeAccent.borderHex,
            }}
          >
            <div className="space-y-6">
              {/* Name, Portrait / SMT Crest & Role */}
              <div>
                {(builderState.contact.photo || builderState.contact.logo) && (
                  <div className="flex items-center gap-3 mb-3.5">
                    {builderState.contact.photo && (
                      <img
                        src={siteMeta.portraitUrl || '/images/toha-portrait.png'}
                        alt={siteMeta.name}
                        className="w-14 h-14 rounded-full object-cover object-top border-2 shadow-xs"
                        style={{ borderColor: activeAccent.primaryHex }}
                      />
                    )}
                    {builderState.contact.logo && (
                      <img
                        src={siteMeta.logoUrl || '/assets/aistudio/image_b12b8459.png'}
                        alt="SMT Crest"
                        className="w-11 h-11 rounded-lg object-cover border border-[#2C2520] bg-[#14110F] p-0.5"
                      />
                    )}
                  </div>
                )}

                <h3 className="text-[24px] font-black tracking-tight text-[#141210] leading-[1.08]">
                  {siteMeta.name}
                </h3>
                <p
                  className="text-[12.5px] font-bold mt-1.5 leading-snug"
                  style={{ color: activeAccent.primaryHex }}
                >
                  {resolved.headline}
                </p>
              </div>

              {/* Contact Details */}
              <div
                className="pt-4 border-t space-y-1.5 text-[11.5px] text-[#3E3933]"
                style={{ borderColor: activeAccent.borderHex }}
              >
                {builderState.contact.location && (
                  <div className="font-medium">{resolved.location}</div>
                )}
                {builderState.contact.email && (
                  <div className="font-medium break-all">{siteMeta.email}</div>
                )}
                {builderState.phone.trim() && (
                  <div className="font-medium">{builderState.phone.trim()}</div>
                )}
                {builderState.contact.links && (
                  <div className="pt-1 space-y-1 text-[11px] text-[#5A534A]">
                    <div>github.com/{siteMeta.githubUsername || 'toha129'}</div>
                    <div>linkedin.com/in/sm-toha</div>
                    <div>gikpik.tech · buildiotbd.com</div>
                  </div>
                )}
              </div>

              {/* Skills in Sidebar */}
              {builderState.sections.skills && (
                <div
                  className="pt-4 border-t space-y-3"
                  style={{ borderColor: activeAccent.borderHex }}
                >
                  <div
                    className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em]"
                    style={{ color: activeAccent.primaryHex }}
                  >
                    Skills
                  </div>
                  <div className="space-y-2.5">
                    {resolved.skillGroups.map((group) => (
                      <div key={group.category}>
                        <div className="text-[11px] font-extrabold text-[#181512]">
                          {group.category}
                        </div>
                        <div className="text-[11px] text-[#4A443E] leading-relaxed">
                          {group.skills.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education in Sidebar */}
              {builderState.sections.education && (
                <div
                  className="pt-4 border-t space-y-2"
                  style={{ borderColor: activeAccent.borderHex }}
                >
                  <div
                    className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em]"
                    style={{ color: activeAccent.primaryHex }}
                  >
                    Education
                  </div>
                  <div>
                    <div className="text-[11.5px] font-extrabold text-[#181512]">
                      {resolved.education.degree}
                    </div>
                    <div className="text-[11px] text-[#4A443E] mt-0.5">
                      {resolved.education.institution}
                    </div>
                    <div className="text-[10.5px] font-mono text-[#6B635B] mt-0.5">
                      {resolved.education.period}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Subtle Sidebar Footer Tag */}
            <div
              className="pt-4 border-t text-[10px] font-mono text-[#756C63] flex items-center justify-between"
              style={{ borderColor: activeAccent.borderHex }}
            >
              <span>S.M. TOHA DOSSIER</span>
              <span>{builderState.documentType.toUpperCase()}</span>
            </div>
          </div>

          {/* Right Main Content Column (8 cols) */}
          <div className="md:col-span-8 p-6 sm:p-8 space-y-5 bg-white">
            {/* Summary */}
            {builderState.sections.summary && (
              <div>
                <div
                  className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b"
                  style={{
                    color: activeAccent.primaryHex,
                    borderColor: activeAccent.borderHex,
                  }}
                >
                  Summary
                </div>
                <p className="text-[12px] text-[#2B2621] leading-[1.6]">
                  {resolved.summary}
                </p>
              </div>
            )}

            {/* Experience */}
            {builderState.sections.experience && (
              <div>
                <div
                  className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                  style={{
                    color: activeAccent.primaryHex,
                    borderColor: activeAccent.borderHex,
                  }}
                >
                  Experience
                </div>
                <div className="space-y-3">
                  {resolved.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[12.5px] font-extrabold text-[#141210]">
                          {exp.role}{' '}
                          {exp.organization && (
                            <span className="font-normal text-[#5A534A]">
                              — {exp.organization}
                            </span>
                          )}
                        </div>
                        <span className="text-[10.5px] font-mono text-[#6B635B]">
                          {exp.period}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3E3933] leading-[1.55] mt-1">
                        {exp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Companies & Ventures */}
            {builderState.sections.companies && (
              <div>
                <div
                  className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                  style={{
                    color: activeAccent.primaryHex,
                    borderColor: activeAccent.borderHex,
                  }}
                >
                  Companies &amp; Ventures
                </div>
                <div className="space-y-2.5">
                  {resolved.companies.map((comp) => (
                    <div key={comp.name}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[12px] font-extrabold text-[#141210]">
                          {comp.name}{' '}
                          <span className="font-normal text-[#5A534A]">· {comp.role}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[#6B635B]">
                          {comp.period}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3E3933] leading-[1.5] mt-0.5">
                        {comp.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Projects */}
            {builderState.sections.projects && (
              <div>
                <div
                  className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                  style={{
                    color: activeAccent.primaryHex,
                    borderColor: activeAccent.borderHex,
                  }}
                >
                  Selected Projects
                </div>
                <div className="space-y-3">
                  {resolved.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[12.5px] font-extrabold text-[#141210]">
                          {proj.name}
                        </div>
                        <span
                          className="text-[10.5px] font-mono font-semibold"
                          style={{ color: activeAccent.primaryHex }}
                        >
                          {proj.tags.slice(0, 4).join(' · ')}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3E3933] leading-[1.5] mt-0.5">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Research */}
            {builderState.sections.research && (
              <div>
                <div
                  className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                  style={{
                    color: activeAccent.primaryHex,
                    borderColor: activeAccent.borderHex,
                  }}
                >
                  Research &amp; Publications
                </div>
                <div className="space-y-2.5">
                  {resolved.research.map((res) => (
                    <div key={res.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[12px] font-extrabold text-[#141210]">
                          {res.title}
                        </div>
                        <span className="text-[10px] font-mono text-[#6B635B]">
                          {res.status}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3E3933] leading-[1.5] mt-0.5">
                        {res.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ============================================================
         * LOOK 2 & 3: CLEAN & ARCHITECTURAL SINGLE-COLUMN SHEET
         * ============================================================ */
        <div className="p-6 sm:p-9 space-y-5 bg-white min-h-[920px]">
          {/* Top Header */}
          <div
            className={`pb-5 border-b-2 flex flex-wrap items-start justify-between gap-4 ${
              builderState.look === 'architectural' ? 'p-5 rounded-xl border' : ''
            }`}
            style={{
              borderColor:
                builderState.look === 'architectural'
                  ? activeAccent.borderHex
                  : activeAccent.primaryHex,
              backgroundColor:
                builderState.look === 'architectural'
                  ? activeAccent.softBgHex
                  : 'transparent',
            }}
          >
            <div className="space-y-1.5 max-w-xl">
              {builderState.look === 'architectural' && (
                <div
                  className="text-[10px] font-mono font-extrabold uppercase tracking-[0.2em]"
                  style={{ color: activeAccent.primaryHex }}
                >
                  ARCHITECTURAL ENGINEERING DOSSIER · SMT STUDIO
                </div>
              )}
              <h3 className="text-2xl sm:text-[28px] font-black tracking-tight text-[#141210] leading-none">
                {siteMeta.name}
              </h3>
              <p
                className="text-xs sm:text-[13.5px] font-bold"
                style={{ color: activeAccent.primaryHex }}
              >
                {resolved.headline}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-[#4A443E]">
                {builderState.contact.location && <span>{resolved.location}</span>}
                {builderState.contact.email && <span>· {siteMeta.email}</span>}
                {builderState.phone.trim() && <span>· {builderState.phone.trim()}</span>}
                {builderState.contact.links && (
                  <span>
                    · github.com/{siteMeta.githubUsername || 'toha129'} · gikpik.tech ·
                    buildiotbd.com
                  </span>
                )}
              </div>
            </div>

            {(builderState.contact.photo || builderState.contact.logo) && (
              <div className="flex items-center gap-2.5 shrink-0">
                {builderState.contact.photo && (
                  <img
                    src={siteMeta.portraitUrl || '/images/toha-portrait.png'}
                    alt={siteMeta.name}
                    className="w-14 h-14 rounded-full object-cover object-top border-2"
                    style={{ borderColor: activeAccent.primaryHex }}
                  />
                )}
                {builderState.contact.logo && (
                  <img
                    src={siteMeta.logoUrl || '/assets/aistudio/image_b12b8459.png'}
                    alt="SMT Crest"
                    className="w-12 h-12 rounded-xl object-cover border border-[#2C2520] bg-[#14110F] p-0.5"
                  />
                )}
              </div>
            )}
          </div>

          {/* Summary */}
          {builderState.sections.summary && (
            <div>
              <div
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b"
                style={{
                  color: activeAccent.primaryHex,
                  borderColor: activeAccent.borderHex,
                }}
              >
                Summary
              </div>
              <p className="text-[12px] text-[#2B2621] leading-[1.6]">{resolved.summary}</p>
            </div>
          )}

          {/* Skills Grid */}
          {builderState.sections.skills && (
            <div>
              <div
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                style={{
                  color: activeAccent.primaryHex,
                  borderColor: activeAccent.borderHex,
                }}
              >
                Technical Skills
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {resolved.skillGroups.map((group) => (
                  <div
                    key={group.category}
                    className="p-2.5 rounded-lg border text-[11.5px]"
                    style={{
                      backgroundColor:
                        builderState.look === 'architectural'
                          ? activeAccent.softBgHex
                          : '#FAF8F5',
                      borderColor: activeAccent.borderHex,
                    }}
                  >
                    <span className="font-extrabold text-[#141210]">{group.category}: </span>
                    <span className="text-[#3E3933]">{group.skills.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {builderState.sections.experience && (
            <div>
              <div
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                style={{
                  color: activeAccent.primaryHex,
                  borderColor: activeAccent.borderHex,
                }}
              >
                Experience
              </div>
              <div className="space-y-3">
                {resolved.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="text-[12.5px] font-extrabold text-[#141210]">
                        {exp.role}{' '}
                        {exp.organization && (
                          <span className="font-normal text-[#5A534A]">
                            — {exp.organization}
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] font-mono text-[#6B635B]">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#3E3933] leading-[1.55] mt-0.5">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Companies */}
          {builderState.sections.companies && (
            <div>
              <div
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                style={{
                  color: activeAccent.primaryHex,
                  borderColor: activeAccent.borderHex,
                }}
              >
                Companies &amp; Ventures
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {resolved.companies.map((comp) => (
                  <div
                    key={comp.name}
                    className="p-2.5 rounded-lg border"
                    style={{ borderColor: activeAccent.borderHex }}
                  >
                    <div className="text-[12px] font-extrabold text-[#141210]">
                      {comp.name}
                    </div>
                    <div
                      className="text-[10.5px] font-semibold"
                      style={{ color: activeAccent.primaryHex }}
                    >
                      {comp.role}
                    </div>
                    <p className="text-[11px] text-[#4A443E] mt-1 leading-snug">
                      {comp.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected Projects */}
          {builderState.sections.projects && (
            <div>
              <div
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2.5 border-b"
                style={{
                  color: activeAccent.primaryHex,
                  borderColor: activeAccent.borderHex,
                }}
              >
                Selected Projects
              </div>
              <div className="space-y-3">
                {resolved.projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="text-[12.5px] font-extrabold text-[#141210]">
                        {proj.name}
                      </div>
                      <span
                        className="text-[10.5px] font-mono font-semibold"
                        style={{ color: activeAccent.primaryHex }}
                      >
                        {proj.tags.slice(0, 4).join(' · ')}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#3E3933] leading-[1.5] mt-0.5">
                      {proj.description}
                    </p>
                    {builderState.look === 'architectural' &&
                      proj.highlights &&
                      proj.highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {proj.highlights.slice(0, 2).map((h, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold"
                              style={{
                                backgroundColor: activeAccent.softBgHex,
                                color: activeAccent.primaryHex,
                              }}
                            >
                              • {h}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Research & Education Row */}
          {(builderState.sections.research || builderState.sections.education) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              {builderState.sections.research && (
                <div>
                  <div
                    className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b"
                    style={{
                      color: activeAccent.primaryHex,
                      borderColor: activeAccent.borderHex,
                    }}
                  >
                    Research
                  </div>
                  <div className="space-y-2">
                    {resolved.research.slice(0, 3).map((res) => (
                      <div key={res.id}>
                        <div className="text-[11.5px] font-extrabold text-[#141210]">
                          {res.title}
                        </div>
                        <div className="text-[11px] text-[#4A443E] leading-snug">
                          {res.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {builderState.sections.education && (
                <div>
                  <div
                    className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.16em] pb-1 mb-2 border-b"
                    style={{
                      color: activeAccent.primaryHex,
                      borderColor: activeAccent.borderHex,
                    }}
                  >
                    Education
                  </div>
                  <div className="text-[12px] font-extrabold text-[#141210]">
                    {resolved.education.degree}
                  </div>
                  <div className="text-[11.5px] text-[#3E3933] mt-0.5">
                    {resolved.education.institution}
                  </div>
                  <div className="text-[10.5px] font-mono text-[#6B635B] mt-0.5">
                    {resolved.education.period}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  /* ============================================================================
   * PUBLIC HOMEPAGE / RESUME VIEWER MODE (No builder controls; visitors just see
   * S.M. Toha's formatted resume and Download buttons)
   * ============================================================================ */
  if (!isAdminBuilder) {
    return (
      <section
        id="resume-studio"
        aria-labelledby="resume-studio-heading"
        className={`${
          isStandalonePage
            ? 'py-6 sm:py-10'
            : 'py-12 sm:py-16 border-t border-[#E5DDD0] dark:border-[#2A241E]'
        } bg-[#F5EFE6] dark:bg-[#12100E] transition-colors`}
      >
        {/* Hidden iframe for native Save-as-PDF printing without window.open */}
        <iframe
          ref={printFrameRef}
          title="Tailored Resume Print Frame"
          className="hidden w-0 h-0 border-0"
          aria-hidden="true"
        />

        <div className="max-w-[1040px] mx-auto px-4 sm:px-8">
          {/* Public Section Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#B86B35] dark:text-[#D89D70] font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {language === 'bn'
                    ? '০৫ · অফিসিয়াল রিজিউমি ও কারিকুলাম ভিটা'
                    : '05 · OFFICIAL RESUME & CURRICULUM VITAE'}
                </span>
              </div>
              <h2
                id="resume-studio-heading"
                className="text-2xl sm:text-3xl font-black tracking-tight text-[#171512] dark:text-[#F5EFE6]"
              >
                {language === 'bn'
                  ? 'এস.এম. তোহার রিজিউমি ও ডাউনলোড'
                  : 'S.M. Toha — Resume & CV'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isStandalonePage && onBackHome && (
                <button
                  type="button"
                  onClick={onBackHome}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EFE7DA] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#3A312A] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#B86B35] dark:hover:border-[#D89D70] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                  <span>{language === 'bn' ? 'হোমে ফিরুন' : 'Back to Portfolio'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Read-Only Public Resume Showcase Frame */}
          <div className="rounded-2xl border border-[#DFD5C7] dark:border-[#2E2721] bg-[#EAE2D6]/80 dark:bg-[#161310] shadow-xl overflow-hidden">
            {/* Top Download Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#1B1815] dark:bg-[#14110F] border-b border-[#342C25] text-[#F5EFE6]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#2A231D] border border-[#44382E] flex items-center justify-center text-[#D89D70]">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[14px] sm:text-[15px] font-extrabold tracking-tight text-[#FBF7F0]">
                      {siteMeta.name} — {builderState.documentType.toUpperCase()}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#2A231D] border border-[#3E342B] text-[11px] font-mono text-[#D89D70]">
                      ≈ {resolved.estimatedPages} {resolved.estimatedPages === 1 ? 'page' : 'pages'}
                    </span>
                  </div>
                  {printStatusNote && (
                    <p className="text-[11px] text-[#A3E635] font-medium mt-0.5">
                      {printStatusNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={siteMeta.cvUrl}
                  download="SM-Toha-CV.pdf"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-xs font-semibold text-[#F5EFE6] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#D89D70]" />
                  <span>{language === 'bn' ? 'স্ট্যাটিক সিভি (.pdf)' : 'Static CV (.pdf)'}</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-[#F4EEE5] hover:bg-white text-[#171512] text-xs sm:text-[13px] font-extrabold shadow-sm transition-all cursor-pointer active:scale-98"
                >
                  <Download className="w-3.5 h-3.5 text-[#B86B35]" />
                  <span>{language === 'bn' ? 'পিডিএফ ডাউনলোড করুন' : 'Download PDF'}</span>
                </button>
              </div>
            </div>

            {/* Centered Live A4 Resume Sheet */}
            <div className="p-4 sm:p-8 flex flex-col items-center">
              {renderA4PaperSheet()}
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ============================================================================
   * ADMIN CONTROL PANEL MODE: FULL INTERACTIVE RESUME BUILDER WORKBENCH
   * ============================================================================ */
  return (
    <div className="space-y-4">
      {/* Hidden iframe for native Save-as-PDF printing without window.open */}
      <iframe
        ref={printFrameRef}
        title="Tailored Resume Print Frame"
        className="hidden w-0 h-0 border-0"
        aria-hidden="true"
      />

      <div className="rounded-2xl border border-[#DFD5C7] dark:border-[#2E2721] bg-[#FBF7F0] dark:bg-[#181512] shadow-xl overflow-hidden">
        {/* Top Admin Resume Builder Action Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#1B1815] dark:bg-[#14110F] border-b border-[#342C25] text-[#F5EFE6]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#2A231D] border border-[#44382E] flex items-center justify-center text-[#D89D70]">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] sm:text-base font-extrabold tracking-tight text-[#FBF7F0]">
                  Resume builder (Admin Studio)
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#2A231D] border border-[#3E342B] text-[11px] font-mono text-[#D89D70]">
                  ≈ {resolved.estimatedPages} {resolved.estimatedPages === 1 ? 'page' : 'pages'}
                </span>
              </div>
              {printStatusNote ? (
                <p className="text-[11px] text-[#A3E635] font-medium mt-0.5">
                  {printStatusNote}
                </p>
              ) : (
                <p className="text-[11px] text-[#A89F94] mt-0.5">
                  Changes made here automatically update the public Resume view on the Homepage.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePublishResumeConfig}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#438A60] hover:bg-[#387551] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save &amp; Publish to Homepage</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-[#F4EEE5] hover:bg-white text-[#171512] text-xs sm:text-[13px] font-extrabold shadow-sm transition-all cursor-pointer active:scale-98"
            >
              <Download className="w-3.5 h-3.5 text-[#B86B35]" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Workbench: Left Controls (5 cols) + Right Live Paper Preview (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDD0] dark:divide-[#2C251F]">
          {/* Left Column: Interactive Builder Controls */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-6 bg-[#FBF7F0] dark:bg-[#181512]">
            {/* 1. DOCUMENT */}
            <div>
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70] mb-2.5">
                DOCUMENT
              </div>
              <div className="flex flex-wrap gap-2">
                {DOCUMENT_OPTIONS.map((opt) => {
                  const active = builderState.documentType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectDocument(opt.id)}
                      aria-pressed={active}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-[13px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6E452F]/12 dark:bg-[#D89D70]/16 border-[#B86B35] dark:border-[#D89D70] text-[#171512] dark:text-[#FBF7F0] shadow-2xs'
                          : 'bg-[#F4EEE5]/70 dark:bg-[#211C18] border-[#DFD5C7] dark:border-[#332B24] text-[#5A534A] dark:text-[#A89F94] hover:border-[#BD875D]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#6B635B] dark:text-[#9E9489] mt-2 leading-relaxed">
                {activeDocDescription}
              </p>
            </div>

            {/* 2. LOOK & ACCENT PALETTE */}
            <div>
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70] mb-2.5">
                LOOK
              </div>
              <div className="flex flex-wrap gap-2 mb-3.5">
                {LOOK_OPTIONS.map((look) => {
                  const active = builderState.look === look.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => setBuilderState((prev) => ({ ...prev, look: look.id }))}
                      aria-pressed={active}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-[13px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6E452F]/12 dark:bg-[#D89D70]/16 border-[#B86B35] dark:border-[#D89D70] text-[#171512] dark:text-[#FBF7F0] shadow-2xs'
                          : 'bg-[#F4EEE5]/70 dark:bg-[#211C18] border-[#DFD5C7] dark:border-[#332B24] text-[#5A534A] dark:text-[#A89F94] hover:border-[#BD875D]'
                      }`}
                    >
                      {look.label}
                    </button>
                  );
                })}
              </div>

              {/* Color Swatches */}
              <div
                className="flex items-center gap-3 pt-1"
                role="radiogroup"
                aria-label="Resume Accent Color"
              >
                {RESUME_ACCENT_PALETTES.map((swatch) => {
                  const selected = builderState.accentId === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={swatch.label}
                      title={swatch.label}
                      onClick={() =>
                        setBuilderState((prev) => ({ ...prev, accentId: swatch.id }))
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-[#171512] dark:ring-[#F5EFE6] dark:ring-offset-[#181512] scale-110'
                          : 'opacity-80 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.swatchHex }}
                    >
                      {selected && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. FOCUS */}
            <div>
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70] mb-2.5">
                FOCUS
              </div>
              <div className="flex flex-wrap gap-2">
                {FOCUS_OPTIONS.map((focusOpt) => {
                  const active = builderState.focus === focusOpt.id;
                  return (
                    <button
                      key={focusOpt.id}
                      type="button"
                      onClick={() =>
                        setBuilderState((prev) => ({ ...prev, focus: focusOpt.id }))
                      }
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6E452F]/12 dark:bg-[#D89D70]/16 border-[#B86B35] dark:border-[#D89D70] text-[#171512] dark:text-[#FBF7F0] shadow-2xs'
                          : 'bg-[#F4EEE5]/70 dark:bg-[#211C18] border-[#DFD5C7] dark:border-[#332B24] text-[#5A534A] dark:text-[#A89F94] hover:border-[#BD875D]'
                      }`}
                    >
                      {focusOpt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#6B635B] dark:text-[#9E9489] mt-2 leading-relaxed">
                Puts the most relevant projects and skills first, and sets the default headline and summary.
              </p>
            </div>

            {/* 4. TEXT OVERRIDES */}
            <div className="space-y-3.5">
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70]">
                TEXT
              </div>

              <div>
                <label
                  htmlFor="resume-headline-input"
                  className="block text-xs font-semibold text-[#4A443E] dark:text-[#C8BEB3] mb-1.5"
                >
                  Headline
                </label>
                <input
                  id="resume-headline-input"
                  type="text"
                  value={builderState.customHeadline}
                  onChange={(e) =>
                    setBuilderState((prev) => ({ ...prev, customHeadline: e.target.value }))
                  }
                  placeholder={focusPreset.headline}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#362E28] text-xs sm:text-[13px] text-[#171512] dark:text-[#F5EFE6] placeholder:text-[#8C8277] dark:placeholder:text-[#7D746B] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="resume-summary-input"
                  className="block text-xs font-semibold text-[#4A443E] dark:text-[#C8BEB3] mb-1.5"
                >
                  Summary
                </label>
                <textarea
                  id="resume-summary-input"
                  rows={4}
                  value={builderState.customSummary}
                  onChange={(e) =>
                    setBuilderState((prev) => ({ ...prev, customSummary: e.target.value }))
                  }
                  placeholder={focusPreset.summary}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#362E28] text-xs sm:text-[13px] text-[#171512] dark:text-[#F5EFE6] placeholder:text-[#8C8277] dark:placeholder:text-[#7D746B] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70] transition-colors leading-relaxed"
                />
              </div>

              <p className="text-[11.5px] text-[#6B635B] dark:text-[#9E9489]">
                Leave a field empty to use the tailored text from the site.
              </p>
            </div>

            {/* 5. SECTIONS & PROJECTS SHOWN STEPPER */}
            <div>
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70] mb-3">
                SECTIONS
              </div>

              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {SECTION_CHECKBOXES.map((sec) => {
                  const checked = builderState.sections[sec.key];
                  return (
                    <label
                      key={sec.key}
                      className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#2B2621] dark:text-[#E5DDD0] cursor-pointer select-none"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => handleToggleSection(sec.key)}
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#B86B35] dark:bg-[#D89D70] border-[#B86B35] dark:border-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                            : 'bg-[#F4EEE5] dark:bg-[#221D19] border-[#C8BCA9] dark:border-[#3E352E]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <span>{sec.label}</span>
                    </label>
                  );
                })}
              </div>

              {/* Projects Shown Counter */}
              <div className="mt-4 pt-3.5 border-t border-[#E6DDD0] dark:border-[#2C251F] flex items-center justify-between">
                <span className="text-xs sm:text-[13px] font-semibold text-[#3E3933] dark:text-[#C8BEB3]">
                  Projects shown
                </span>
                <div className="inline-flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStepProjects(-1)}
                    disabled={builderState.projectsCount <= 1}
                    aria-label="Decrease projects shown"
                    className="w-8 h-8 rounded-lg bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#383029] flex items-center justify-center text-[#171512] dark:text-[#F5EFE6] hover:border-[#B86B35] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center font-mono text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {builderState.projectsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepProjects(1)}
                    disabled={builderState.projectsCount >= 6}
                    aria-label="Increase projects shown"
                    className="w-8 h-8 rounded-lg bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#383029] flex items-center justify-center text-[#171512] dark:text-[#F5EFE6] hover:border-[#B86B35] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 6. CONTACT & RESET */}
            <div className="space-y-3.5 pt-2 border-t border-[#E6DDD0] dark:border-[#2C251F]">
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#B86B35] dark:text-[#D89D70]">
                CONTACT
              </div>

              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {(
                  [
                    { key: 'email', label: 'Email' },
                    { key: 'location', label: 'Location' },
                    { key: 'links', label: 'Web and profile links' },
                    { key: 'photo', label: 'Photo' },
                    { key: 'logo', label: 'SMT Crest' },
                  ] as const
                ).map((item) => {
                  const checked = builderState.contact[item.key];
                  return (
                    <label
                      key={item.key}
                      className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#2B2621] dark:text-[#E5DDD0] cursor-pointer select-none"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() =>
                          setBuilderState((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              [item.key]: !prev.contact[item.key],
                            },
                          }))
                        }
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#B86B35] dark:bg-[#D89D70] border-[#B86B35] dark:border-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                            : 'bg-[#F4EEE5] dark:bg-[#221D19] border-[#C8BCA9] dark:border-[#3E352E]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="pt-1">
                <label
                  htmlFor="resume-phone-input"
                  className="block text-xs font-semibold text-[#4A443E] dark:text-[#C8BEB3] mb-1.5"
                >
                  Phone (optional)
                </label>
                <input
                  id="resume-phone-input"
                  type="tel"
                  value={builderState.phone}
                  onChange={(e) =>
                    setBuilderState((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+880 ..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#362E28] text-xs sm:text-[13px] text-[#171512] dark:text-[#F5EFE6] placeholder:text-[#8C8277] dark:placeholder:text-[#7D746B] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70] transition-colors"
                />
                <p className="text-[11px] text-[#6B635B] dark:text-[#9E9489] mt-1.5">
                  Your phone number and settings stay in this browser. Nothing is uploaded.
                </p>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleResetEverything}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#D8CBB8] dark:border-[#383029] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#B86B35] dark:hover:border-[#D89D70] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                  <span>Reset everything</span>
                </button>
                <p className="text-[11px] text-[#6B635B] dark:text-[#9E9489] leading-relaxed">
                  Download PDF opens the print dialog. Choose “Save as PDF” as the destination.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive A4 Sheet Preview */}
          <div className="lg:col-span-7 p-4 sm:p-8 bg-[#EAE2D6]/75 dark:bg-[#100E0C] flex flex-col items-center">
            {/* Preview Top Metadata Strip */}
            <div className="w-full max-w-[850px] flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px] font-mono text-[#6B635B] dark:text-[#9E9489]">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                <span className="uppercase tracking-wider font-bold text-[#171512] dark:text-[#F5EFE6]">
                  LIVE A4 PAPER PREVIEW · {builderState.look.toUpperCase()} LOOK
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span>
                  Focus: {FOCUS_OPTIONS.find((f) => f.id === builderState.focus)?.label}
                </span>
                <span>·</span>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1 font-bold text-[#B86B35] dark:text-[#D89D70] hover:underline cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>

            {renderA4PaperSheet()}
          </div>
        </div>
      </div>
    </div>
  );
};
