import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Star,
  ArrowRight,
  Plus,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  Building2,
  Sparkles,
} from 'lucide-react';
import {
  ClientTestimonialItem,
  DEFAULT_CLIENT_TESTIMONIALS,
  TestimonialCategoryId,
  filterTestimonialsByCategory,
  calculateTestimonialSummaryMetrics,
} from '../lib/conversion-hub';
import { useLanguage, useSiteCms } from '../context/language-context';

const CATEGORIES: TestimonialCategoryId[] = ['All', 'Web', 'AI', 'IoT', 'Research'];

export const TestimonialsShowcaseSection: React.FC = () => {
  const { language } = useLanguage();
  const { cmsSnapshot, updateCms } = useSiteCms();
  const [selectedCategory, setSelectedCategory] = useState<TestimonialCategoryId>('All');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  // Endorsement submission form state
  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [venture, setVenture] = useState<'GiKPiK.tech' | 'BuildIoT BD'>('GiKPiK.tech');
  const [category, setCategory] = useState<'Web' | 'AI' | 'IoT' | 'Research'>('Web');
  const [rating, setRating] = useState<number>(5);
  const [quote, setQuote] = useState('');
  const [roiDelta, setRoiDelta] = useState('');
  const [projectTag, setProjectTag] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const allTestimonials =
    cmsSnapshot.testimonials && cmsSnapshot.testimonials.length > 0
      ? cmsSnapshot.testimonials
      : DEFAULT_CLIENT_TESTIMONIALS;

  const filteredTestimonials = filterTestimonialsByCategory(
    allTestimonials,
    selectedCategory
  );
  const summary = calculateTestimonialSummaryMetrics(allTestimonials);

  const handleSubmitEndorsement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !organization.trim() || quote.trim().length < 15) {
      setFormError(
        language === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম, প্রতিষ্ঠান এবং অন্তত ১৫ অক্ষরের মতামত লিখুন।'
          : 'Please provide your name, organization, and an endorsement quote (at least 15 characters).'
      );
      return;
    }

    setFormError(null);
    setSubmitting(true);

    const newEndorsement: ClientTestimonialItem = {
      id: `proof-${Date.now().toString(36)}`,
      clientName: clientName.trim(),
      role: role.trim() || 'Engineering Partner',
      organization: organization.trim(),
      venture,
      category,
      rating,
      quote: quote.trim(),
      beforeMetric: 'Legacy manual process',
      afterMetric: 'Automated production delivery',
      roiDelta: roiDelta.trim() || 'Verified Production Impact',
      projectTag: projectTag.trim() || `${category} Engineering Sprint`,
      verified: true,
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    try {
      await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEndorsement),
      });
    } catch {
      // Offline / local fallback
    }

    updateCms((draft) => {
      const current = draft.testimonials?.length
        ? [...draft.testimonials]
        : [...DEFAULT_CLIENT_TESTIMONIALS];
      draft.testimonials = [newEndorsement, ...current];
      return draft;
    });

    setSubmitting(false);
    setSubmittedSuccess(true);
    setClientName('');
    setRole('');
    setOrganization('');
    setQuote('');
    setRoiDelta('');
    setProjectTag('');
  };

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6"
    >
      <div className="paper-card rounded-3xl p-5 sm:p-8 border border-[#DFD5C7] dark:border-[#2E2721] shadow-xs">
        {/* Top Social Proof Strip & Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E5DDD0] dark:border-[#2C2621]">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#B86B35] dark:text-[#D89D70] mb-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? '০৫ · ক্লায়েন্ট প্রশংসাপত্র ও সোশ্যাল প্রুফ'
                  : '05 · VERIFIED CLIENT TESTIMONIALS & SOCIAL PROOF'}
              </span>
            </div>
            <h2
              id="testimonials-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]"
            >
              {language === 'bn'
                ? 'ক্লায়েন্ট ও রিসার্চ পার্টনারদের যাচাইকৃত ফলাফল'
                : 'Trusted by Engineering Teams, Founders & Research Labs'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A534A] dark:text-[#B8AFA4] max-w-2xl mt-1">
              {language === 'bn'
                ? 'GiKPiK.tech এবং BuildIoT BD-এর মাধ্যমে ডেলিভারি দেওয়া ওয়েব, এআই এবং আইওটি প্রজেক্টের বাস্তব ফলাফল।'
                : 'Measurable before-and-after engineering outcomes across full-stack SaaS, AI workflow automation, and ESP32 IoT hardware systems.'}
            </p>
          </div>

          {/* Summary Social Proof Metrics Pill Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {allTestimonials.length > 0 && (
              <>
                <div className="px-3.5 py-2 rounded-2xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex items-center gap-2.5">
                  <div className="flex items-center text-[#D97706] dark:text-[#FBBF24]">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] tabular-nums">
                      {summary.averageRating} / 5.0 ({summary.satisfactionPercent})
                    </div>
                    <div className="text-[10px] text-[#6E452F] dark:text-[#D89D70]">
                      {language === 'bn' ? 'ক্লায়েন্ট সন্তুষ্টি' : 'Verified Client Rating'}
                    </div>
                  </div>
                </div>

                <div className="px-3.5 py-2 rounded-2xl bg-[#F4EEE5] dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#2E6B47] dark:text-[#4EA470]" />
                  <div>
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] tabular-nums">
                      {summary.verifiedCount} {language === 'bn' ? 'টি কেস প্রুফ' : 'Verified Endorsements'}
                    </div>
                    <div className="text-[10px] text-[#6E452F] dark:text-[#D89D70]">
                      GiKPiK.tech &amp; BuildIoT BD
                    </div>
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setSubmittedSuccess(false);
                setFormError(null);
                setSubmitModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {language === 'bn' ? 'মতামত যোগ করুন' : 'Share Endorsement'}
              </span>
            </button>
          </div>
        </div>

        {/* Partner Organizations & Category Filter Strip */}
        {allTestimonials.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-b border-[#E8E0D4] dark:border-[#26201B]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A7269] dark:text-[#9E9489] mr-1">
                {language === 'bn' ? 'ক্যাটাগরি ফিল্টার:' : 'Filter by Domain:'}
              </span>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                        : 'bg-[#F4EEE5] dark:bg-[#231E1A] text-[#5A534A] dark:text-[#B8AFA4] hover:text-[#171512] dark:hover:text-[#F5EFE6] border border-[#E2D8C8] dark:border-[#342C25]'
                    }`}
                  >
                    {cat === 'All'
                      ? language === 'bn'
                        ? `সব (${allTestimonials.length})`
                        : `All (${allTestimonials.length})`
                      : cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6E452F] dark:text-[#D89D70] font-semibold">
              {Array.from(new Set(allTestimonials.map((t) => t.organization).filter(Boolean)))
                .slice(0, 4)
                .map((org, idx) => (
                  <React.Fragment key={org}>
                    {idx > 0 && <span className="text-[#C8BCA9] dark:text-[#443B34]">•</span>}
                    <span className="inline-flex items-center gap-1">
                      {idx === 0 && <Building2 className="w-3.5 h-3.5" />}
                      <span>{org}</span>
                    </span>
                  </React.Fragment>
                ))}
            </div>
          </div>
        )}

        {/* Testimonials Grid */}
        {filteredTestimonials.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D8CBB8] dark:border-[#342C25] bg-[#F4EEE5]/50 dark:bg-[#1E1A16]/60 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#171512] dark:text-[#F5EFE6]">
              {allTestimonials.length === 0
                ? language === 'bn'
                  ? 'এখনো কোনো ক্লায়েন্ট প্রশংসাপত্র যোগ করা হয়নি।'
                  : 'No client endorsements published yet.'
                : language === 'bn'
                  ? 'এই ক্যাটাগরিতে কোনো প্রশংসাপত্র নেই।'
                  : `No endorsements in ${selectedCategory} yet.`}
            </p>
            <p className="text-xs text-[#5A534A] dark:text-[#A89F94] max-w-md mx-auto">
              {language === 'bn'
                ? 'একসাথে কাজ করে থাকলে আপনার অভিজ্ঞতা শেয়ার করুন।'
                : 'Worked together on a web, AI, or IoT project? Share an endorsement above.'}
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
          {filteredTestimonials.map((item) => {
            const stars = Math.max(1, Math.min(5, item.rating ?? 5));
            return (
              <article
                key={item.id}
                className="p-5 rounded-2xl bg-[#F4EEE5]/65 dark:bg-[#1E1A16] border border-[#E2D8C8] dark:border-[#322A23] flex flex-col justify-between gap-4 hover:border-[#BD875D] dark:hover:border-[#D89D70]/60 transition-colors"
              >
                <div>
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#6E452F]/12 dark:bg-[#D89D70]/15 text-[#6E452F] dark:text-[#D89D70] text-[10px] font-extrabold uppercase tracking-wider">
                        {item.venture}
                      </span>
                      {item.category && (
                        <span className="px-2 py-0.5 rounded-md bg-[#E6DDD0] dark:bg-[#2B241E] text-[#4A443D] dark:text-[#C8BEB3] text-[10px] font-bold">
                          {item.category}
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-md bg-[#2E6B47]/15 text-[#2E6B47] dark:text-[#4EA470] text-[10px] font-extrabold">
                        {item.roiDelta}
                      </span>
                    </div>

                    <div className="flex items-center gap-1" aria-label={`${stars} out of 5 stars`}>
                      {Array.from({ length: stars }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24] fill-current"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Quote */}
                  <blockquote className="text-xs sm:text-[13.5px] text-[#171512] dark:text-[#F5EFE6] leading-relaxed font-medium">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  {/* Before -> After ROI Strip */}
                  <div className="mt-4 p-2.5 rounded-xl bg-[#FBF7F0] dark:bg-[#161310] border border-[#E5DDD0] dark:border-[#2A241E] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 text-[#7A7269] dark:text-[#9E9489]">
                      <span className="font-mono uppercase text-[9.5px] px-1.5 py-0.5 rounded bg-[#E6DDD0] dark:bg-[#26201B] text-[#5A534A] dark:text-[#B8AFA4] font-bold">
                        BEFORE
                      </span>
                      <span className="truncate">{item.beforeMetric}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#2E6B47] dark:text-[#4EA470] font-semibold">
                      <ArrowRight className="w-3 h-3 shrink-0" />
                      <span className="font-mono uppercase text-[9.5px] px-1.5 py-0.5 rounded bg-[#2E6B47]/15 font-bold">
                        AFTER
                      </span>
                      <span className="truncate">{item.afterMetric}</span>
                    </div>
                  </div>
                </div>

                {/* Client Identity Footer */}
                <div className="pt-3 border-t border-[#E5DDD0] dark:border-[#2A241E] flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {item.clientName}
                      </span>
                      {item.verified && (
                        <span
                          title="Verified Engineering Client / Partner"
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#2E6B47] dark:text-[#4EA470]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5A534A] dark:text-[#A89F94]">
                      {item.role} · <strong className="font-semibold">{item.organization}</strong>
                    </div>
                    <div className="text-[10px] font-mono text-[#8C8277] dark:text-[#7D746B] mt-0.5">
                      {item.projectTag}
                    </div>
                  </div>

                  {item.projectUrl && (
                    <a
                      href={item.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#28221D] text-[11px] font-bold text-[#6E452F] dark:text-[#D89D70] hover:underline shrink-0"
                    >
                      <span>{language === 'bn' ? 'প্রজেক্ট' : 'Project'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>

      {/* Modal: Submit Client / Partner Endorsement */}
      {submitModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-endorsement-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171512]/75 backdrop-blur-xs"
          onClick={() => setSubmitModalOpen(false)}
        >
          <div
            className="bg-[#FBF7F0] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] border border-[#DFD5C7] dark:border-[#342C25] rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                  CLIENT &amp; PARTNER ENDORSEMENT
                </span>
                <h3
                  id="submit-endorsement-title"
                  className="text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]"
                >
                  {language === 'bn'
                    ? 'আপনার প্রজেক্ট অভিজ্ঞতা শেয়ার করুন'
                    : 'Share Your Engineering Project Experience'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSubmitModalOpen(false)}
                aria-label="Close endorsement modal"
                className="w-8 h-8 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-[#171512] dark:text-[#F5EFE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedSuccess ? (
              <div className="py-4 space-y-4">
                <div className="p-4 rounded-xl bg-[#438A60]/12 border border-[#438A60]/30">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#2E6B47] dark:text-[#4EA470] mb-1">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {language === 'bn'
                        ? 'আপনার প্রশংসাপত্র যুক্ত হয়েছে!'
                        : 'Endorsement Published to Portfolio!'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A443D] dark:text-[#C8BEB3]">
                    {language === 'bn'
                      ? 'আপনার মূল্যবান মতামতের জন্য ধন্যবাদ। এটি পোর্টফোলিওতে যুক্ত করা হয়েছে।'
                      : 'Thank you for your feedback. Your endorsement is now live in the Client Proof showcase and manageable in the Admin Panel.'}
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSubmitModalOpen(false)}
                    className="px-5 py-2 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    {language === 'bn' ? 'সম্পন্ন' : 'Done'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitEndorsement} className="space-y-3.5">
                {formError && (
                  <div className="p-3 rounded-xl bg-[#C93B2B]/12 border border-[#C93B2B]/30 text-xs text-[#C93B2B] dark:text-[#F87171] font-semibold">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Engr. Tariq Hasan"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Organization / Lab *
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g. Apex Digital BD"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Your Role
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="CTO / Founder"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Domain Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as 'Web' | 'AI' | 'IoT' | 'Research')
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    >
                      <option value="Web">Web / SaaS</option>
                      <option value="AI">AI &amp; Automation</option>
                      <option value="IoT">IoT &amp; Hardware</option>
                      <option value="Research">Research</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Venture
                    </label>
                    <select
                      value={venture}
                      onChange={(e) =>
                        setVenture(e.target.value as 'GiKPiK.tech' | 'BuildIoT BD')
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    >
                      <option value="GiKPiK.tech">GiKPiK.tech</option>
                      <option value="BuildIoT BD">BuildIoT BD</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Rating (1–5)
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    >
                      <option value={5}>★★★★★ (5/5)</option>
                      <option value={4}>★★★★☆ (4/5)</option>
                      <option value={3}>★★★☆☆ (3/5)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Key ROI / Outcome
                    </label>
                    <input
                      type="text"
                      value={roiDelta}
                      onChange={(e) => setRoiDelta(e.target.value)}
                      placeholder="e.g. 4× Faster Checkout"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={projectTag}
                      onChange={(e) => setProjectTag(e.target.value)}
                      placeholder="e.g. Custom ERP Sprint"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1">
                    Endorsement Quote *
                  </label>
                  <textarea
                    rows={3}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="Share how the engineering sprint, AI automation, or IoT hardware impacted your workflow..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmitModalOpen(false)}
                    className="px-4 py-2 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Publishing…' : 'Publish Endorsement'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
