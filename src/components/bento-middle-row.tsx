import React, { useState } from 'react';
import {
  Monitor,
  Settings,
  Cpu,
  BarChart3,
  ChevronUp,
} from 'lucide-react';
import {
  experienceItems,
  serviceItems,
} from '../lib/site-data';
import { SectionHeading } from './section-heading';
import { TechStack } from './tech-stack';
import { useLanguage } from '../context/language-context';

export const BentoMiddleRow: React.FC = () => {
  const [showAboutDrawer, setShowAboutDrawer] = useState(false);
  const { t } = useLanguage();

  return (
    <div id="about" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3">
      {/* 3-Column Bento Grid: 02 Experience & Education | 03 What I Build | 04 Technical Toolkit */}
      <div
        id="experience"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Column 1 (02 | Experience & Education) */}
        <section className="lg:col-span-4">
          <SectionHeading
            number="02"
            title={t.middleSection.experienceTitle}
            actionLabel={
              showAboutDrawer ? t.middleSection.hideAboutBtn : t.middleSection.aboutBtn
            }
            onActionClick={() => setShowAboutDrawer((prev) => !prev)}
          />

          <div className="relative pt-1 space-y-4">
            {/* Continuous vertical timeline lines passing through the two dot columns */}
            <div
              className="pointer-events-none absolute top-2 bottom-2 left-[3px] w-[1px] bg-[#C8BCA9] dark:bg-[#383029]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-2 bottom-2 left-[103px] w-[1px] bg-[#C8BCA9] dark:bg-[#383029]"
              aria-hidden="true"
            />

            {experienceItems.map((item) => {
              const localized = t.middleSection.experienceItems[item.id];
              const period = localized?.period || item.period;
              const role = localized?.role || item.role;
              const organization = localized?.organization ?? item.organization;
              const description = localized?.description || item.description;

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-[110px_1fr] gap-3.5 items-start relative"
                >
                  {/* Left Date Column with dual vertical timeline dots matching reference */}
                  <div className="relative flex items-center justify-between pt-1">
                    <span className="w-[7px] h-[7px] rounded-full bg-[#171512] dark:bg-[#D89D70] ring-2 ring-[#F5EFE6] dark:ring-[#12100E] z-10 shrink-0" />
                    <span className="text-[11px] font-semibold text-[#5C554E] dark:text-[#B5ABA0] tabular-nums whitespace-nowrap px-1">
                      {period}
                    </span>
                    <span className="w-[7px] h-[7px] rounded-full bg-[#171512] dark:bg-[#D89D70] ring-2 ring-[#F5EFE6] dark:ring-[#12100E] z-10 shrink-0" />
                  </div>

                  {/* Right Role & Description */}
                  <div className="pb-0.5">
                    <h3 className="text-[13px] font-extrabold text-[#171512] dark:text-[#F5EFE6] leading-tight">
                      {role}
                    </h3>
                    {organization && (
                      <p className="text-[11.5px] font-semibold text-[#5C554E] dark:text-[#C8BEB3] mt-0.5">
                        {item.organizationUrl ? (
                          <a
                            href={item.organizationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6E452F] dark:text-[#D89D70] hover:underline"
                          >
                            {organization}
                          </a>
                        ) : (
                          organization
                        )}
                      </p>
                    )}
                    <p className="text-[11px] text-[#6B635B] dark:text-[#A89F94] leading-[1.45] mt-0.5">
                      {description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Column 2 (03 | What I Build) */}
        <section className="lg:col-span-4">
          <SectionHeading number="03" title={t.middleSection.whatIBuildTitle} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {serviceItems.map((service) => {
              const localizedService = t.middleSection.services[service.id];
              return (
                <div
                  key={service.id}
                  className="flex items-start gap-3 p-2.5 rounded-xl bg-[#FBF7F0]/75 dark:bg-[#1B1815] border border-[#EAE1D3] dark:border-[#2C2621] hover:bg-[#FBF7F0] dark:hover:bg-[#231F1B] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0 mt-0.5">
                    {service.icon === 'web' && <Monitor className="w-4 h-4" />}
                    {service.icon === 'automation' && <Settings className="w-4 h-4" />}
                    {service.icon === 'iot' && <Cpu className="w-4 h-4" />}
                    {service.icon === 'ai' && <BarChart3 className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-[12.5px] font-extrabold text-[#171512] dark:text-[#F5EFE6] leading-snug mb-1">
                      {localizedService?.title || service.title}
                    </h3>
                    <p className="text-[11px] text-[#665E57] dark:text-[#A89F94] leading-[1.4]">
                      {localizedService?.description || service.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Column 3 (04 | Technical Toolkit via TechStack component) */}
        <div className="lg:col-span-4">
          <TechStack />
        </div>
      </div>

      {/* Expandable About & Principles Panel */}
      {showAboutDrawer && (
        <div className="mt-4 paper-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              {t.middleSection.aboutHeading}
            </h3>
            <button
              type="button"
              onClick={() => setShowAboutDrawer(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] cursor-pointer"
            >
              <span>{t.middleSection.closeBtn}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed">
            {t.middleSection.aboutCopy}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {t.middleSection.principles.map((p) => (
              <div
                key={p.title}
                className="rounded-xl bg-[#F4EEE5] dark:bg-[#241F1B] p-3 border border-[#E5DDD0] dark:border-[#342C25]"
              >
                <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {p.title}
                </div>
                <div className="text-[11px] font-semibold text-[#B86B35] dark:text-[#D89D70] mb-1">
                  {p.subtitle}
                </div>
                <p className="text-[11px] text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
