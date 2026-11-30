import React from 'react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Download,
  GraduationCap,
  FlaskConical,
  Landmark,
} from 'lucide-react';
import { experienceItems, siteMetadata } from '../lib/site-data';
import { useLanguage } from '../context/language-context';

interface ExperiencePageProps {
  onNavigate: (pageId: string) => void;
}

export const ExperiencePage: React.FC<ExperiencePageProps> = ({ onNavigate }) => {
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
            {t.pages.experience.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.experience.title}
          </h1>
          <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 max-w-2xl">
            {t.pages.experience.subtitle}
          </p>
        </div>

        <a
          href={siteMetadata.cvUrl}
          download="SM-Toha-CV.pdf"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.hero.downloadCv}</span>
        </a>
      </div>

      {/* Expanded Experience & Academic Timeline Cards */}
      <div className="space-y-5">
        {experienceItems.map((item) => {
          const localized = t.middleSection.experienceItems[item.id];
          const highlights = t.pages.experience.highlights[item.id] || [];

          return (
            <article
              key={item.id}
              className="paper-card paper-card-hover rounded-2xl p-6 sm:p-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-2 border-b lg:border-b-0 lg:border-r border-[#E5DDD0] dark:border-[#2E2721] pb-4 lg:pb-0 lg:pr-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE7DA] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] text-xs font-bold tabular-nums">
                    {item.type === 'education' && <GraduationCap className="w-3.5 h-3.5" />}
                    {item.type === 'freelance' && <Briefcase className="w-3.5 h-3.5" />}
                    {item.type === 'leadership' && <Landmark className="w-3.5 h-3.5" />}
                    {item.type === 'research' && <FlaskConical className="w-3.5 h-3.5" />}
                    <span>{localized?.period || item.period}</span>
                  </div>

                  <h2 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {localized?.role || item.role}
                  </h2>

                  {(localized?.organization ?? item.organization) && (
                    <p className="text-xs font-bold text-[#6E452F] dark:text-[#D89D70]">
                      {item.organizationUrl ? (
                        <a
                          href={item.organizationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {localized?.organization ?? item.organization}
                        </a>
                      ) : (
                        localized?.organization ?? item.organization
                      )}
                    </p>
                  )}

                  <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed pt-1">
                    {localized?.description || item.description}
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                    {t.pages.experience.keyHighlightsLabel}
                  </h3>
                  <ul className="space-y-2.5">
                    {highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#3E3933] dark:text-[#D6CCC0] leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#438A60] shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 4-Step Engineering & Delivery Workflow */}
      <section className="space-y-4 pt-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.experience.workflowHeading}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1">
            {t.pages.experience.workflowSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.pages.experience.workflowSteps.map((wf) => (
            <div
              key={wf.step}
              className="paper-card rounded-2xl p-5 flex flex-col justify-between space-y-3"
            >
              <div className="text-2xl font-black text-[#B86B35] dark:text-[#D89D70] tabular-nums">
                {wf.step}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] mb-1.5">
                  {wf.title}
                </h3>
                <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
                  {wf.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
