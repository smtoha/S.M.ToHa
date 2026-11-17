import { Project, ProjectArchitectureNode, ProjectBenchmark } from '../types/project';

export interface ProjectCaseStudyContent {
  challenge: string;
  challengeBn: string;
  tradeoffs: string[];
  tradeoffsBn: string[];
  benchmarks: ProjectBenchmark[];
  architectureNodes: ProjectArchitectureNode[];
}

export const DEFAULT_CASE_STUDIES: Record<string, ProjectCaseStudyContent> = {
};

export function getProjectCaseStudy(project: Project): ProjectCaseStudyContent {
  const preset = DEFAULT_CASE_STUDIES[project.id];
  // Fallbacks for projects without a written case study (for example ones imported from
  // GitHub). They restate what the project record already says and never invent metrics.
  const stackLabels = project.tags.length > 0 ? project.tags : [project.language || 'Code'];
  const fallbackNodes: ProjectArchitectureNode[] = [
    {
      id: `${project.id}-node-1`,
      stage: '01 · OVERVIEW',
      title: project.name,
      protocol: project.category,
      metric: project.status === 'Case Study' ? 'Case study' : 'Open source',
      description: project.description,
    },
    {
      id: `${project.id}-node-2`,
      stage: '02 · STACK',
      title: 'Technology Stack',
      protocol: stackLabels.slice(0, 2).join(' · '),
      metric: project.language || stackLabels[0],
      description: `Built with ${stackLabels.join(', ')}.`,
    },
    {
      id: `${project.id}-node-3`,
      stage: '03 · BUILD',
      title: 'What Was Built',
      protocol: stackLabels[2] || stackLabels[0],
      metric: project.metricValue || project.category,
      description: project.highlights[0] || project.longDescription || project.description,
    },
    {
      id: `${project.id}-node-4`,
      stage: '04 · DELIVERY',
      title: 'Source & Delivery',
      protocol: project.repoUrl ? 'GitHub' : 'Private repository',
      metric: project.latencyOrStat || project.status,
      description:
        project.highlights[1] ||
        (project.repoUrl
          ? 'Source code is available on GitHub.'
          : 'Source is private; details are available on request.'),
    },
  ];

  // No benchmark rows unless real measurements were entered for the project.
  const fallbackBenchmarks: ProjectBenchmark[] = [];

  return {
    challenge:
      project.challenge ||
      preset?.challenge ||
      project.longDescription ||
      project.description,
    challengeBn:
      preset?.challengeBn ||
      project.challenge ||
      project.longDescription ||
      project.description,
    tradeoffs:
      project.tradeoffs && project.tradeoffs.length > 0
        ? project.tradeoffs
        : preset?.tradeoffs || project.highlights,
    tradeoffsBn: preset?.tradeoffsBn || project.highlights,
    benchmarks:
      project.benchmarks && project.benchmarks.length > 0
        ? project.benchmarks
        : preset?.benchmarks || fallbackBenchmarks,
    architectureNodes:
      project.architectureNodes && project.architectureNodes.length > 0
        ? project.architectureNodes
        : preset?.architectureNodes || fallbackNodes,
  };
}
