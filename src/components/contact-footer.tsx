import React, { useState, useEffect } from 'react';
import {
  Mail,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Infinity as InfinityIcon,
  X,
  Send,
  ArrowUp,
  FileText,
  AlertCircle,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import {
  ContactFormInput,
  getContactFieldFeedback,
  validateContactInput,
} from '../lib/validators';
import { SocialBar } from './social-bar';
import { GiKPiKCompanyBanner } from './gikpik-company-banner';
import { BrandLogo } from './brand-logo';
import { PWAInstallButton } from './pwa-install-banner';
import { useLanguage } from '../context/language-context';

interface ContactFooterProps {
  isModalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onOpenAdmin?: () => void;
  onOpenResume?: () => void;
}

export const ContactFooter: React.FC<ContactFooterProps> = ({
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onOpenAdmin,
  onOpenResume,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const { t, language } = useLanguage();

  useEffect(() => {
    const handlePrefill = (event: Event) => {
      const customEvent = event as CustomEvent<{
        packageId?: string;
        subject?: string;
        message?: string;
        openModal?: boolean;
      }>;
      if (customEvent.detail?.subject) {
        setSubject(customEvent.detail.subject);
      }
      if (customEvent.detail?.message) {
        setMessage(customEvent.detail.message);
      }
      setSubmittedReceipt(null);
      setErrors({});
      if (customEvent.detail?.openModal) {
        onOpenModal();
      }
    };

    window.addEventListener('gikpik-prefill-contact', handlePrefill);
    return () => window.removeEventListener('gikpik-prefill-contact', handlePrefill);
  }, [onOpenModal]);

  const renderFieldHelper = (field: keyof ContactFormInput, value: string) => {
    const feedback = getContactFieldFeedback(field, value, language);
    const submitError = errors[field];

    if (submitError && feedback.status === 'idle') {
      return (
        <p
          role="alert"
          aria-live="polite"
          className="flex items-center gap-1.5 text-[11px] text-[#C93B2B] dark:text-[#F87171] font-medium mt-1"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{submitError}</span>
        </p>
      );
    }

    if (feedback.status === 'valid') {
      return (
        <p
          aria-live="polite"
          className="flex items-center gap-1.5 text-[11px] text-[#2E6B47] dark:text-[#4EA470] font-semibold mt-1 transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{feedback.message}</span>
        </p>
      );
    }

    if (feedback.status === 'invalid') {
      return (
        <p
          role="alert"
          aria-live="polite"
          className="flex items-center gap-1.5 text-[11px] text-[#C93B2B] dark:text-[#F87171] font-medium mt-1 transition-colors"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{feedback.message}</span>
        </p>
      );
    }

    return (
      <p
        aria-live="polite"
        className="flex items-center gap-1.5 text-[11px] text-[#7A7269] dark:text-[#9E9489] mt-1 transition-colors"
      >
        <Info className="w-3 h-3 shrink-0 opacity-75" />
        <span>{feedback.message}</span>
      </p>
    );
  };

  const getFieldBorderClass = (field: keyof ContactFormInput, value: string) => {
    const feedback = getContactFieldFeedback(field, value, language);
    if (feedback.status === 'valid') {
      return 'border-[#438A60]/70 dark:border-[#4EA470]/60 focus:border-[#2E6B47] dark:focus:border-[#4EA470]';
    }
    if (feedback.status === 'invalid' || (errors[field] && feedback.status === 'idle')) {
      return 'border-[#C93B2B]/70 dark:border-[#F87171]/60 focus:border-[#C93B2B] dark:focus:border-[#F87171]';
    }
    return 'border-[#DCD2C2] dark:border-[#3A312A] focus:border-[#6E452F] dark:focus:border-[#D89D70]';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactInput({ name, email, subject, message });
    if (!result.valid) {
      setErrors(result.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.sanitized),
      });
      const data = await response.json();
      if (response.ok && data.ok) {
        setSubmittedReceipt({
          id: data.inquiry.id,
          name: data.inquiry.name,
          email: data.inquiry.email,
        });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else if (data.errors) {
        setErrors(data.errors);
      }
    } catch {
      setSubmittedReceipt({
        id: `local_${Date.now().toString(36)}`,
        name: result.sanitized!.name,
        email: result.sanitized!.email,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const handleFooterMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const relY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setPointerOffset({
      x: Math.round(relX * 22),
      y: Math.round(relY * 14),
    });
  };

  const handleFooterMouseLeave = () => {
    setPointerOffset({ x: 0, y: 0 });
  };

  const triggerSlowNetworkPreview = () => {
    window.dispatchEvent(new CustomEvent('simulate-slow-network'));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      onMouseMove={handleFooterMouseMove}
      onMouseLeave={handleFooterMouseLeave}
      className="relative bg-[#141210] text-[#F4EEE5] overflow-hidden border-t border-[#2B241E]"
    >
      {/* Animated Ambient Aurora Glows (Compositor-Only Transforms) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="animate-footer-aurora absolute -top-24 left-[14%] w-[360px] h-[220px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(189, 135, 93, 0.55) 0%, rgba(110, 69, 47, 0.12) 65%, transparent 100%)',
          }}
        />
        <div
          className="animate-footer-aurora-reverse absolute -bottom-28 right-[12%] w-[380px] h-[240px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(132, 204, 22, 0.42) 0%, rgba(189, 135, 93, 0.18) 60%, transparent 100%)',
          }}
        />
      </div>

      {/* Animated Copper Constellation & Circuit Flow SVG Background */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-35 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${pointerOffset.x}px, ${pointerOffset.y}px, 0)`,
        }}
        viewBox="0 0 1440 260"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="footerCopperPulse" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#BD875D" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#D89D70" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#84CC16" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="footerGridFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BD875D" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#BD875D" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle Architectural Horizon Grid */}
        <line x1="0" y1="68" x2="1440" y2="68" stroke="url(#footerGridFade)" strokeWidth="0.6" />
        <line x1="0" y1="142" x2="1440" y2="142" stroke="url(#footerGridFade)" strokeWidth="0.6" />
        <line x1="0" y1="210" x2="1440" y2="210" stroke="url(#footerGridFade)" strokeWidth="0.6" />
        <line x1="280" y1="0" x2="220" y2="260" stroke="url(#footerGridFade)" strokeWidth="0.6" />
        <line x1="720" y1="0" x2="720" y2="260" stroke="url(#footerGridFade)" strokeWidth="0.6" />
        <line x1="1160" y1="0" x2="1220" y2="260" stroke="url(#footerGridFade)" strokeWidth="0.6" />

        {/* Base Geometric Trajectories */}
        <path
          d="M 110 250 L 390 62 L 680 196 L 1010 54 L 1330 235"
          stroke="#BD875D"
          strokeOpacity="0.32"
          strokeWidth="0.9"
        />
        <path
          d="M 260 255 L 540 88 L 850 218 L 1180 78 L 1410 210"
          stroke="#BD875D"
          strokeOpacity="0.24"
          strokeWidth="0.75"
        />

        {/* Animated Flowing Data Pulses Along Trajectories */}
        <path
          d="M 110 250 L 390 62 L 680 196 L 1010 54 L 1330 235"
          stroke="url(#footerCopperPulse)"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="animate-footer-circuit"
        />
        <path
          d="M 260 255 L 540 88 L 850 218 L 1180 78 L 1410 210"
          stroke="url(#footerCopperPulse)"
          strokeWidth="1.3"
          strokeLinecap="round"
          className="animate-footer-circuit-slow"
        />

        {/* Constellation Vertices */}
        <circle cx="390" cy="62" r="3" fill="#BD875D" />
        <circle cx="390" cy="62" r="7" stroke="#BD875D" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="540" cy="88" r="2.5" fill="#D89D70" />
        <circle cx="680" cy="196" r="2.5" fill="#BD875D" />
        <circle cx="1010" cy="54" r="3" fill="#84CC16" />
        <circle cx="1010" cy="54" r="7" stroke="#84CC16" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="1180" cy="78" r="2.5" fill="#BD875D" />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-7">
        {/* GiKPiK.tech Company Showcase & Contact Section */}
        <GiKPiKCompanyBanner variant="footer" />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
          {/* Left Zone: 07 | LET'S WORK TOGETHER */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#BD875D] uppercase mb-1.5">
              <span>07</span>
              <span className="text-[#5C4938]">|</span>
              <span>{t.footer.eyebrow}</span>
            </div>

            <h2 className="text-2xl sm:text-[28px] font-extrabold text-white tracking-tight mb-1.5">
              {t.footer.headline}
            </h2>

            <p className="text-xs sm:text-[13px] text-[#A8A096] max-w-md leading-relaxed">
              {t.footer.supporting}
            </p>
          </div>

          {/* Center Zone: Send an Email Button + SocialBar with live/mocked follower counts */}
          <div className="lg:col-span-4 flex flex-col items-start lg:items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#FBF7F0] text-[#171512] text-xs sm:text-[13px] font-bold shadow-lg hover:bg-white transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4 text-[#171512]" />
              <span>{t.footer.sendEmailBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <SocialBar variant="footer" />
          </div>

          {/* Right Zone: 3 Summary Metrics */}
          <div className="lg:col-span-4 grid grid-cols-3 gap-2 sm:gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#2A241E]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full border border-[#BD875D]/50 text-[#BD875D] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base sm:text-lg font-extrabold text-white leading-none tabular-nums">
                  {siteMetadata.footerStats?.[0]?.value || '4'}
                </div>
                <div className="text-[10px] text-[#A8A096] mt-0.5 leading-tight sm:whitespace-nowrap">
                  {t.footer.projectsCompleted}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-l border-[#2A241E] pl-3">
              <div className="w-8 h-8 rounded-full border border-[#BD875D]/50 text-[#BD875D] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base sm:text-lg font-extrabold text-white leading-none tabular-nums">
                  {siteMetadata.footerStats?.[1]?.value || '18'}
                </div>
                <div className="text-[10px] text-[#A8A096] mt-0.5 leading-tight sm:whitespace-nowrap">
                  {t.footer.technologies}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-l border-[#2A241E] pl-3">
              <div className="w-8 h-8 rounded-full border border-[#BD875D]/50 text-[#BD875D] flex items-center justify-center shrink-0">
                <InfinityIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base sm:text-lg font-extrabold text-white leading-none">
                  {siteMetadata.footerStats?.[2]?.value || '2'}
                </div>
                <div className="text-[10px] text-[#A8A096] mt-0.5 leading-tight sm:whitespace-nowrap">
                  {t.footer.alwaysLearning}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Utility Bar */}
        <div className="mt-5 pt-3 border-t border-[#26201B] flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#8C8277]">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" showWordmark={false} lightText />
            <span>
              © {new Date().getFullYear()} {siteMetadata.shortName || 'S.M. Toha'}. Built with React, TypeScript &amp; Tailwind CSS.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <PWAInstallButton variant="footer" />
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-[#D89D70] hover:text-[#F4EEE5] font-semibold transition-colors cursor-pointer"
                title="Open Admin Control Center to edit any portfolio item"
              >
                <SlidersHorizontal className="w-3 h-3 text-[#D89D70]" />
                <span>{language === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('sm-toha-replay-intro'))}
              className="inline-flex items-center gap-1.5 text-[#D89D70] hover:text-[#F4EEE5] font-semibold transition-colors cursor-pointer"
              title="Replay the 5-stage S.M. Toha Portfolio opening animation"
            >
              <span>
                {language === 'bn' ? 'ইন্ট্রো অ্যানিমেশন দেখুন' : 'Replay Intro Animation'}
              </span>
            </button>
            <button
              type="button"
              onClick={triggerSlowNetworkPreview}
              className="inline-flex items-center gap-1.5 text-[#A8A096] hover:text-[#D89D70] transition-colors cursor-pointer"
              title="Preview how the website adapts to a slow 3G/2G connection with a skeleton loading view"
            >
              <span>
                {language === 'bn' ? 'ধীরগতির নেটওয়ার্ক ভিউ দেখুন' : 'Preview Slow Network Skeleton'}
              </span>
            </button>
            <a
              href={onOpenResume ? '/resume' : siteMetadata.cvUrl}
              download={onOpenResume ? undefined : 'SM-Toha-CV.pdf'}
              onClick={(e) => {
                if (onOpenResume) {
                  e.preventDefault();
                  onOpenResume();
                }
              }}
              className="inline-flex items-center gap-1 hover:text-[#F4EEE5] transition-colors cursor-pointer"
            >
              <FileText className="w-3 h-3 text-[#BD875D]" />
              <span>{t.footer.resumePdf}</span>
            </a>
            <a
              href={`mailto:${siteMetadata.email}`}
              className="hover:text-[#F4EEE5] transition-colors"
            >
              {siteMetadata.email}
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-[#BD875D] hover:text-[#F4EEE5] transition-colors cursor-pointer"
            >
              <span>{t.footer.backToTop}</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Contact & Inquiry Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171512]/75 backdrop-blur-xs"
          onClick={onCloseModal}
        >
          <div
            className="bg-[#FBF7F0] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] border border-[#DFD5C7] dark:border-[#342C25] rounded-2xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                  {t.footer.modal.eyebrow}
                </span>
                <h3
                  id="contact-modal-title"
                  className="text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]"
                >
                  {t.footer.modal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close contact modal"
                className="w-8 h-8 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] text-[#171512] dark:text-[#F5EFE6] hover:bg-[#E2D6C3] dark:hover:bg-[#383028] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedReceipt ? (
              <div className="py-4 space-y-3">
                <div className="p-4 rounded-xl bg-[#438A60]/10 border border-[#438A60]/30 text-[#171512] dark:text-[#F5EFE6]">
                  <div className="flex items-center gap-2 font-bold text-sm text-[#2E6B47] dark:text-[#4EA470] mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.footer.modal.deliveredTitle}</span>
                  </div>
                  <p className="text-xs text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed">
                    {t.footer.modal.deliveredTextPrefix}{' '}
                    <strong>{submittedReceipt.name}</strong> (
                    <code className="font-mono text-[11px]">{submittedReceipt.id}</code>).{' '}
                    {t.footer.modal.deliveredTextSuffix}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <a
                    href={`mailto:${siteMetadata.email}`}
                    className="text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] hover:underline"
                  >
                    {t.footer.modal.openMailClient} ({siteMetadata.email})
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedReceipt(null);
                      onCloseModal();
                    }}
                    className="px-4 py-2 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-semibold cursor-pointer"
                  >
                    {t.footer.modal.doneBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1"
                  >
                    {t.footer.modal.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: '' }));
                      }
                    }}
                    placeholder={t.footer.modal.namePlaceholder}
                    className={`w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'name',
                      name
                    )}`}
                  />
                  {renderFieldHelper('name', name)}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1"
                  >
                    {t.footer.modal.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder={t.footer.modal.emailPlaceholder}
                    className={`w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'email',
                      email
                    )}`}
                  />
                  {renderFieldHelper('email', email)}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1"
                  >
                    {t.footer.modal.subjectLabel}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.footer.modal.subjectPlaceholder}
                    className={`w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'subject',
                      subject
                    )}`}
                  />
                  {renderFieldHelper('subject', subject)}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1"
                  >
                    {t.footer.modal.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: '' }));
                      }
                    }}
                    placeholder={t.footer.modal.messagePlaceholder}
                    className={`w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'message',
                      message
                    )}`}
                  />
                  {renderFieldHelper('message', message)}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <a
                    href={`mailto:${siteMetadata.email}`}
                    className="text-[11px] font-semibold text-[#6E452F] dark:text-[#D89D70] hover:underline"
                  >
                    {t.footer.modal.orEmail} {siteMetadata.email}
                  </a>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-semibold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {submitting ? t.footer.modal.sendingBtn : t.footer.modal.sendBtn}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
