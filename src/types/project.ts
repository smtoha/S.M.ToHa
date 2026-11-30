export type ProjectBadgeType = 'cart' | 'spark' | 'doc' | 'iot' | 'code' | 'brain';

export type ProjectArchitectureNode = {
  id: string;
  stage: string;
  title: string;
  protocol: string;
  metric: string;
  description: string;
};

export type ProjectBenchmark = {
  metric: string;
  baseline: string;
  engineered: string;
  delta: string;
};

export type ProjectLifecycleStatus =
  | 'Completed'
  | 'Live'
  | 'In Progress'
  | 'Prototype'
  | 'Research'
  | 'Planned'
  | 'Archived';

export type ProjectCollaborationType = 'Individual' | 'Academic' | 'Company' | 'Team';

export type ProjectTeamMember = {
  name: string;
  role?: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  highlights: string[];
  /** Public source link. Empty for private repositories shown as case studies. */
  repoUrl: string;
  /** "owner/name" of the GitHub repository this project was imported from, if any. */
  githubRepo?: string;
  demoUrl?: string;
  image: string;
  tags: string[];
  category: 'Web' | 'AI' | 'IoT' | 'Systems';
  badgeType: ProjectBadgeType;
  featured: boolean;
  stars: number;
  language: string;
  status: 'Public Repository' | 'Case Study' | 'Team Project';
  lifecycleStatus?: ProjectLifecycleStatus;
  isLive?: boolean;
  collaborationType?: ProjectCollaborationType;
  role?: string;
  contributions?: string[];
  teamMembers?: ProjectTeamMember[];
  developmentPeriod?: string;
  results?: string[];
  needsConfirmation?: boolean;
  metricValue?: string;
  metricLabel?: string;
  archTag?: string;
  latencyOrStat?: string;
  challenge?: string;
  tradeoffs?: string[];
  benchmarks?: ProjectBenchmark[];
  architectureNodes?: ProjectArchitectureNode[];
};

export type ExperienceItem = {
  id: string;
  period: string;
  role: string;
  organization?: string;
  organizationUrl?: string;
  description: string;
  type: 'education' | 'freelance' | 'research' | 'leadership';
};

export type RoadmapItem = {
  id: string;
  title: string;
  description: string;
  category: 'Web' | 'AI' | 'IoT' | 'Systems';
  status: 'Planned' | 'Research';
  tags: string[];
};

export type ServiceItem = {
  id: string;
  title: string;
  description: string;
  icon: 'web' | 'automation' | 'iot' | 'ai';
  deliverables: string[];
};

export type SkillItem = {
  name: string;
  category: 'Frontend' | 'Backend' | 'Databases' | 'AI & Data' | 'Embedded & Tools';
  iconKey: string;
  featured: boolean;
};

export type ResearchItem = {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  details: string;
  status: 'Research interest' | 'In progress';
  icon: 'nilm' | 'agri' | 'vision' | 'wireless';
  featured: boolean;
};

export type PrincipleItem = {
  title: string;
  subtitle: string;
  description: string;
};
