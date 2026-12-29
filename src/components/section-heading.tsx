import React from 'react';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  number: string;
  title: string;
  actionLabel?: string;
  actionHref?: string;
  onActionClick?: () => void;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  number,
  title,
  actionLabel,
  actionHref,
  onActionClick,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3.5">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[11px] font-bold tracking-wider text-[#B86B35] dark:text-[#D89D70] tabular-nums">
          {number}
        </span>
        <span
          className="text-[#D5C7B4] dark:text-[#443B34] text-xs select-none"
          aria-hidden="true"
        >
          |
        </span>
        <h2 className="text-[18px] sm:text-[20px] font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
          {title}
        </h2>
      </div>

      {actionLabel &&
        (actionHref ? (
          <a
            href={actionHref}
            target={actionHref.startsWith('http') ? '_blank' : undefined}
            rel={actionHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B352E] dark:text-[#C8BEB3] hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        ) : (
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B352E] dark:text-[#C8BEB3] hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ))}
    </div>
  );
};
