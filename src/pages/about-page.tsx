import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Monitor,
  Settings,
  Cpu,
  BarChart3,
  MapPin,
  GraduationCap,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { siteMetadata, serviceItems, skillItems } from '../lib/site-data';
import { MonochromeTechIcon } from '../components/tech-stack';
import { useLanguage } from '../context/language-context';
import { ThemeMode } from '../App';

interface AboutPageProps {
  onNavigate: (pageId: string) => void;
  theme?: ThemeMode;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  theme = 'light',
}) => {
  const { t } = useLanguage();

  const skillCategories: Array<
    'Frontend' | 'Backend' | 'AI & Data' | 'Databases' | 'Embedded & Tools'
  > = ['Frontend', 'Backend', 'AI & Data', 'Databases', 'Embedded & Tools'];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Page Header */}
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
            {t.pages.about.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.about.title}
          </h1>
          <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 max-w-2xl">
            {t.pages.about.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{t.hero.viewWork}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={siteMetadata.cvUrl}
            download="SM-Toha-CV.pdf"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FBF7F0] dark:bg-[#221D19] text-[#171512] dark:text-[#F5EFE6] border border-[#E0D6C7] dark:border-[#3A312A] text-xs font-bold hover:bg-[#EFE7DA] dark:hover:bg-[#2C2620] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />
            <span>{t.hero.downloadCv}</span>
          </a>
        </div>
      </div>

      {/* Biography & Profile Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 paper-card rounded-2xl p-6 flex flex-col justify-between hero-surface overflow-hidden">
          <div className="flex items-end justify-center pt-2">
            <img
              src={
                theme === 'dark'
                  ? '/images/hero-portrait-dark.webp'
                  : siteMetadata.heroCompositeUrl ||
                    '/images/hero-portrait-clean.webp'
              }
              alt="Portrait of S.M. Toha in black suit and tie against a warm circular backdrop"
              referrerPolicy="no-referrer"
              className="w-full max-w-[460px] h-auto object-contain object-bottom select-none hero-portrait-mask"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E5DDD0] dark:border-[#2E2721] mt-4">
            <div className="p-2.5 rounded-xl bg-[#FBF7F0]/80 dark:bg-[#1B1815]/80 border border-[#E5DDD0] dark:border-[#2E2721]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70] mb-0.5">
                <MapPin className="w-3 h-3" />
                <span>{t.pages.about.locationLabel}</span>
              </div>
              <div className="text-xs font-bold text-[#171512] dark:text-[#F5EFE6]">
                {t.pages.about.locationValue}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FBF7F0]/80 dark:bg-[#1B1815]/80 border border-[#E5DDD0] dark:border-[#2E2721] sm:col-span-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70] mb-0.5">
                <GraduationCap className="w-3 h-3" />
                <span>{t.pages.about.affiliationLabel}</span>
              </div>
              <div className="text-xs font-bold text-[#171512] dark:text-[#F5EFE6]">
                {t.pages.about.affiliationValue}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 paper-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE7DA] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] text-xs font-bold">
              <Layers className="w-3.5 h-3.5" />
              <span>{t.pages.about.focusValue}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#171512] dark:text-[#F5EFE6] leading-snug">
              {t.pages.about.bioHeading}
            </h2>

            <p className="text-sm text-[#3E3933] dark:text-[#C8BEB3] leading-relaxed">
              {t.middleSection.aboutCopy}
            </p>

            <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
              {t.pages.about.bioExtended}
            </p>
          </div>

          {/* Core Principles 2x2 Grid */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70] mb-3">
              {t.pages.about.principlesHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {t.middleSection.principles.map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl bg-[#F4EEE5] dark:bg-[#241F1B] p-3.5 border border-[#E5DDD0] dark:border-[#342C25]"
                >
                  <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {p.title}
                  </div>
                  <div className="text-[11px] font-semibold text-[#B86B35] dark:text-[#D89D70] mb-1">
                    {p.subtitle}
                  </div>
                  <p className="text-[11.5px] text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* What I Build — Expanded Service Pillars with Deliverables */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#B86B35] dark:text-[#D89D70]">03</span>
          <span className="text-[#D5C7B4] dark:text-[#443B34]">|</span>
          <h2 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            {t.middleSection.whatIBuildTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {serviceItems.map((service) => {
            const localized = t.middleSection.services[service.id];
            return (
              <div
                key={service.id}
                className="paper-card paper-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center mb-3.5">
                    {service.icon === 'web' && <Monitor className="w-5 h-5" />}
                    {service.icon === 'automation' && <Settings className="w-5 h-5" />}
                    {service.icon === 'iot' && <Cpu className="w-5 h-5" />}
                    {service.icon === 'ai' && <BarChart3 className="w-5 h-5" />}
                  </div>

                  <h3 className="text-base font-extrabold text-[#171512] dark:text-[#F5EFE6] mb-1.5">
                    {localized?.title || service.title}
                  </h3>
                  <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
                    {localized?.description || service.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70] mb-2">
                    {t.pages.about.deliverablesLabel}
                  </div>
                  <ul className="space-y-1.5">
                    {service.deliverables.map((del) => (
                      <li
                        key={del}
                        className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#3E3933] dark:text-[#D6CCC0]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#438A60] shrink-0" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete Categorized Technical Toolkit */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#B86B35] dark:text-[#D89D70]">04</span>
          <span className="text-[#D5C7B4] dark:text-[#443B34]">|</span>
          <h2 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.about.allSkillsHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {skillCategories.map((cat) => {
            const catSkills = skillItems.filter((s) => s.category === cat);
            return (
              <div key={cat} className="paper-card rounded-2xl p-4 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] border-b border-[#E5DDD0] dark:border-[#2E2721] pb-2">
                  {cat}
                </div>
                <div className="space-y-2">
                  {catSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F4EEE5]/80 dark:bg-[#241F1B] border border-[#E5DDD0] dark:border-[#342C25]"
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E2D9C8] dark:border-[#342C25] text-[#4E4841] dark:text-[#D89D70] flex items-center justify-center shrink-0">
                        <MonochromeTechIcon iconKey={skill.iconKey} />
                      </div>
                      <span className="text-xs font-bold text-[#171512] dark:text-[#F5EFE6]">
                        {skill.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
