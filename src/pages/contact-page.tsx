import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Info,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import {
  ContactFormInput,
  getContactFieldFeedback,
  validateContactInput,
} from '../lib/validators';
import { SocialBar } from '../components/social-bar';
import { GiKPiKCompanyBanner } from '../components/gikpik-company-banner';
import { ConversionStudioSection } from '../components/conversion-studio-section';
import { useLanguage } from '../context/language-context';

interface ContactPageProps {
  onNavigate: (pageId: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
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

  useEffect(() => {
    const handlePrefill = (event: Event) => {
      const customEvent = event as CustomEvent<{
        packageId?: string;
        subject?: string;
        message?: string;
      }>;
      if (customEvent.detail?.subject) {
        setSubject(customEvent.detail.subject);
      }
      if (customEvent.detail?.message) {
        setMessage(customEvent.detail.message);
      }
      setSubmittedReceipt(null);
      setErrors({});
      const nameInput = document.getElementById('page-contact-name');
      nameInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameInput?.focus();
    };

    window.addEventListener('gikpik-prefill-contact', handlePrefill);
    return () => window.removeEventListener('gikpik-prefill-contact', handlePrefill);
  }, []);

  const renderFieldHelper = (field: keyof ContactFormInput, value: string) => {
    const feedback = getContactFieldFeedback(field, value, language);
    const submitError = errors[field];

    // If user clicked submit on an empty required field, show submit error until they start typing
    if (submitError && feedback.status === 'idle') {
      return (
        <p
          role="alert"
          aria-live="polite"
          className="flex items-center gap-1.5 text-[11px] text-[#C93B2B] dark:text-[#F87171] font-medium mt-1.5"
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
          className="flex items-center gap-1.5 text-[11px] text-[#2E6B47] dark:text-[#4EA470] font-semibold mt-1.5 transition-colors"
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
          className="flex items-center gap-1.5 text-[11px] text-[#C93B2B] dark:text-[#F87171] font-medium mt-1.5 transition-colors"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{feedback.message}</span>
        </p>
      );
    }

    return (
      <p
        aria-live="polite"
        className="flex items-center gap-1.5 text-[11px] text-[#7A7269] dark:text-[#9E9489] mt-1.5 transition-colors"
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
            {t.pages.contact.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.contact.title}
          </h1>
          <p className="text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 max-w-2xl">
            {t.pages.contact.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 columns: Direct Contact Cards & Live Social Follower Bar */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            {t.pages.contact.directChannelsHeading}
          </h2>

          <div className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                  {t.pages.contact.emailCardTitle}
                </div>
                <a
                  href={`mailto:${siteMetadata.email}`}
                  className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6] hover:text-[#6E452F] dark:hover:text-[#D89D70] transition-colors"
                >
                  {siteMetadata.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621]">
              <div className="w-10 h-10 rounded-xl bg-[#EFE6D8] dark:bg-[#2A231D] text-[#6E452F] dark:text-[#D89D70] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                  {t.pages.contact.locationCardTitle}
                </div>
                <div className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {t.pages.contact.locationCardValue}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621]">
              <div className="w-10 h-10 rounded-xl bg-[#438A60]/15 text-[#438A60] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#438A60]">
                  {t.pages.contact.availabilityCardTitle}
                </div>
                <div className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                  {t.pages.contact.availabilityCardValue}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8E0D4] dark:border-[#2C2621] flex items-center justify-between">
              <a
                href={siteMetadata.cvUrl}
                download="SM-Toha-CV.pdf"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#6E452F] dark:text-[#D89D70] hover:underline"
              >
                <FileText className="w-4 h-4" />
                <span>{t.footer.resumePdf}</span>
              </a>
            </div>
          </div>

          <div className="paper-card rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
              GitHub · LinkedIn · Twitter (X)
            </div>
            <SocialBar variant="header" />
          </div>
        </div>

        {/* Right 7 columns: Dedicated Inquiry Form */}
        <div className="lg:col-span-7 paper-card rounded-2xl p-6 sm:p-8">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              {t.pages.contact.formHeading}
            </h2>
            <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] mt-1">
              {t.pages.contact.formSubtitle}
            </p>
          </div>

          {submittedReceipt ? (
            <div className="py-6 space-y-4">
              <div className="p-5 rounded-xl bg-[#438A60]/10 border border-[#438A60]/30 text-[#171512] dark:text-[#F5EFE6]">
                <div className="flex items-center gap-2 font-bold text-base text-[#2E6B47] dark:text-[#4EA470] mb-1.5">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t.footer.modal.deliveredTitle}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed">
                  {t.footer.modal.deliveredTextPrefix}{' '}
                  <strong>{submittedReceipt.name}</strong> (
                  <code className="font-mono text-xs">{submittedReceipt.id}</code>).{' '}
                  {t.footer.modal.deliveredTextSuffix}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSubmittedReceipt(null)}
                className="px-5 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
              >
                {t.footer.modal.doneBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="page-contact-name"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1.5"
                  >
                    {t.footer.modal.nameLabel}
                  </label>
                  <input
                    id="page-contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: '' }));
                      }
                    }}
                    placeholder={t.footer.modal.namePlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'name',
                      name
                    )}`}
                  />
                  {renderFieldHelper('name', name)}
                </div>

                <div>
                  <label
                    htmlFor="page-contact-email"
                    className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1.5"
                  >
                    {t.footer.modal.emailLabel}
                  </label>
                  <input
                    id="page-contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder={t.footer.modal.emailPlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                      'email',
                      email
                    )}`}
                  />
                  {renderFieldHelper('email', email)}
                </div>
              </div>

              <div>
                <label
                  htmlFor="page-contact-subject"
                  className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1.5"
                >
                  {t.footer.modal.subjectLabel}
                </label>
                <input
                  id="page-contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.footer.modal.subjectPlaceholder}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                    'subject',
                    subject
                  )}`}
                />
                {renderFieldHelper('subject', subject)}
              </div>

              <div>
                <label
                  htmlFor="page-contact-message"
                  className="block text-xs font-bold text-[#3E3933] dark:text-[#D6CCC0] mb-1.5"
                >
                  {t.footer.modal.messageLabel}
                </label>
                <textarea
                  id="page-contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) {
                      setErrors((prev) => ({ ...prev, message: '' }));
                    }
                  }}
                  placeholder={t.footer.modal.messagePlaceholder}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none transition-colors ${getFieldBorderClass(
                    'message',
                    message
                  )}`}
                />
                {renderFieldHelper('message', message)}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={`mailto:${siteMetadata.email}`}
                  className="text-xs font-semibold text-[#6E452F] dark:text-[#D89D70] hover:underline"
                >
                  {t.footer.modal.orEmail} {siteMetadata.email}
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors cursor-pointer disabled:opacity-50"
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

      {/* Interactive Discovery Call Slot Picker, Scoper & Executive Dossier */}
      <ConversionStudioSection initialTab="discovery" compactHeader />

      {/* Contact via Company (GiKPiK.tech & BuildIoT BD) */}
      <GiKPiKCompanyBanner variant="page" />
    </div>
  );
};

