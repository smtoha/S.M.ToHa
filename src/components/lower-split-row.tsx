import React, { useState } from 'react';
import { BrainCircuit, Sprout, Eye, Radio } from 'lucide-react';
import { researchItems, siteMetadata } from '../lib/site-data';
import { GitHubActivity } from './github-activity';
import { SectionHeading } from './section-heading';
import { useLanguage } from '../context/language-context';

export const LowerSplitRow: React.FC = () => {
  const [showAllResearch, setShowAllResearch] = useState(false);
  const [selectedResearchId, setSelectedResearchId] = useState<string | null>(null);
  const { t } = useLanguage();

  const visibleResearch = showAllResearch
    ? researchItems
    : researchItems.filter((r) => r.featured);

  const selectedResearch = researchItems.find((r) => r.id === selectedResearchId);
  const selectedResearchLocalized = selectedResearch
    ? t.lowerSection.researchItems[selectedResearch.id]
    : undefined;

  return (
    <div id="research" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-2 pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (05 | Research Interests) */}
        <section className="lg:col-span-6">
          <SectionHeading
            number="05"
            title={t.lowerSection.researchTitle}
            actionLabel={
              showAllResearch ? t.lowerSection.showFeatured : t.lowerSection.viewAll
            }
            onActionClick={() => setShowAllResearch((prev) => !prev)}
          />

          <div
            className={`grid grid-cols-1 ${
              showAllResearch ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
            } gap-3 pt-0.5`}
          >
            {visibleResearch.map((item) => {
              const isSelected = selectedResearchId === item.id;
              const localized = t.lowerSection.researchItems[item.id];
              return (
                <article
                  key={item.id}
                  onClick={() =>
                    setSelectedResearchId((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`paper-card paper-card-hover rounded-2xl p-3.5 cursor-pointer flex items-start gap-3 ${
                    isSelected ? 'ring-1 ring-[#B86B35] dark:ring-[#D89D70]' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon === 'nilm' && <BrainCircuit className="w-5 h-5" />}
                    {item.icon === 'agri' && <Sprout className="w-5 h-5" />}
                    {item.icon === 'vision' && <Eye className="w-5 h-5" />}
                    {item.icon === 'wireless' && <Radio className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[12px] font-extrabold text-[#171512] dark:text-[#F5EFE6] leading-snug mb-1">
                      {localized?.title || item.title}
                    </h3>
                    <p className="text-[10.5px] text-[#665E57] dark:text-[#A89F94] leading-[1.4]">
                      {localized?.description || item.description}
                    </p>
                    <p className="text-[10px] font-semibold text-[#B86B35] dark:text-[#D89D70] mt-1.5">
                      {localized?.status || item.status}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {selectedResearch && (
            <div className="mt-3 paper-card rounded-xl p-3.5 border border-[#B86B35]/40 dark:border-[#D89D70]/40">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {selectedResearchLocalized?.title || selectedResearch.title} —{' '}
                  {t.lowerSection.researchNoteSuffix}
                </span>
                <span className="text-[10.5px] font-semibold text-[#6E452F] dark:text-[#D89D70]">
                  {selectedResearchLocalized?.status || selectedResearch.status}
                </span>
              </div>
              <p className="text-xs text-[#4E4841] dark:text-[#C8BEB3] leading-relaxed">
                {selectedResearchLocalized?.details || selectedResearch.details}
              </p>
            </div>
          )}
        </section>

        {/* Right Column (06 | GitHub Activity) */}
        <section className="lg:col-span-6">
          <SectionHeading
            number="06"
            title={t.lowerSection.githubTitle}
            actionLabel={t.lowerSection.viewOnGithub}
            actionHref={siteMetadata.githubUrl}
          />

          <GitHubActivity />
        </section>
      </div>
    </div>
  );
};
