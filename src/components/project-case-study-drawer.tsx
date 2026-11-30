import React, { useState, useEffect } from 'react';
import { ProjectStat } from './live-stars';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Layers,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import { Project, ProjectArchitectureNode } from '../types/project';
import { useLanguage } from '../context/language-context';
import { getProjectVisualMeta, ProjectArchitecturePlate } from './project-visuals';
import { getProjectCaseStudy } from '../lib/case-study-data';
import { trackPortfolioEvent } from '../lib/analytics-store';

interface ProjectCaseStudyDrawerProps {
  project: Project | null;
  allProjects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

export const ProjectCaseStudyDrawer: React.FC<ProjectCaseStudyDrawerProps> = ({
  project,
  allProjects,
  onClose,
  onSelectProject,
}) => {
  const { t, language } = useLanguage();
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number>(0);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!project) return;
    setSelectedNodeIndex(0);
    setImageFailed(false);
    trackPortfolioEvent({
      type: 'case_study_open',
      targetId: project.id,
      label: project.name,
      detail: 'Opened Case Study Deep-Dive Drawer',
    });
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && allProjects.length > 1) {
        e.preventDefault();
        const idx = allProjects.findIndex((p) => p.id === project.id);
        const nextIdx = (idx + 1) % allProjects.length;
        onSelectProject(allProjects[nextIdx]);
      } else if (e.key === 'ArrowLeft' && allProjects.length > 1) {
        e.preventDefault();
        const idx = allProjects.findIndex((p) => p.id === project.id);
        const prevIdx = (idx - 1 + allProjects.length) % allProjects.length;
        onSelectProject(allProjects[prevIdx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, allProjects, onClose, onSelectProject]);

  if (!project) return null;

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects.length > 1
      ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1 ? allProjects[(currentIdx + 1) % allProjects.length] : null;

  const meta = getProjectVisualMeta(project.id, currentIdx >= 0 ? currentIdx : 0);
  const localized = t.projectsSection.items[project.id];
  const caseStudy = getProjectCaseStudy(project);
  const nodes: ProjectArchitectureNode[] = caseStudy.architectureNodes;
  const activeNode: ProjectArchitectureNode =
    nodes[selectedNodeIndex] || nodes[0] || {
      id: 'default-node',
      stage: '01 · CORE',
      title: project.name,
      protocol: project.language,
      metric: meta.metricValue,
      description: project.longDescription,
    };

  const handleInspectNode = (idx: number, node: ProjectArchitectureNode) => {
    setSelectedNodeIndex(idx);
    trackPortfolioEvent({
      type: 'arch_node_inspect',
      targetId: project.id,
      label: `${project.name} — ${node.title}`,
      detail: `Inspected ${node.stage}`,
    });
  };

  const handleRepoClick = (urlType: 'Repository' | 'Live Demo') => {
    trackPortfolioEvent({
      type: 'repo_click',
      targetId: project.id,
      label: `${project.name} (${urlType})`,
      detail: `Clicked outbound ${urlType} link`,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#171512]/70 backdrop-blur-xs transition-opacity"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FBF7F0] dark:bg-[#161310] text-[#171512] dark:text-[#F5EFE6] border-l border-[#DFD5C7] dark:border-[#342C25] h-full overflow-y-auto shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Monograph Header Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#FBF7F0]/95 dark:bg-[#161310]/95 border-b border-[#E5DDD0] dark:border-[#2C2621] backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ABA0] font-mono">
            <span className="font-extrabold text-[#171512] dark:text-[#D89D70] tabular-nums">
              {meta.indexNum}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.projectsSection.categories[project.category] || project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.language}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">
              {localized?.statusLabel || project.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {prevProject && (
              <button
                type="button"
                onClick={() => onSelectProject(prevProject)}
                aria-label={`Previous project: ${prevProject.name}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#241F1B] hover:bg-[#E4D9C8] dark:hover:bg-[#302923] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-semibold text-[#171512] dark:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {language === 'bn' ? 'পূর্ববর্তী' : 'Prev'}
                </span>
              </button>
            )}
            {nextProject && (
              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                aria-label={`Next project: ${nextProject.name}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#241F1B] hover:bg-[#E4D9C8] dark:hover:bg-[#302923] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-semibold text-[#171512] dark:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="hidden sm:inline">
                  {language === 'bn' ? 'পরবর্তী' : 'Next'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study drawer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'বন্ধ করুন' : 'Close'}</span>
            </button>
          </div>
        </div>

        {/* Main Case-Study Body */}
        <div className="p-5 sm:p-8 space-y-8">
          {/* 1. Title, Unboxed Metadata & Primary Summary */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E452F] dark:text-[#D89D70] font-mono">
              <span>{language === 'bn' ? meta.archTagBn : meta.archTag}</span>
              <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                <ProjectStat project={project} iconClassName="w-3.5 h-3.5 fill-current" suffix={t.projectsSection.starsSuffix} /> · {meta.metricValue}{' '}
                {language === 'bn' ? meta.metricLabelBn : meta.metricLabel}
              </span>
            </div>

            <h2
              id="case-study-drawer-title"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6] text-balance"
            >
              {project.name}
            </h2>

            <p className="text-sm sm:text-base text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed max-w-3xl">
              {localized?.longDescription || project.longDescription}
            </p>

            {/* Unboxed Technology Stack & Role Metadata Row */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs font-mono text-[#5C554E] dark:text-[#A89F94]">
              <span className="font-bold text-[#171512] dark:text-[#F5EFE6]">Stack:</span>
              {project.tags.map((tag, idx) => (
                <React.Fragment key={tag}>
                  <span>{tag}</span>
                  {idx < project.tags.length - 1 && <span aria-hidden="true">·</span>}
                </React.Fragment>
              ))}
            </div>

            {(project.lifecycleStatus ||
              project.collaborationType ||
              project.role ||
              project.developmentPeriod ||
              (project.teamMembers && project.teamMembers.length > 0)) && (
              <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {project.lifecycleStatus && (
                  <div className="p-3 rounded-xl bg-[#F4EEE5]/80 dark:bg-[#1E1A16] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                      {language === 'bn' ? 'প্রজেক্ট অবস্থা' : 'Status'}
                    </div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-0.5">
                      {project.lifecycleStatus}
                    </div>
                  </div>
                )}
                {project.collaborationType && (
                  <div className="p-3 rounded-xl bg-[#F4EEE5]/80 dark:bg-[#1E1A16] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                      {language === 'bn' ? 'ধরণ' : 'Scope'}
                    </div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-0.5">
                      {project.collaborationType} Project
                    </div>
                  </div>
                )}
                {project.role && (
                  <div className="p-3 rounded-xl bg-[#F4EEE5]/80 dark:bg-[#1E1A16] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                      {language === 'bn' ? 'আমার ভূমিকা' : 'My Role'}
                    </div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-0.5">
                      {project.role}
                    </div>
                  </div>
                )}
                {project.developmentPeriod && (
                  <div className="p-3 rounded-xl bg-[#F4EEE5]/80 dark:bg-[#1E1A16] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                      {language === 'bn' ? 'সময়কাল' : 'Period'}
                    </div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-0.5">
                      {project.developmentPeriod}
                    </div>
                  </div>
                )}
              </div>
            )}

            {((project.contributions && project.contributions.length > 0) ||
              (project.teamMembers && project.teamMembers.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {project.contributions && project.contributions.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#1C1815] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mb-1.5">
                      {language === 'bn' ? 'ব্যক্তিগত অবদান' : 'Individual Contributions'}
                    </div>
                    <ul className="space-y-1">
                      {project.contributions.map((c) => (
                        <li
                          key={c}
                          className="flex items-start gap-2 text-xs text-[#3E3933] dark:text-[#D6CCC0]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#438A60] shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {project.teamMembers && project.teamMembers.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#1C1815] border border-[#E5DDD0] dark:border-[#2E2721]">
                    <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mb-1.5">
                      {language === 'bn' ? 'টিম সদস্যবৃন্দ' : 'Team Members'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.teamMembers.map((m) => (
                        <span
                          key={m.name}
                          className="px-2.5 py-1 rounded-lg bg-[#FBF7F0] dark:bg-[#241F1B] border border-[#DFD5C7] dark:border-[#342C25] text-[11px] font-semibold text-[#171512] dark:text-[#F5EFE6]"
                        >
                          {m.name}
                          {m.role ? ` · ${m.role}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Dual Visual Split: Domain Blueprint Plate + Live Interface Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl overflow-hidden border border-[#DFD5C7] dark:border-[#342C25] bg-[#F3ECE0] dark:bg-[#1B1815]">
            <div className="md:col-span-7">
              <ProjectArchitecturePlate
                projectId={project.id}
                accent={meta.accent}
                className="border-0 rounded-none h-full"
              />
            </div>
            <div className="md:col-span-5 relative min-h-[190px] border-t md:border-t-0 md:border-l border-[#DFD5C7] dark:border-[#2E2721] overflow-hidden bg-[#191614]">
              {!imageFailed ? (
                <img
                  src={project.image}
                  alt={`${project.name} interface preview`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EFE7DA] dark:bg-[#1F1A16]">
                  <Layers className="w-6 h-6 text-[#B86B35] dark:text-[#D89D70] mb-2" />
                  <span className="text-xs font-mono font-bold text-[#171512] dark:text-[#F5EFE6]">
                    {project.name}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#171512]/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-[#F5EFE6]">
                <span>{meta.latencyOrStat}</span>
                <span className="font-bold text-[#D89D70]">{meta.metricValue}</span>
              </div>
            </div>
          </div>

          {/* 3. Interactive 4-Stage System Architecture Diagram & Node Inspector */}
          <div className="rounded-2xl border border-[#DFD5C7] dark:border-[#342C25] bg-[#F4EEE5]/75 dark:bg-[#1C1815] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D8C8] dark:border-[#2E2721] pb-3.5">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                  01. {language === 'bn' ? 'ইন্টারঅ্যাক্টিভ সিস্টেম আর্কিটেকচার' : 'Interactive System Architecture Explorer'}
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {language === 'bn'
                    ? 'যেকোনো সাবসিস্টেম নোডে ক্লিক করে প্রোটোকল ও টেলিমেট্রি দেখুন'
                    : 'Click any pipeline stage to inspect runtime protocols & telemetry'}
                </h3>
              </div>
              <span className="text-xs font-mono text-[#5C554E] dark:text-[#A89F94] tabular-nums">
                Stage {selectedNodeIndex + 1} of {nodes.length}
              </span>
            </div>

            {/* Interactive SVG Data-Flow Connector Schematic */}
            <div className="hidden sm:block px-2">
              <svg
                viewBox="0 0 720 44"
                className="w-full h-11 overflow-visible"
                aria-hidden="true"
              >
                {[0, 1, 2].map((connIdx) => {
                  const x1 = 90 + connIdx * 180;
                  const x2 = 90 + (connIdx + 1) * 180;
                  const isActivePath = connIdx <= selectedNodeIndex;
                  return (
                    <g key={connIdx}>
                      <line
                        x1={x1}
                        y1={22}
                        x2={x2}
                        y2={22}
                        stroke={isActivePath ? meta.accent : 'rgba(140, 130, 119, 0.35)'}
                        strokeWidth={isActivePath ? '2.5' : '1.5'}
                        strokeDasharray={isActivePath ? undefined : '4 4'}
                      />
                    </g>
                  );
                })}
                {nodes.map((node, idx) => {
                  const cx = 90 + idx * 180;
                  const isSelected = idx === selectedNodeIndex;
                  return (
                    <g
                      key={node.id}
                      onClick={() => handleInspectNode(idx, node)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={22}
                        r={isSelected ? 15 : 11}
                        fill={isSelected ? meta.accent : '#FBF7F0'}
                        stroke={meta.accent}
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y={26}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                        fill={isSelected ? '#FBF7F0' : '#171512'}
                      >
                        0{idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 4 Clickable Pipeline Stage Buttons */}
            <div
              role="tablist"
              aria-label="System architecture pipeline stages"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              {nodes.map((node, idx) => {
                const isSelected = idx === selectedNodeIndex;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleInspectNode(idx, node)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#191614] dark:bg-[#D89D70] border-[#191614] dark:border-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-md'
                        : 'bg-[#FBF7F0] dark:bg-[#241F1B] border-[#DFD5C7] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] hover:border-[#6E452F] dark:hover:border-[#D89D70]'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-[10px] font-mono font-bold tracking-wider mb-1 ${
                          isSelected
                            ? 'text-[#D89D70] dark:text-[#171512]/80'
                            : 'text-[#6E452F] dark:text-[#D89D70]'
                        }`}
                      >
                        {node.stage}
                      </div>
                      <div className="text-xs font-extrabold leading-snug">{node.title}</div>
                    </div>
                    <div
                      className={`text-[10.5px] font-mono tabular-nums pt-1 border-t ${
                        isSelected
                          ? 'border-white/15 dark:border-black/15 text-[#F5EFE6]/90 dark:text-[#171512]'
                          : 'border-[#EAE2D6] dark:border-[#342C25] text-[#5C554E] dark:text-[#A89F94]'
                      }`}
                    >
                      {node.metric}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Node Specification Inspector Panel */}
            <div
              role="tabpanel"
              className="p-4 sm:p-5 rounded-xl bg-[#FBF7F0] dark:bg-[#231E1A] border border-[#DFD5C7] dark:border-[#362E28] space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#B86B35] dark:text-[#D89D70]" />
                  <span className="text-xs font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                    {activeNode.stage}
                  </span>
                  <span aria-hidden="true" className="text-[#8C8277]">
                    ·
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {activeNode.title}
                  </h4>
                </div>
                <div className="text-xs font-mono text-[#5C554E] dark:text-[#B8AFA4] tabular-nums">
                  <span className="font-semibold text-[#171512] dark:text-[#F5EFE6]">
                    {activeNode.protocol}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-bold text-[#438A60] dark:text-[#58B37C]">
                    {activeNode.metric}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#3E3933] dark:text-[#D6CCC0] leading-relaxed">
                {activeNode.description}
              </p>
            </div>
          </div>

          {/* 4. Engineering Challenge & Architectural Trade-offs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5 rounded-2xl border border-[#E5DDD0] dark:border-[#2C2621] bg-[#F4EEE5]/60 dark:bg-[#1C1815] p-5 space-y-2.5">
              <div className="text-[11px] font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                02. {language === 'bn' ? 'প্রবলেম স্টেটমেন্ট ও চ্যালেঞ্জ' : 'Problem & Engineering Challenge'}
              </div>
              <h3 className="text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                {language === 'bn' ? 'কেন এই সিস্টেমটি তৈরি করা হয়েছে' : 'Core Bottleneck Addressed'}
              </h3>
              <p className="text-xs sm:text-sm text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed">
                {language === 'bn' ? caseStudy.challengeBn : caseStudy.challenge}
              </p>
            </div>

            <div className="md:col-span-7 rounded-2xl border border-[#E5DDD0] dark:border-[#2C2621] bg-[#F4EEE5]/60 dark:bg-[#1C1815] p-5 space-y-3">
              <div className="text-[11px] font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                03. {language === 'bn' ? 'আর্কিটেকচারাল সিদ্ধান্ত ও ট্রেড-অফ' : 'Architectural Decisions & Trade-offs'}
              </div>
              <h3 className="text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                {language === 'bn' ? 'প্রযুক্তিগত অপ্টিমাইজেশন' : 'Key System Design Choices'}
              </h3>
              <ul className="space-y-2">
                {(language === 'bn' ? caseStudy.tradeoffsBn : caseStudy.tradeoffs).map(
                  (item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#3E3933] dark:text-[#D6CCC0] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#438A60] dark:text-[#58B37C] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* 5. Quantitative Benchmarks Table: only shown when real measurements were entered */}
          {caseStudy.benchmarks.length > 0 && (
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#2C2621] bg-[#FBF7F0] dark:bg-[#1B1815] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5DDD0] dark:border-[#2C2621] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                  04. {language === 'bn' ? 'পারফরম্যান্স বেঞ্চমার্ক' : 'Quantitative System Benchmarks'}
                </div>
                <h3 className="text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {language === 'bn'
                    ? 'বেসলাইন বনাম ইঞ্জিনিয়ারড পারফরম্যান্স'
                    : 'Baseline vs. Engineered Production Telemetry'}
                </h3>
              </div>
              <Terminal className="w-4 h-4 text-[#6E452F] dark:text-[#D89D70]" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DDD0] dark:border-[#2C2621] bg-[#F4EEE5]/70 dark:bg-[#221D19] text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
                    <th className="py-3 px-5 font-bold">Metric / Subsystem</th>
                    <th className="py-3 px-4 font-bold">Prior Baseline</th>
                    <th className="py-3 px-4 font-bold">Engineered Result</th>
                    <th className="py-3 px-5 font-bold text-right">Measured Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE4D8] dark:divide-[#28221D] text-xs sm:text-[13px] tabular-nums">
                  {caseStudy.benchmarks.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F4EEE5]/40 dark:hover:bg-[#221D19]/50">
                      <td className="py-3 px-5 font-bold text-[#171512] dark:text-[#F5EFE6]">
                        {row.metric}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#716B64] dark:text-[#9E9488]">
                        {row.baseline}
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold text-[#6E452F] dark:text-[#D89D70]">
                        {row.engineered}
                      </td>
                      <td className="py-3 px-5 font-mono font-bold text-right text-[#438A60] dark:text-[#58B37C]">
                        {row.delta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="sticky bottom-0 z-30 px-5 sm:px-8 py-4 bg-[#FBF7F0]/95 dark:bg-[#161310]/95 border-t border-[#E5DDD0] dark:border-[#2C2621] backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5C554E] dark:text-[#A89F94]">
            {language === 'bn'
              ? 'কীবোর্ড শর্টকাট: প্রজেক্ট পরিবর্তনের জন্য ← / → এবং বন্ধ করতে ESC চাপুন'
              : 'Tip: Use ← / → arrow keys to cycle case studies, or ESC to close'}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {project.demoUrl && project.demoUrl !== project.repoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleRepoClick('Live Demo')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFE7DA] dark:bg-[#25201B] hover:bg-[#E4D9C8] dark:hover:bg-[#322B24] border border-[#DFD5C7] dark:border-[#342C25] text-xs font-bold text-[#171512] dark:text-[#F5EFE6] transition-colors whitespace-nowrap"
              >
                <span>{language === 'bn' ? 'লাইভ ডেমো' : 'Live Deployment'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleRepoClick('Repository')}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Github className="w-3.5 h-3.5" />
              <span>{t.projectsSection.modalViewSource}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
