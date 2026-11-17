import React, { useState, useEffect } from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { siteMetadata } from '../lib/site-data';

export interface SocialPlatformMetric {
  id: 'github' | 'linkedin' | 'twitter';
  label: string;
  url: string;
  followers: number;
  formattedFollowers: string;
}

const DEFAULT_SOCIAL_METRICS: SocialPlatformMetric[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: siteMetadata.githubUrl,
    followers: 0,
    formattedFollowers: '',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: siteMetadata.linkedinUrl,
    followers: 0,
    formattedFollowers: '',
  },
  {
    id: 'twitter',
    label: 'Twitter',
    url: siteMetadata.twitterUrl,
    followers: 0,
    formattedFollowers: '',
  },
];

interface SocialBarProps {
  variant?: 'footer' | 'header';
}

export const SocialBar: React.FC<SocialBarProps> = ({ variant = 'footer' }) => {
  const [metrics, setMetrics] = useState<SocialPlatformMetric[]>(
    DEFAULT_SOCIAL_METRICS
  );

  useEffect(() => {
    let active = true;
    fetch('/api/socials')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.socials)) {
          setMetrics(data.socials);
        }
      })
      .catch(() => {
        // Keep the plain links (no follower counts) when the API is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const renderIcon = (id: SocialPlatformMetric['id']) => {
    switch (id) {
      case 'github':
        return <Github className="w-3.5 h-3.5 shrink-0" />;
      case 'linkedin':
        return <Linkedin className="w-3.5 h-3.5 shrink-0" />;
      case 'twitter':
        return (
          <svg
            className="w-3.5 h-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        );
    }
  };

  if (variant === 'header') {
    return (
      <div
        aria-label="Social Links Bar"
        className="hidden xl:flex items-center gap-3 text-[11px] text-[#5A534A] dark:text-[#A89F94]"
      >
        {metrics.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              item.formattedFollowers
                ? `${item.label} (${item.formattedFollowers} followers)`
                : `${item.label} profile`
            }
            className="inline-flex items-center gap-1.5 hover:text-[#171512] dark:hover:text-[#F5EFE6] transition-colors whitespace-nowrap"
          >
            {renderIcon(item.id)}
            <span className="font-semibold tabular-nums">
              {item.formattedFollowers || item.label}
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-label="Social Links and Follower Counts"
      className="flex flex-wrap items-center justify-center gap-3 text-[#D6CEC2]"
    >
      {metrics.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            item.formattedFollowers
              ? `${item.label} profile — ${item.formattedFollowers} followers`
              : `${item.label} profile`
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1F1B18] border border-[#2E2721] hover:border-[#BD875D]/60 hover:text-white transition-colors text-[11px]"
        >
          <span className="text-[#BD875D]">{renderIcon(item.id)}</span>
          <span className="font-medium text-[#E5DCD0]">{item.label}</span>
          {item.formattedFollowers && (
            <>
              <span className="text-[#6E655C]" aria-hidden="true">
                ·
              </span>
              <span className="font-bold text-white tabular-nums">
                {item.formattedFollowers}
              </span>
            </>
          )}
        </a>
      ))}

      <a
        href={`mailto:${siteMetadata.email}`}
        aria-label="Direct email link"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1F1B18] border border-[#2E2721] hover:border-[#BD875D]/60 hover:text-white transition-colors text-[11px]"
      >
        <Mail className="w-3.5 h-3.5 text-[#BD875D] shrink-0" />
        <span className="font-medium text-[#E5DCD0]">Email</span>
      </a>
    </div>
  );
};
