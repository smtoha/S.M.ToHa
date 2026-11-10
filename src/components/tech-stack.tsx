import React, { useState } from 'react';
import { skillItems } from '../lib/site-data';
import { SectionHeading } from './section-heading';
import { useLanguage } from '../context/language-context';

export const MonochromeTechIcon: React.FC<{ iconKey: string }> = ({ iconKey }) => {
  switch (iconKey) {
    case 'react':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="1.8" fill="currentColor" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'ts':
      return (
        <span className="font-mono font-extrabold text-[10px] tracking-tighter leading-none">
          TS
        </span>
      );
    case 'js':
      return (
        <span className="font-mono font-extrabold text-[10px] tracking-tighter leading-none">
          JS
        </span>
      );
    case 'python':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11.9 2.5C8.2 2.5 8.5 4.1 8.5 4.1V6H12.2V6.7H6.8C6.8 6.7 4.2 6.4 4.2 10.2C4.2 14 6.4 13.8 6.4 13.8H7.8V11.9C7.8 11.9 7.7 9.7 10 9.7H14C14 9.7 16 9.7 16 7.7V4.5C16 4.5 16.2 2.5 11.9 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.1 21.5C15.8 21.5 15.5 19.9 15.5 19.9V18H11.8V17.3H17.2C17.2 17.3 19.8 17.6 19.8 13.8C19.8 10 17.6 10.2 17.6 10.2H16.2V12.1C16.2 12.1 16.3 14.3 14 14.3H10C10 14.3 8 14.3 8 16.3V19.5C8 19.5 7.8 21.5 12.1 21.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'esp32':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x="9.5"
            y="9.5"
            width="5"
            height="5"
            rx="0.8"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M9 3V6M15 3V6M9 18V21M15 18V21M3 9H6M3 15H6M18 9H21M18 15H21"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'nextjs':
      return (
        <span className="font-mono font-black text-[11px] leading-none">N</span>
      );
    case 'nodejs':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 9.5V14.5L14.5 12"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mongodb':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5C12 2.5 7.2 7.4 7.2 13.1C7.2 17.2 10.2 20 12 21.5C13.8 20 16.8 17.2 16.8 13.1C16.8 7.4 12 2.5 12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 6V20.5" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'mysql':
    case 'postgres':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="3" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M5 6V12C5 13.66 8.13 15 12 15C15.87 15 19 13.66 19 12V6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M5 12V18C5 19.66 8.13 21 12 21C15.87 21 19 19.66 19 18V12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'git':
      return (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="7" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7 9.2V14.8M9.2 7.5L14.8 10.8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'laravel':
      return (
        <span className="font-mono font-extrabold text-[10.5px] leading-none">L</span>
      );
    case 'php':
      return (
        <span className="font-mono font-bold italic text-[9.5px] leading-none">php</span>
      );
    default:
      return (
        <span className="font-mono font-bold text-[9.5px] uppercase leading-none">
          {iconKey.slice(0, 2)}
        </span>
      );
  }
};

export const TechStack: React.FC = () => {
  const [showAllSkills, setShowAllSkills] = useState(false);
  const { t } = useLanguage();

  const displayedSkills = showAllSkills
    ? skillItems
    : skillItems.filter((s) => s.featured);

  return (
    <section aria-label="Technical Toolkit" className="w-full">
      <SectionHeading
        number="04"
        title={t.middleSection.toolkitTitle}
        actionLabel={showAllSkills ? t.middleSection.showCore : t.middleSection.viewAll}
        onActionClick={() => setShowAllSkills((prev) => !prev)}
      />

      <div className="flex flex-wrap gap-2 pt-1">
        {displayedSkills.map((skill) => (
          <div
            key={skill.name}
            className="paper-card rounded-xl px-2.5 py-2 flex items-center gap-2 flex-[1_1_calc(33.333%-0.5rem)] sm:flex-[1_1_calc(30%-0.5rem)] min-w-[104px] bg-[#FBF7F0]/90 dark:bg-[#1B1815]/90 border border-[#E5DDD0] dark:border-[#2C2621] text-[#2B2620] dark:text-[#E5DCD0] hover:border-[#6E452F]/45 dark:hover:border-[#D89D70]/45 transition-all group"
          >
            <div className="w-6 h-6 rounded-lg bg-[#EFE8DC] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#4E4841] dark:text-[#B8AFA4] group-hover:text-[#171512] dark:group-hover:text-[#F5EFE6] flex items-center justify-center shrink-0 transition-colors">
              <MonochromeTechIcon iconKey={skill.iconKey} />
            </div>
            <span className="text-[11px] font-semibold text-[#2B2620] dark:text-[#E5DCD0] group-hover:text-[#171512] dark:group-hover:text-[#F5EFE6] whitespace-nowrap truncate transition-colors">
              {skill.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
