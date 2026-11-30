import React, { useState, useEffect } from 'react';
import { ProjectStat } from '../components/live-stars';
import {
  ArrowLeft,
  CheckCircle2,
  Columns3,
  Cpu,
  ExternalLink,
  GitBranch,
  Github,
  Layers,
  LayoutGrid,
  Search,
  Star,
} from 'lucide-react';
import { Project, ProjectLifecycleStatus } from '../types/project';
import { projects, roadmapItems, siteMetadata } from '../lib/site-data';
import { useLanguage, useSiteCms } from '../context/language-context';
import {
  InteractiveProjectDeck,
  ProjectArchitecturePlate,
  getProjectVisualMeta,
} from '../components/project-visuals';
import { ProjectCaseStudyDrawer } from '../components/project-case-study-drawer';
import { ProjectTimelineView } from '../components/project-timeline-view';

export type ProjectsViewMode = 'timeline' | 'cards' | 'all';

export interface AgentProjectFilterCommand {
  category?: string;
  tag?: string | null;
  searchQuery?: string;
  openCaseStudyId?: string | null;
  viewMode?: ProjectsViewMode;
  timestamp: number;
}

interface ProjectsPageProps {
  onNavigate: (pageId: string) => void;
  agentFilterCommand?: AgentProjectFilterCommand | null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const HighlightText: React.FC<{ text: string; query: string }> = ({
  text,
  query,
}) => {
  const trimmed = query.trim();
  if (!trimmed) {
    return <>{text}</>;
  }

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={`${part}-${idx}`}
            className="bg-[#BD875D]/28 dark:bg-[#D89D70]/32 text-[#171512] dark:text-[#F5EFE6] rounded-[3px] px-0.5 font-extrabold underline decoration-[#B86B35] dark:decoration-[#D89D70] decoration-1 underline-offset-2"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={`${part}-${idx}`}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  onNavigate,
  agentFilterCommand,
}) => {
  const { t, language } = useLanguage();
  const { cmsSnapshot } = useSiteCms();
  const activeProjects = cmsSnapshot.projects.length > 0 ? cmsSnapshot.projects : projects;
  const activeRoadmapItems = cmsSnapshot.roadmapItems || roadmapItems;
  const activeMeta = cmsSnapshot.siteMetadata || siteMetadata;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLifecycle, setSelectedLifecycle] = useState<'All' | ProjectLifecycleStatus>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showInteractiveDeck, setShowInteractiveDeck] = useState<boolean>(true);
  const [cardVisualTab, setCardVisualTab] = useState<Record<string, 'split' | 'schematic' | 'ui'>>({});
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<ProjectsViewMode>('all');

  const categories = ['All', 'Web', 'AI', 'IoT', 'Systems'];
  const lifecycleStatuses: Array<'All' | ProjectLifecycleStatus> = [
    'All',
    'Live',
    'Completed',
    'In Progress',
    'Prototype',
    'Research',
  ];
  const uniqueTags = Array.from(new Set(activeProjects.flatMap((project) => project.tags)));

  useEffect(() => {
    if (!agentFilterCommand) return;
    if (typeof agentFilterCommand.category === 'string') {
      setSelectedCategory(agentFilterCommand.category);
    }
    if (agentFilterCommand.tag !== undefined) {
      setSelectedTag(agentFilterCommand.tag);
    }
    if (typeof agentFilterCommand.searchQuery === 'string') {
      setSearchQuery(agentFilterCommand.searchQuery);
    }
    if (agentFilterCommand.viewMode) {
      setViewMode(agentFilterCommand.viewMode);
    }
    if (agentFilterCommand.openCaseStudyId) {
      const targetProj = activeProjects.find(
        (p) =>
          p.id.toLowerCase() === agentFilterCommand.openCaseStudyId!.toLowerCase() ||
          p.name.toLowerCase() === agentFilterCommand.openCaseStudyId!.toLowerCase()
      );
      if (targetProj) {
        setSelectedProject(targetProj);
      }
    }
  }, [agentFilterCommand, activeProjects]);

  const handleTagToggle = (tag: string) => {
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  const handleImageError = (projectId: string) => {
    setFailedImages((prev) => ({ ...prev, [projectId]: true }));
  };

  const filteredProjects = activeProjects.filter((project) => {
    const matchesCategory =
      selectedCategory === 'All' || project.category === selectedCategory;
    const projectLifecycle = project.lifecycleStatus || (project.demoUrl ? 'Live' : 'Prototype');
    const matchesLifecycle =
      selectedLifecycle === 'All' || projectLifecycle === selectedLifecycle;
    const matchesTag = !selectedTag || project.tags.includes(selectedTag);
    const localized = t.projectsSection.items[project.id];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesCategory && matchesLifecycle && matchesTag;

    const searchableText = [
      project.name,
      project.description,
      project.longDescription,
      project.role || '',
      projectLifecycle,
      ...project.highlights,
      localized?.description || '',
      localized?.longDescription || '',
      ...(localized?.highlights || []),
      ...project.tags,
      project.category,
    ]
      .join(' ')
      .toLowerCase();

    return matchesCategory && matchesLifecycle && matchesTag && searchableText.includes(q);
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#2C2621] pb-5">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E452F] dark:text-[#D89D70] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.pages.backToHome}</span>
          </button>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#B86B35] dark:text-[#D89D70] uppercase mb-1">
            {t.pages.projects.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.projects.title}
          </h1>
          <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 max-w-2xl">
            {t.pages.projects.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Segmented Switcher: SVG Timeline / Archive Grid / Combined */}
          <div
            role="group"
            aria-label="Project visualization mode"
            className="inline-flex items-center p-1 rounded-xl bg-[#EFE7DA] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25]"
          >
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              data-testid="view-mode-timeline"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>
                {language === 'bn' ? 'এসভিজি টাইমলাইন' : 'SVG Timeline'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('cards')}
              data-testid="view-mode-cards"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>
                {language === 'bn' ? 'আর্কাইভ কার্ডস' : 'Archive Cards'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('all')}
              data-testid="view-mode-all"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {language === 'bn' ? 'টাইমলাইন + কার্ডস' : 'Timeline + Cards'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowInteractiveDeck((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EFE7DA] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#6E452F] dark:hover:border-[#D89D70] transition-colors cursor-pointer"
          >
            {showInteractiveDeck ? (
              <LayoutGrid className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
            ) : (
              <Columns3 className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
            )}
            <span>
              {showInteractiveDeck
                ? language === 'bn'
                  ? 'ডেক লুকান'
                  : 'Hide Interactive Deck'
                : language === 'bn'
                  ? 'ইন্টারঅ্যাক্টিভ ডেক দেখুন'
                  : 'Show Interactive Deck'}
            </span>
          </button>

          <a
            href={activeMeta.githubReposUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gk-cut-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors whitespace-nowrap"
          >
            <Github className="w-4 h-4" />
            <span>{t.lowerSection.allPublicRepos}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* GiKPiK-Inspired Interactive Expanding Architecture Deck */}
      {showInteractiveDeck && filteredProjects.length > 0 && (
        <InteractiveProjectDeck
          // The deck needs room for the open card, so long lists show the featured projects
          // here; every project is still listed in the timeline and cards below.
          items={
            filteredProjects.length > 8
              ? filteredProjects.filter((p) => p.featured)
              : filteredProjects
          }
          onSelectProject={(project) => setSelectedProject(project)}
          failedImages={failedImages}
          onImageError={handleImageError}
        />
      )}

      {/* Filter, Search & Unique Tag Pills Panel */}
      <div className="paper-card rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                    : 'bg-[#F4EEE5] dark:bg-[#25201B] text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {t.projectsSection.categories[cat] || cat}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-3.5 h-3.5 text-[#716B64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.pages.projects.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DFD5C7] dark:border-[#342C25] text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#6E452F] dark:focus:border-[#D89D70]"
            />
          </div>
        </div>

        {/* Lifecycle Status Filter Row */}
        <div
          role="group"
          aria-label="Filter projects by lifecycle status"
          className="pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621] flex flex-wrap items-center gap-1.5"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mr-1.5">
            {language === 'bn' ? 'স্ট্যাটাস:' : 'Status:'}
          </span>
          {lifecycleStatuses.map((st) => {
            const isActive = selectedLifecycle === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedLifecycle(st)}
                aria-pressed={isActive}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                    : 'bg-[#F4EEE5] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#5A534A] dark:text-[#A89F94] hover:border-[#6E452F] dark:hover:border-[#D89D70]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {/* Unique Project Tag Pills Filter Row */}
        <div
          role="group"
          aria-label="Filter projects by technology tag"
          className="pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621] flex flex-wrap items-center gap-1.5"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mr-1.5">
            {language === 'bn' ? 'ট্যাগ ফিল্টার:' : 'Filter by Tag:'}
          </span>

          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            aria-pressed={selectedTag === null}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              selectedTag === null
                ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                : 'bg-[#F4EEE5] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#5A534A] dark:text-[#A89F94] hover:border-[#6E452F] dark:hover:border-[#D89D70] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
            }`}
          >
            {language === 'bn' ? 'সব ট্যাগ' : 'All Tags'}
          </button>

          {uniqueTags.map((tag) => {
            const isSelected = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagToggle(tag)}
                aria-pressed={isSelected}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-bold shadow-2xs'
                    : 'bg-[#F4EEE5] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#3F3933] dark:text-[#D8CFC3] hover:border-[#6E452F] dark:hover:border-[#D89D70] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                }`}
              >
                <HighlightText text={tag} query={searchQuery} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Development Timeline View (Interactive SVG Path) */}
      {(viewMode === 'timeline' || viewMode === 'all') && (
        <ProjectTimelineView
          projects={filteredProjects}
          selectedTag={selectedTag}
          onTagToggle={handleTagToggle}
          onSelectProject={(project) => setSelectedProject(project)}
        />
      )}

      {/* Expanded Case-Study Cards Grid with Live SVG Schematic + Screenshot Switcher */}
      {(viewMode === 'cards' || viewMode === 'all') && (
        <>
          {filteredProjects.length === 0 ? (
            <div className="paper-card rounded-2xl p-10 text-center text-sm text-[#5C554E] dark:text-[#B5ABA0]">
              {t.pages.projects.noProjectsFound}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProjects.map((project, idx) => {
            const localized = t.projectsSection.items[project.id];
            const highlights = localized?.highlights || project.highlights;
            const shortDescription = localized?.description || project.description;
            const longDescription =
              localized?.longDescription || project.longDescription;
            const meta = getProjectVisualMeta(project.id, idx);
            const currentTab = cardVisualTab[project.id] || 'split';

            return (
              <article
                id={`case-study-${project.id}`}
                key={project.id}
                className="paper-card paper-card-hover xp-card-chamfer rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Interactive Dual Visual Stage Header */}
                  <div className="relative h-56 bg-[#F3ECE0] dark:bg-[#171411] overflow-hidden border-b border-[#E5DDD0] dark:border-[#2C2621]">
                    {currentTab === 'schematic' && (
                      <ProjectArchitecturePlate
                        projectId={project.id}
                        accent={meta.accent}
                        className="h-full border-0 rounded-none"
                      />
                    )}

                    {currentTab === 'ui' && (
                      <>
                        {!failedImages[project.id] ? (
                          <img
                            src={project.image}
                            alt={project.name}
                            referrerPolicy="no-referrer"
                            onError={() => handleImageError(project.id)}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <ProjectArchitecturePlate
                            projectId={project.id}
                            accent={meta.accent}
                            className="h-full border-0 rounded-none"
                          />
                        )}
                      </>
                    )}

                    {currentTab === 'split' && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
                        <div className="sm:col-span-7 h-full">
                          <ProjectArchitecturePlate
                            projectId={project.id}
                            accent={meta.accent}
                            className="h-full border-0 rounded-none"
                          />
                        </div>
                        <div className="hidden sm:block sm:col-span-5 relative h-full border-l border-[#DFD5C7] dark:border-[#2E2721] overflow-hidden">
                          {!failedImages[project.id] ? (
                            <img
                              src={project.image}
                              alt={project.name}
                              referrerPolicy="no-referrer"
                              onError={() => handleImageError(project.id)}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#EFE7DA] dark:bg-[#191617] text-[#171512] dark:text-[#FBF7F0]">
                              <Layers className="w-5 h-5 text-[#BD875D]" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#171512]/70 via-transparent to-transparent" />
                        </div>
                      </div>
                    )}

                    {/* Floating Bottom-Left Visual Stage Switcher Pills */}
                    <div className="absolute bottom-2.5 left-3 z-20 inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#FBF7F0]/95 dark:bg-[#1B1815]/95 border border-[#DFD5C7] dark:border-[#342C25] backdrop-blur-md shadow-xs">
                      {(
                        [
                          { id: 'split', label: 'Split HUD' },
                          { id: 'schematic', label: 'Schematic' },
                          { id: 'ui', label: 'Live UI' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() =>
                            setCardVisualTab((prev) => ({
                              ...prev,
                              [project.id]: tab.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                            currentTab === tab.id
                              ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                              : 'text-[#5C554E] dark:text-[#B8AFA4] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Floating Bottom-Right Stars & Language */}
                    <div className="absolute bottom-2.5 right-3 z-20 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#FBF7F0]/95 dark:bg-[#1B1815]/95 border border-[#DFD5C7] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] text-[10.5px] font-mono font-bold">
                        {project.language}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FBF7F0]/95 dark:bg-[#1B1815]/95 border border-[#DFD5C7] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] text-xs font-bold inline-flex items-center gap-1 tabular-nums">
                        <ProjectStat project={project} iconClassName="w-3 h-3 text-[#B86B35] dark:text-[#D89D70] fill-[#B86B35] dark:fill-[#D89D70]" suffix={t.projectsSection.starsSuffix} />
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                          <span className="px-1.5 py-0.5 rounded bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-extrabold">
                            {meta.indexNum}
                          </span>
                          <span>
                            {t.projectsSection.categories[project.category] ||
                              project.category}{' '}
                            · {project.lifecycleStatus || localized?.statusLabel || project.status}
                          </span>
                        </div>

                        <span className="text-[10.5px] font-mono font-extrabold px-2.5 py-0.5 rounded-md border border-[#DFD5C7] dark:border-[#38302A] bg-[#F4EEE5] dark:bg-[#25201B] text-[#6E452F] dark:text-[#D89D70]">
                          {project.collaborationType || project.status}
                          {project.developmentPeriod ? ` · ${project.developmentPeriod}` : ''}
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        <HighlightText text={project.name} query={searchQuery} />
                      </h2>
                      <p className="text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] mt-1">
                        <HighlightText text={shortDescription} query={searchQuery} />
                      </p>
                    </div>

                    <div>
                      <h3 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5C554E] dark:text-[#A89F94] mb-1">
                        <Cpu className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                        <span>{t.pages.projects.architectureLabel}</span>
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#3E3933] dark:text-[#C8BEB3] leading-relaxed">
                        <HighlightText text={longDescription} query={searchQuery} />
                      </p>
                    </div>

                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mb-2">
                        {t.projectsSection.modalHighlights}
                      </h3>
                      <ul className="space-y-1.5">
                        {highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs text-[#3E3933] dark:text-[#D6CCC0]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#438A60] dark:text-[#4EA470]" />
                            <span>
                              <HighlightText text={item} query={searchQuery} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-6 py-4 bg-[#F4EEE5]/60 dark:bg-[#221D19] border-t border-[#E5DDD0] dark:border-[#2C2621] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.tags.map((tag) => {
                      const isTagActive = selectedTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleTagToggle(tag)}
                          aria-pressed={isTagActive}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isTagActive
                              ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-bold'
                              : 'bg-[#FBF7F0] dark:bg-[#2C251F] border border-[#E2D9C8] dark:border-[#3A312A] text-[#2B2620] dark:text-[#E5DCD0] hover:border-[#6E452F] dark:hover:border-[#D89D70]'
                          }`}
                        >
                          <HighlightText text={tag} query={searchQuery} />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFE7DA] dark:bg-[#2A241E] hover:bg-[#E4D9C8] dark:hover:bg-[#362E27] border border-[#DFD5C7] dark:border-[#3A312A] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70]" />
                      <span>
                        {language === 'bn' ? 'ডিপ-ডাইভ কেস স্টাডি' : 'Explore Case Study'}
                      </span>
                    </button>

                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#438A60]/15 text-[#2E6B47] dark:text-[#6EE7B7] border border-[#438A60]/30 text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <span>{language === 'bn' ? 'লাইভ সাইট' : 'Live Demo'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gk-cut-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors whitespace-nowrap"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>{t.projectsSection.modalViewSource}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
            </div>
          )}
        </>
      )}

      {/* Future Projects & Planned Roadmap (Strictly separated from Completed & Live builds) */}
      {activeRoadmapItems.length > 0 && (
        <section
          aria-labelledby="roadmap-heading"
          className="paper-card rounded-2xl p-6 space-y-4 border border-dashed border-[#D8CBB8] dark:border-[#3A312A]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5">
            <div>
              <span className="text-[10.5px] font-mono font-bold uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                {language === 'bn' ? 'ভবিষ্যৎ পরিকল্পনা · রোডম্যাপ' : 'FUTURE PROJECTS & ROADMAP'}
              </span>
              <h2
                id="roadmap-heading"
                className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]"
              >
                {language === 'bn'
                  ? 'পরিকল্পিত প্রজেক্ট (এখনো বাস্তবায়িত হয়নি)'
                  : 'Planned Ideas (Not Yet Implemented)'}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-[#6E452F] dark:text-[#D89D70] text-xs font-bold">
              {activeRoadmapItems.length} {language === 'bn' ? 'টি পরিকল্পিত' : 'Planned'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeRoadmapItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl p-4 bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase">
                    <span className="text-[#6E452F] dark:text-[#D89D70]">{item.category}</span>
                    <span className="px-2 py-0.5 rounded bg-[#E6DDD0] dark:bg-[#2E2721] text-[#5A534A] dark:text-[#C8BEB3]">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E2D9C8] dark:border-[#342C25] text-[10px] font-mono text-[#5C554E] dark:text-[#A89F94]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ProjectCaseStudyDrawer
        project={selectedProject}
        allProjects={filteredProjects}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(proj) => setSelectedProject(proj)}
      />
    </div>
  );
};
