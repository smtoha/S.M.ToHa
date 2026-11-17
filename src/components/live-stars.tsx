import React, { useSyncExternalStore } from 'react';
import { Lock, Star, Users } from 'lucide-react';
import { useLanguage } from '../context/language-context';
import { Project } from '../types/project';
import { fetchGitHubActivity } from '../lib/github';
import { projectRepoKey } from '../lib/github-live';

/**
 * Tiny shared store of live star counts (lower-cased "owner/name" -> stars) so every project
 * card shows the current number from GitHub instead of the value saved in the CMS.
 */
let liveStars: Record<string, number> = {};
let started = false;
const listeners = new Set<() => void>();

const REFRESH_MS = 5 * 60 * 1000;

async function refreshLiveStars(): Promise<void> {
  const payload = await fetchGitHubActivity();
  if (payload.source !== 'live' || !payload.repoStars) return;
  liveStars = payload.repoStars;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!started && typeof window !== 'undefined') {
    started = true;
    void refreshLiveStars();
    window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshLiveStars();
    }, REFRESH_MS);
  }
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => liveStars;

/** Current star count for a project: live from GitHub when known, otherwise the saved value. */
export function useLiveStarCount(project: Pick<Project, 'repoUrl' | 'stars' | 'githubRepo'>): number {
  const stars = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const key = projectRepoKey(project);
  return key && typeof stars[key] === 'number' ? stars[key] : project.stars;
}

export const LiveStars: React.FC<{ project: Pick<Project, 'repoUrl' | 'stars' | 'githubRepo'> }> = ({
  project,
}) => <>{useLiveStarCount(project)}</>;

/**
 * The small stat shown on project cards: the live star count for public repositories,
 * or a "Private" / "Team" marker for projects without a public source link (a star count
 * would be meaningless there).
 */
export const ProjectStat: React.FC<{
  project: Pick<Project, 'repoUrl' | 'stars' | 'githubRepo' | 'status'>;
  iconClassName?: string;
  suffix?: string;
}> = ({ project, iconClassName = 'w-3 h-3', suffix }) => {
  const stars = useLiveStarCount(project);
  const { language } = useLanguage();

  if (!project.repoUrl) {
    const plainIcon = iconClassName
      .split(' ')
      .filter((cls) => !cls.includes('fill-'))
      .join(' ');
    const isTeam = project.status === 'Team Project';
    const Icon = isTeam ? Users : Lock;
    const label = isTeam
      ? language === 'bn'
        ? 'টিম'
        : 'Team'
      : language === 'bn'
        ? 'প্রাইভেট'
        : 'Private';
    return (
      <>
        <Icon className={plainIcon} />
        <span>{label}</span>
      </>
    );
  }

  return (
    <>
      <Star className={iconClassName} />
      <span>
        {stars}
        {suffix ? ` ${stars === 1 && suffix === 'stars' ? 'star' : suffix}` : ''}
      </span>
    </>
  );
};
