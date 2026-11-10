import React from 'react';
import {
  ArrowLeft,
  BrainCircuit,
  Eye,
  ExternalLink,
  Github,
  Radio,
  Sprout,
} from 'lucide-react';
import { researchItems, siteMetadata } from '../lib/site-data';
import { LowerSplitRow } from '../components/lower-split-row';
import { useLanguage } from '../context/language-context';

interface ResearchPageProps {
  onNavigate: (pageId: string) => void;
}

export const ResearchPage: React.FC<ResearchPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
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
            {t.pages.research.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.research.title}
          </h1>
          <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 max-w-2xl">
            {t.pages.research.subtitle}
          </p>
        </div>

        <a
          href={siteMetadata.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors whitespace-nowrap"
        >
          <Github className="w-4 h-4" />
          <span>{t.lowerSection.viewOnGithub}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 4 Deep-Dive Research Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {researchItems.map((item) => {
          const localized = t.lowerSection.researchItems[item.id];
          const keywords = t.pages.research.keywords[item.id] || [];

          return (
            <article
              key={item.id}
              className="paper-card paper-card-hover rounded-2xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0">
                    {item.icon === 'nilm' && <BrainCircuit className="w-5 h-5" />}
                    {item.icon === 'agri' && <Sprout className="w-5 h-5" />}
                    {item.icon === 'vision' && <Eye className="w-5 h-5" />}
                    {item.icon === 'wireless' && <Radio className="w-5 h-5" />}
                  </div>

                  <span className="px-3 py-1 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-[#6E452F] dark:text-[#D89D70] text-xs font-bold">
                    {localized?.status || item.status}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {localized?.title || item.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] mt-1">
                    {localized?.description || item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E8E0D4] dark:border-[#2C2621]">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#5C554E] dark:text-[#A89F94] mb-1">
                    {t.pages.research.methodologyLabel}
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#3E3933] dark:text-[#C8BEB3] leading-relaxed">
                    {localized?.details || item.details}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                {keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2.5 py-1 rounded-md bg-[#F4EEE5] dark:bg-[#25201B] border border-[#E2D9C8] dark:border-[#342C25] text-[#3F3933] dark:text-[#D8CFC3] text-[10.5px] font-semibold"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Live GitHub Activity & Open-Source Telemetry */}
      <div className="-mx-4 sm:-mx-8">
        <LowerSplitRow />
      </div>
    </div>
  );
};
