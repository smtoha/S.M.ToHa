import React, { useState } from 'react';
import { ProjectStat } from './live-stars';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Star,
  X,
  CheckCircle2,
  Layers,
  LayoutGrid,
  Columns3,
  Cpu,
} from 'lucide-react';
import { Project } from '../types/project';
import { projects } from '../lib/site-data';
import { useLanguage } from '../context/language-context';
import {
  InteractiveProjectDeck,
  ProjectArchitecturePlate,
  getProjectVisualMeta,
} from './project-visuals';
import { ProjectCaseStudyDrawer } from './project-case-study-drawer';

export const ProjectGrid: React.FC = () => {
  const [viewMode, setViewMode] = useState<'showcase' | 'bento'>('showcase');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { t, language } = useLanguage();

  const categories = ['All', 'Web', 'AI', 'IoT', 'Systems'];

  // The home page leads with the featured projects; a category filter shows everything in it
  const filteredProjects =
    selectedCategory === 'All'
      ? projects.filter((p) => p.featured)
      : projects.filter((p) => p.category === selectedCategory);

  const handleImageError = (projectId: string) => {
    setFailedImages((prev) => ({ ...prev, [projectId]: true }));
  };

  const selectedProjectTranslation = selectedProject
    ? t.projectsSection.items[selectedProject.id]
    : undefined;
  const selectedMeta = selectedProject
    ? getProjectVisualMeta(selectedProject.id)
    : undefined;

  return (
    <section id="projects" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-5">
      {/* Section Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded-md bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-[11px] font-mono font-extrabold tracking-wider tabular-nums">
            01
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[19px] sm:text-[22px] font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
                {t.projectsSection.title}
              </h2>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFE7DA] dark:bg-[#25201B] text-[10.5px] font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                {filteredProjects.length} {language === 'bn' ? 'সিস্টেম' : 'SYSTEMS'}
              </span>
            </div>
          </div>
        </div>

        {/* Controls: Category Filter Pills + View Switcher (Interactive Deck vs Bento Grid) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAE2D6]/85 dark:bg-[#241F1B] border border-[#DFD5C7] dark:border-[#342C25]"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#171512] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-2xs'
                    : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {t.projectsSection.categories[cat] || cat}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Switch project display layout"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAE2D6]/85 dark:bg-[#241F1B] border border-[#DFD5C7] dark:border-[#342C25]"
          >
            <button
              type="button"
              onClick={() => setViewMode('showcase')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === 'showcase'
                  ? 'bg-[#FBF7F0] dark:bg-[#38302A] text-[#171512] dark:text-[#F5EFE6] shadow-2xs'
                  : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ইন্টারঅ্যাক্টিভ ডেক' : 'Interactive Deck'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bento')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === 'bento'
                  ? 'bg-[#FBF7F0] dark:bg-[#38302A] text-[#171512] dark:text-[#F5EFE6] shadow-2xs'
                  : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'বেন্তো গ্রিড' : 'Bento Spotlight'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODE 1: GiKPiK-Inspired Interactive Expanding Deck + Quick Architectural Strip */}
      {viewMode === 'showcase' && (
        <div className="space-y-4">
          <InteractiveProjectDeck
            items={filteredProjects}
            onSelectProject={(project) => setSelectedProject(project)}
            failedImages={failedImages}
            onImageError={handleImageError}
          />

          {/* Compact Quick-Jump Project Strip Below the Expanding Deck */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {filteredProjects.slice(0, 3).map((project, idx) => {
              const meta = getProjectVisualMeta(project.id, idx);
              const localized = t.projectsSection.items[project.id];
              return (
                <motion.div
                  key={`strip-${project.id}`}
                  initial={{
                    opacity: 0,
                    y: prefersReducedMotion ? 0 : 12,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.4,
                    delay: prefersReducedMotion ? 0 : idx * 0.06,
                  }}
                  onClick={() => setSelectedProject(project)}
                  className="paper-card paper-card-hover xp-card-chamfer rounded-xl p-3.5 flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 font-mono font-extrabold text-xs border border-[#DFD5C7] dark:border-[#3A312A] bg-[#F4EEE5] dark:bg-[#25201B] text-[#6E452F] dark:text-[#D89D70]">
                      <span>{meta.indexNum}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] truncate group-hover:text-[#6E452F] dark:group-hover:text-[#D89D70] transition-colors">
                          {project.name}
                        </h3>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#EFE7DA] dark:bg-[#2A241E] text-[#6E452F] dark:text-[#D89D70] shrink-0">
                          {meta.metricValue}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5C554E] dark:text-[#A89F94] truncate">
                        {localized?.description || project.description}
                      </p>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-[#F2ECE1] dark:bg-[#2A241E] group-hover:bg-[#171512] dark:group-hover:bg-[#D89D70] text-[#171512] dark:text-[#F5EFE6] group-hover:text-[#FBF7F0] dark:group-hover:text-[#171512] flex items-center justify-center transition-colors shrink-0"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: Editorial Bento Spotlight Grid with Live SVG Schematic Hover & Metrics */}
      {viewMode === 'bento' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
          {filteredProjects.map((project, idx) => {
            const localizedProject = t.projectsSection.items[project.id];
            const meta = getProjectVisualMeta(project.id, idx);
            const isSpotlight = idx === 0 || idx === 3;
            const colSpanClass = isSpotlight
              ? 'lg:col-span-7'
              : 'lg:col-span-5';
            const isHovered = hoveredCardId === project.id;

            return (
              <motion.article
                key={project.id}
                onMouseEnter={() => setHoveredCardId(project.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                initial={{
                  opacity: 0,
                  scale: prefersReducedMotion ? 1 : 0.96,
                  y: prefersReducedMotion ? 0 : 18,
                }}
                whileInView={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                viewport={{
                  once: false,
                  amount: 0.15,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.48,
                  delay: prefersReducedMotion ? 0 : (idx % 3) * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`${colSpanClass} paper-card paper-card-hover xp-card-chamfer rounded-2xl overflow-hidden flex flex-col justify-between group relative`}
              >
                <div>
                  {/* Top Visual Header: Interactive Split / Hover Blueprint Preview */}
                  <div
                    onClick={() => setSelectedProject(project)}
                    className="relative h-[196px] w-full bg-[#F3ECE0] dark:bg-[#171411] overflow-hidden cursor-pointer border-b border-[#E5DDD0] dark:border-[#2C2621]"
                  >
                    {isSpotlight || isHovered || failedImages[project.id] ? (
                      <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
                        <div className="sm:col-span-7 h-full">
                          <ProjectArchitecturePlate
                            projectId={project.id}
                            accent={meta.accent}
                            className="h-full border-0 rounded-none"
                          />
                        </div>
                        <div className="hidden sm:block sm:col-span-5 relative h-full overflow-hidden border-l border-[#DFD5C7] dark:border-[#2E2721]">
                          {!failedImages[project.id] ? (
                            <img
                              src={project.image}
                              alt={`${project.name} screenshot preview`}
                              referrerPolicy="no-referrer"
                              onError={() => handleImageError(project.id)}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#EFE7DA] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] p-3 text-xs font-mono">
                              {project.name}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#171512]/65 via-transparent to-transparent" />
                        </div>
                      </div>
                    ) : (
                      <>
                        <img
                          src={project.image}
                          alt={`${project.name} screenshot preview`}
                          width={680}
                          height={220}
                          referrerPolicy="no-referrer"
                          onError={() => handleImageError(project.id)}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171512]/70 via-[#171512]/15 to-transparent" />
                      </>
                    )}

                    {/* Floating Top-Left Index & Category Pill */}
                    <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[10.5px] font-mono font-extrabold tabular-nums bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]">
                        {meta.indexNum}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FBF7F0]/90 dark:bg-[#1B1815]/90 text-[#171512] dark:text-[#F5EFE6] border border-[#DFD5C7] dark:border-[#342C25] text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs">
                        {t.projectsSection.categories[project.category] || project.category}
                      </span>
                    </div>

                    {/* Floating Top-Right Stars Badge */}
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FBF7F0]/90 dark:bg-[#1B1815]/90 border border-[#DFD5C7] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] text-[10.5px] font-mono font-bold inline-flex items-center gap-1 tabular-nums">
                        <ProjectStat project={project} iconClassName="w-3 h-3 text-[#B86B35] dark:text-[#D89D70] fill-[#B86B35] dark:fill-[#D89D70]" />
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                        {language === 'bn' ? meta.archTagBn : meta.archTag}
                      </span>
                      <span className="text-[10.5px] font-mono font-extrabold px-2 py-0.5 rounded border border-[#DFD5C7] dark:border-[#38302A] bg-[#F4EEE5] dark:bg-[#25201B] text-[#6E452F] dark:text-[#D89D70]">
                        {meta.metricValue} ·{' '}
                        {language === 'bn' ? meta.metricLabelBn : meta.metricLabel}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] leading-snug mb-1">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-left hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors cursor-pointer"
                      >
                        {project.name}
                      </button>
                    </h3>

                    <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed line-clamp-2">
                      {localizedProject?.description || project.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Tech Stack Tags + Inspect CTA */}
                <div className="px-4 sm:px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-[#ECE4D8] dark:border-[#28221D]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-md bg-[#F2ECE1] dark:bg-[#2A241E] text-[#3F3933] dark:text-[#D8CFC3] text-[10.5px] font-semibold whitespace-nowrap shrink-0"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.name} GitHub repository`}
                      className="w-7 h-7 rounded-full bg-[#F2ECE1] dark:bg-[#2A241E] hover:bg-[#171512] dark:hover:bg-[#D89D70] text-[#171512] dark:text-[#F5EFE6] hover:text-[#FBF7F0] dark:hover:text-[#171512] flex items-center justify-center transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                    </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`Inspect ${project.name} project details`}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-[11px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <span>{language === 'bn' ? 'বিস্তারিত' : 'Case Study'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Interactive Project Case-Study Deep-Dive Drawer & Architecture Explorer */}
      <ProjectCaseStudyDrawer
        project={selectedProject}
        allProjects={filteredProjects}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(proj) => setSelectedProject(proj)}
      />
    </section>
  );
};
