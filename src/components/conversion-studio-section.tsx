import React, { useState, useEffect } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  FileText,
  Layers,
  Mail,
  MessageSquare,
  Play,
  Printer,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  TrendingUp,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useLanguage, useSiteCms } from '../context/language-context';
import { SectionHeading } from './section-heading';
import {
  AI_SANDBOX_PRESETS,
  DEFAULT_CLIENT_TESTIMONIALS,
  DEFAULT_SPRINT_PACKAGES,
  NILM_APPLIANCES,
  ProjectDomainId,
  ProjectScaleId,
  ProjectSpeedId,
  SCOPE_ADDONS,
  SprintPackageItem,
  buildDiscoveryCallIcs,
  buildExecutiveDossierHtml,
  buildFastLaneLinks,
  calculateProjectScopeEstimate,
  runAiPipelineSimulation,
  simulateNilmTelemetryFrame,
} from '../lib/conversion-hub';
import { trackPortfolioEvent } from '../lib/analytics-store';

export type StudioTabId = 'sprints' | 'scoper' | 'sandbox' | 'discovery';

interface ConversionStudioSectionProps {
  initialTab?: StudioTabId;
  compactHeader?: boolean;
  onOpenContactModal?: () => void;
}

export const ConversionStudioSection: React.FC<ConversionStudioSectionProps> = ({
  initialTab = 'sprints',
  compactHeader = false,
  onOpenContactModal,
}) => {
  const { language } = useLanguage();
  const { cmsSnapshot } = useSiteCms();

  const [activeTab, setActiveTab] = useState<StudioTabId>(initialTab);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);

  // Tab 2: Project Scoper state
  const [domain, setDomain] = useState<ProjectDomainId>('web-saas');
  const [scale, setScale] = useState<ProjectScaleId>('mvp');
  const [speed, setSpeed] = useState<ProjectSpeedId>('standard');
  const [addonIds, setAddonIds] = useState<string[]>(['bilingual-cms']);
  const [projectName, setProjectName] = useState('');
  const [currencyMode, setCurrencyMode] = useState<'both' | 'usd' | 'bdt'>('both');
  const [scopeSentToast, setScopeSentToast] = useState<string | null>(null);

  // Tab 3: Live Sandbox state
  const [sandboxMode, setSandboxMode] = useState<'iot-nilm' | 'ai-rag'>('iot-nilm');
  const [activeAppliances, setActiveAppliances] = useState<string[]>([
    'hvac-inverter',
    '3d-printer-farm',
    'solar-microgrid',
  ]);
  const [noiseLevel, setNoiseLevel] = useState<number>(2);
  const [simTick, setSimTick] = useState<number>(0);

  const [selectedAiPresetId, setSelectedAiPresetId] = useState<string>('tender-boq');
  const [aiRunning, setAiRunning] = useState<boolean>(false);
  const [aiRunCount, setAiRunCount] = useState<number>(1);

  // Tab 4: Discovery Call state
  const [callDay, setCallDay] = useState<string>('Tomorrow');
  const [callTime, setCallTime] = useState<string>('3:00 PM BST (GMT+6)');
  const [callTopic, setCallTopic] = useState<string>(
    'Full-Stack SaaS / Web App (GiKPiK.tech)'
  );
  const [callName, setCallName] = useState<string>('');
  const [callEmail, setCallEmail] = useState<string>('');
  const [callNotes, setCallNotes] = useState<string>('');
  const [callError, setCallError] = useState<string | null>(null);
  const [callSubmitting, setCallSubmitting] = useState<boolean>(false);
  const [callBookedReceipt, setCallBookedReceipt] = useState<{
    id: string;
    slot: string;
    name: string;
  } | null>(null);

  // Subtle tick for 50 Hz oscilloscope animation when IoT sandbox is visible
  useEffect(() => {
    if (activeTab !== 'sandbox' || sandboxMode !== 'iot-nilm') return;
    const timer = window.setInterval(() => {
      setSimTick((prev) => (prev + 1) % 120);
    }, 900);
    return () => window.clearInterval(timer);
  }, [activeTab, sandboxMode]);

  const sprintPackages =
    cmsSnapshot.sprintPackages && cmsSnapshot.sprintPackages.length > 0
      ? cmsSnapshot.sprintPackages
      : DEFAULT_SPRINT_PACKAGES;

  const testimonials =
    cmsSnapshot.testimonials && cmsSnapshot.testimonials.length > 0
      ? cmsSnapshot.testimonials
      : DEFAULT_CLIENT_TESTIMONIALS;

  const scopeEstimate = calculateProjectScopeEstimate({
    domain,
    scale,
    speed,
    addonIds,
    projectName,
  });

  const nilmFrame = simulateNilmTelemetryFrame(activeAppliances, noiseLevel, simTick);
  const activeAiPreset = runAiPipelineSimulation(selectedAiPresetId);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAppliance = (id: string) => {
    setActiveAppliances((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookSprint = (pkg: SprintPackageItem) => {
    trackPortfolioEvent({
      type: 'case_study_open',
      targetId: pkg.id,
      label: `Booked Sprint Package: ${pkg.title}`,
    });
    const subject = `Sprint Booking: ${pkg.title} (${pkg.duration} · ${pkg.priceUsd})`;
    const message = [
      `Hi S.M. Toha & ${pkg.venture} Team,`,
      ``,
      `We would like to book the "${pkg.title}" (${pkg.duration}, ${pkg.priceUsd} / ${pkg.priceBdt}).`,
      `Key Deliverables Needed:`,
      ...pkg.deliverables.map((d) => `- ${d}`),
      ``,
      `Please share the next steps and kickoff slot.`,
    ].join('\n');

    window.dispatchEvent(
      new CustomEvent('gikpik-prefill-contact', {
        detail: {
          packageId: pkg.id,
          subject,
          message,
          openModal: true,
        },
      })
    );
    if (onOpenContactModal) {
      onOpenContactModal();
    }
  };

  const handleSendScopeToContact = () => {
    trackPortfolioEvent({
      type: 'case_study_open',
      targetId: `scoper-${domain}-${scale}`,
      label: `Generated Project Scope (${scopeEstimate.domainLabel})`,
    });
    const subject = `Project Scope Proposal: ${
      projectName.trim() || scopeEstimate.domainLabel
    } (${scopeEstimate.estimatedWeeks} Weeks)`;
    const message = [
      `Hi S.M. Toha & ${scopeEstimate.recommendedVenture} Team,`,
      ``,
      `Here is our configured Project Scope Brief from your portfolio estimator:`,
      ``,
      scopeEstimate.summaryBrief,
      ``,
      `Milestones:`,
      ...scopeEstimate.milestones.map(
        (m) => `- ${m.phase} (${m.durationWeeks}w): ${m.title}`
      ),
      ``,
      `Let's schedule a 15-minute discovery call to finalize the specification.`,
    ].join('\n');

    window.dispatchEvent(
      new CustomEvent('gikpik-prefill-contact', {
        detail: {
          packageId: `scope-${domain}`,
          subject,
          message,
          openModal: true,
        },
      })
    );
    if (onOpenContactModal) {
      onOpenContactModal();
    }
    setScopeSentToast('Scope loaded into direct inquiry modal!');
    window.setTimeout(() => setScopeSentToast(null), 3500);
  };

  const handleDownloadScopeProposal = () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Engineering Scope Proposal — ${projectName.trim() || scopeEstimate.domainLabel}</title>
  <style>
    body { font-family: 'Inter', sans-serif; background: #F4EFE6; color: #171512; padding: 36px; }
    .card { max-width: 820px; margin: 0 auto; background: #FBF8F3; border: 1px solid #D8CBB8; border-radius: 16px; padding: 32px; }
    h1 { font-size: 24px; margin-bottom: 6px; }
    .meta { color: #6B4423; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; margin-bottom: 18px; }
    .box { background: #EFE7DA; padding: 16px; border-radius: 10px; margin-bottom: 18px; }
    .milestone { border-bottom: 1px solid #E5DDD0; padding: 10px 0; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="meta">S.M. TOHA · ${scopeEstimate.recommendedVenture} PROPOSAL BRIEF</div>
    <h1>${projectName.trim() || scopeEstimate.domainLabel}</h1>
    <p style="font-size:13px;color:#5C554E;margin-bottom:16px;">Prepared via S.M. Toha Engineering Portfolio (${cmsSnapshot.siteMetadata.email})</p>
    <div class="box">
      <div><strong>Estimated Investment:</strong> $${scopeEstimate.minUsd.toLocaleString()} – $${scopeEstimate.maxUsd.toLocaleString()} USD (৳${scopeEstimate.minBdt.toLocaleString()} – ৳${scopeEstimate.maxBdt.toLocaleString()} BDT)</div>
      <div><strong>Estimated Timeline:</strong> ~${scopeEstimate.estimatedWeeks} Weeks (${scopeEstimate.speedLabel})</div>
      <div><strong>Recommended Stack:</strong> ${scopeEstimate.recommendedStack.join(', ')}</div>
    </div>
    <h3 style="font-size:15px;margin-bottom:8px;">Engineering Milestone Roadmap</h3>
    ${scopeEstimate.milestones
      .map(
        (m) =>
          `<div class="milestone"><strong>${m.phase} (${m.durationWeeks} Weeks) — ${m.title}:</strong> ${m.deliverable}</div>`
      )
      .join('')}
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sm-toha-project-proposal-${domain}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadExecutiveDossier = () => {
    trackPortfolioEvent({
      type: 'case_study_open',
      targetId: 'executive-dossier-download',
      label: 'Downloaded One-Page Executive Capabilities Dossier',
    });
    const html = buildExecutiveDossierHtml(cmsSnapshot);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SM-Toha-Executive-Capabilities-Dossier.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTriggerAiRun = (presetId?: string) => {
    if (presetId) setSelectedAiPresetId(presetId);
    setAiRunning(true);
    window.setTimeout(() => {
      setAiRunning(false);
      setAiRunCount((c) => c + 1);
    }, 260);
  };

  const handleConfirmDiscoveryCall = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = callName.trim();
    const trimmedEmail = callEmail.trim();
    if (trimmedName.length < 2) {
      setCallError(
        language === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।'
          : 'Please enter your name (at least 2 characters).'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setCallError(
        language === 'bn'
          ? 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।'
          : 'Please enter a valid email address so we can send the calendar invite.'
      );
      return;
    }

    setCallError(null);
    setCallSubmitting(true);
    const slotLabel = `${callDay} · ${callTime}`;
    const subject = `15-Min Discovery Call Booking: ${slotLabel} — ${callTopic}`;
    const message = [
      `Discovery Call Request from ${trimmedName} (${trimmedEmail})`,
      `Preferred Slot: ${slotLabel}`,
      `Topic / Venture Track: ${callTopic}`,
      `Notes / Context: ${callNotes.trim() || 'Ready to discuss architecture, timeline, and sprint kickoff.'}`,
    ].join('\n');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject,
          message,
        }),
      });
      const data = await res.json();
      const receiptId = data?.inquiry?.id || `call_${Date.now().toString(36)}`;
      setCallBookedReceipt({
        id: receiptId,
        slot: slotLabel,
        name: trimmedName,
      });

      // Also trigger .ics calendar download automatically
      const icsContent = buildDiscoveryCallIcs({
        clientName: trimmedName,
        clientEmail: trimmedEmail,
        topic: callTopic,
        slotLabel,
      });
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sm-toha-discovery-call-${callDay.toLowerCase().replace(/\s+/g, '-')}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setCallBookedReceipt({
        id: `call_${Date.now().toString(36)}`,
        slot: slotLabel,
        name: trimmedName,
      });
    } finally {
      setCallSubmitting(false);
    }
  };

  const fastLaneLinks = buildFastLaneLinks({
    email: cmsSnapshot.siteMetadata.email,
    subject: `Discovery & Project Brief: ${callTopic}`,
    briefText: `Hi S.M. Toha,\n\nI'd like to discuss "${callTopic}" (Preferred slot: ${callDay} at ${callTime}).\n\n${scopeEstimate.summaryBrief}`,
  });

  // Generate 50Hz sine + harmonic SVG waveform path for the NILM simulator
  const buildOscilloscopePath = () => {
    const pts: string[] = [];
    const amp = Math.min(28, 6 + (nilmFrame.totalWatts / 4500) * 22);
    const phase = (simTick % 20) * 0.45;
    for (let x = 0; x <= 360; x += 6) {
      const rad = (x / 60) * Math.PI * 2 + phase;
      const harmonic =
        Math.sin(rad * 3) * (nilmFrame.thdPercent / 100) * amp * 0.55;
      const y = 36 + Math.sin(rad) * amp + harmonic;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <section
      id="conversion-studio"
      aria-label="Client Conversion & Interactive Engineering Studio"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4"
    >
      {!compactHeader && (
        <SectionHeading
          number="04B"
          title={
            language === 'bn'
              ? 'প্রজেক্ট শুরু করুন · ফিক্সড-স্কোপ স্প্রিন্ট ও লাইভ স্যান্ডবক্স'
              : 'START A PROJECT · FIXED-SCOPE SPRINTS, SCOPER & LIVE SANDBOX'
          }
          actionLabel={
            language === 'bn'
              ? 'এক নজরে ক্যাপাবিলিটি ডসিয়ের (Dossier)'
              : 'One-Page Executive Dossier'
          }
          onActionClick={() => setDossierModalOpen(true)}
        />
      )}

      <div className="paper-card rounded-2xl p-4 sm:p-6 border border-[#DCD2C2] dark:border-[#2E2720] space-y-5">
        {/* Top Studio Header + 4 Interactive Conversion Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5DDD0] dark:border-[#2C251F]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#6B4423]/12 dark:bg-[#D89D70]/15 text-[#6B4423] dark:text-[#D89D70] text-[10.5px] font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                <span>
                  {language === 'bn'
                    ? 'ক্লায়েন্ট কনভার্সন ও ইঞ্জিনিয়ারিং স্টুডিও'
                    : 'Client Onboarding & Interactive Proof Studio'}
                </span>
              </span>
              <span className="text-[11px] font-mono text-[#6B635B] dark:text-[#A89F94]">
                GiKPiK.tech (Software) · BuildIoT BD (Hardware)
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              {language === 'bn'
                ? 'প্রজেক্টের বাজেট হিসাব করুন, লাইভ সিস্টেম টেস্ট করুন অথবা ফিক্সড-স্কোপ স্প্রিন্ট বুক করুন'
                : 'Scope your architecture, test live IoT & AI pipelines, or book a fixed-scope sprint'}
            </h2>
          </div>

          {/* 4 Studio Mode Tabs */}
          <div
            role="tablist"
            aria-label="Engineering conversion studio tabs"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#EFE7DA] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2721]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sprints'}
              onClick={() => setActiveTab('sprints')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'sprints'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-xs'
                  : 'text-[#5C554E] dark:text-[#B8AFA6] hover:text-[#171512] dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? '১. স্প্রিন্ট প্যাকেজ ও ROI প্রুফ'
                  : '1. Sprint Packages & ROI Proof'}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scoper'}
              onClick={() => setActiveTab('scoper')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'scoper'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-xs'
                  : 'text-[#5C554E] dark:text-[#B8AFA6] hover:text-[#171512] dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? '২. প্রজেক্ট স্কোপার ও বাজেট'
                  : '2. Project Scoper & Estimator'}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sandbox'}
              onClick={() => setActiveTab('sandbox')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'sandbox'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-xs'
                  : 'text-[#5C554E] dark:text-[#B8AFA6] hover:text-[#171512] dark:hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? '৩. লাইভ IoT ও AI স্যান্ডবক্স'
                  : '3. Live IoT & AI Sandbox'}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'discovery'}
              onClick={() => setActiveTab('discovery')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'discovery'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-xs'
                  : 'text-[#5C554E] dark:text-[#B8AFA6] hover:text-[#171512] dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? '৪. ১৫-মিনিট কল ও ডসিয়ের'
                  : '4. 15-Min Call & Executive Deck'}
              </span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            TAB 1: PRODUCTIZED FIXED-SCOPE SPRINTS + VERIFIED CLIENT ROI PROOF
           ===================================================================== */}
        {activeTab === 'sprints' && (
          <div className="space-y-6">
            {/* 3 Productized Sprint Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {sprintPackages.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between transition-all ${
                    pkg.featured
                      ? 'bg-[#191614] text-[#FBF7F0] border-[#6B4423] dark:border-[#D89D70] shadow-lg'
                      : 'bg-[#FBF8F3] dark:bg-[#1A1714] text-[#171512] dark:text-[#F5EFE6] border-[#DFD5C7] dark:border-[#2E2720]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                          pkg.featured
                            ? 'bg-[#D89D70] text-[#171512]'
                            : 'bg-[#EFE7DA] dark:bg-[#2A231D] text-[#6B4423] dark:text-[#D89D70]'
                        }`}
                      >
                        {pkg.badge}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-bold ${
                          pkg.featured
                            ? 'text-[#D89D70]'
                            : 'text-[#6B4423] dark:text-[#D89D70]'
                        }`}
                      >
                        {pkg.venture}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold leading-snug mb-1.5">
                      {pkg.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed mb-4 ${
                        pkg.featured
                          ? 'text-[#C8BEB3]'
                          : 'text-[#5C554E] dark:text-[#B5ABA0]'
                      }`}
                    >
                      {pkg.subtitle}
                    </p>

                    {/* Price & Timeline Strip */}
                    <div
                      className={`rounded-xl p-3 mb-4 border flex items-center justify-between ${
                        pkg.featured
                          ? 'bg-[#231F1B] border-[#383028]'
                          : 'bg-[#F4EFE6] dark:bg-[#221D19] border-[#E4DACB] dark:border-[#332B23]'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] uppercase tracking-wider font-bold opacity-75">
                          {pkg.duration}
                        </div>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-xl font-black tabular-nums">
                            {pkg.priceUsd}
                          </span>
                          <span className="text-xs font-mono opacity-80">
                            ({pkg.priceBdt})
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2 py-1 rounded bg-[#1F7A4C]/15 text-[#2E8B57] dark:text-[#4EA470]">
                          <TrendingUp className="w-3 h-3" />
                          <span>{pkg.roiHighlight}</span>
                        </span>
                      </div>
                    </div>

                    {/* Deliverables List */}
                    <ul className="space-y-2 mb-4">
                      {pkg.deliverables.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-snug">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              pkg.featured
                                ? 'text-[#D89D70]'
                                : 'text-[#1F7A4C] dark:text-[#4EA470]'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#E5DDD0]/25 dark:border-[#2E2720] space-y-2.5">
                    <div className="flex flex-wrap gap-1">
                      {pkg.stack.map((tech) => (
                        <span
                          key={tech}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            pkg.featured
                              ? 'bg-[#2A241E] text-[#D89D70]'
                              : 'bg-[#EFE7DA] dark:bg-[#25201B] text-[#5C554E] dark:text-[#C8BEB3]'
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleBookSprint(pkg)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                          pkg.featured
                            ? 'bg-[#D89D70] hover:bg-[#E5B087] text-[#171512]'
                            : 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] hover:opacity-90'
                        }`}
                      >
                        <span>
                          {language === 'bn' ? 'এই স্প্রিন্ট বুক করুন' : 'Book This Sprint'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (pkg.id.includes('ai')) setDomain('ai-automation');
                          else if (pkg.id.includes('iot')) setDomain('iot-hardware');
                          else setDomain('web-saas');
                          setActiveTab('scoper');
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          pkg.featured
                            ? 'border-[#3D342B] text-[#E6DDD2] hover:bg-[#2A241E]'
                            : 'border-[#D8CBB8] dark:border-[#3A312A] text-[#5C554E] dark:text-[#C8BEB3] hover:border-[#6B4423]'
                        }`}
                        title="Customize scope and add-ons in the interactive estimator"
                      >
                        {language === 'bn' ? 'কাস্টমাইজ' : 'Customize'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Verified Client Proof & "Before → After" Engineering ROI Cards */}
            <div className="pt-2 border-t border-[#E5DDD0] dark:border-[#2C251F]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#171512] dark:text-[#F5EFE6]">
                    {language === 'bn'
                      ? 'প্রমাণিত ক্লায়েন্ট ফলাফল ও Before → After ইঞ্জিনিয়ারিং ROI'
                      : 'Verified Client Outcomes & Before → After Engineering ROI'}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDossierModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B4423] dark:text-[#D89D70] hover:underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {language === 'bn'
                        ? 'এক্সিকিউটিভ ক্যাপাবিলিটি ডেক দেখুন'
                        : 'Preview One-Page Executive Capabilities Deck'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl p-4 bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#E0D6C6] dark:border-[#2E2720] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      {/* Before -> After ROI Telemetry Bar */}
                      <div className="rounded-lg p-2.5 bg-[#FBF8F3] dark:bg-[#15120F] border border-[#E4DACB] dark:border-[#2B241E]">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1F7A4C] dark:text-[#4EA470] mb-1">
                          <span>MEASURED IMPACT</span>
                          <span>{item.roiDelta}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <span className="block text-[9.5px] uppercase text-[#8C8277]">
                              Before
                            </span>
                            <span className="font-mono font-semibold text-[#9E3B2B] dark:text-[#F87171] line-through">
                              {item.beforeMetric}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[9.5px] uppercase text-[#8C8277]">
                              Engineered
                            </span>
                            <span className="font-mono font-bold text-[#1F7A4C] dark:text-[#4EA470]">
                              {item.afterMetric}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#3E3933] dark:text-[#D6CCC0] leading-relaxed italic">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#E5DDD0] dark:border-[#2C251F] flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                          <span>{item.clientName}</span>
                          {item.verified && (
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-[#1F7A4C] dark:text-[#4EA470]"
                              aria-label="Verified Client"
                            />
                          )}
                        </div>
                        <div className="text-[10.5px] text-[#6B635B] dark:text-[#A89F94]">
                          {item.role} · {item.organization}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#EFE7DA] dark:bg-[#2A231D] text-[#6B4423] dark:text-[#D89D70] shrink-0">
                        {item.venture}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: INSTANT "START A PROJECT" SCOPER & PROPOSAL GENERATOR
           ===================================================================== */}
        {activeTab === 'scoper' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Interactive Configuration Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label
                  htmlFor="scoper-project-name"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-1.5"
                >
                  {language === 'bn'
                    ? '১. আপনার প্রজেক্ট বা কোম্পানির নাম (ঐচ্ছিক)'
                    : '1. Project or Organization Name (Optional)'}
                </label>
                <input
                  id="scoper-project-name"
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'যেমন: নেক্সটজেন ইআরপি / স্মার্ট ফ্যাক্টরি মনিটর'
                      : 'e.g., FinTech Analytics Portal / Smart Factory Telemetry'
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#342C24] text-xs font-medium text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#6B4423]"
                />
              </div>

              {/* Domain Selection */}
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2">
                  {language === 'bn'
                    ? '২. প্রজেক্টের ধরন নির্বাচন করুন'
                    : '2. Select Primary Architecture Domain'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'web-saas' as ProjectDomainId,
                      title: 'Full-Stack Web App / SaaS',
                      sub: 'React, Next.js, Node/Python, Admin CMS',
                    },
                    {
                      id: 'ai-automation' as ProjectDomainId,
                      title: 'AI Agent & Workflow Automation',
                      sub: 'Gemini RAG, Automated PDF/Tender BoQ, Bots',
                    },
                    {
                      id: 'iot-hardware' as ProjectDomainId,
                      title: 'IoT Edge-to-Cloud + Hardware',
                      sub: 'ESP32 Firmware, 50 Hz MQTT, BuildIoT Kit',
                    },
                    {
                      id: 'ecommerce' as ProjectDomainId,
                      title: 'Multi-Vendor / D2C E-Commerce',
                      sub: 'Edge SSR, bKash/Stripe, Courier Webhooks',
                    },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDomain(item.id)}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        domain === item.id
                          ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] border-[#191614] dark:border-[#D89D70]'
                          : 'bg-[#F4EFE6] dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-[#DCD2C2] dark:border-[#2E2720] hover:border-[#6B4423]'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{item.title}</div>
                      <div
                        className={`text-[10.5px] mt-0.5 ${
                          domain === item.id
                            ? 'text-[#D6CCC0] dark:text-[#2E251F]'
                            : 'text-[#6B635B] dark:text-[#A89F94]'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Scale & Speed Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2">
                    {language === 'bn' ? '৩. স্কেল ও পরিধি' : '3. System Scale'}
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { id: 'mvp' as ProjectScaleId, label: 'Rapid MVP / Pilot Launch' },
                      {
                        id: 'growth' as ProjectScaleId,
                        label: 'Production Scale & Multi-Role RBAC',
                      },
                      {
                        id: 'enterprise' as ProjectScaleId,
                        label: 'Enterprise / High-Throughput Cluster',
                      },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setScale(s.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          scale === s.id
                            ? 'bg-[#6B4423] text-white border-[#6B4423]'
                            : 'bg-[#F4EFE6] dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-[#DCD2C2] dark:border-[#2E2720]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2">
                    {language === 'bn' ? '৪. ডেলিভারি গতি' : '4. Delivery Track'}
                  </div>
                  <div className="space-y-1.5">
                    {[
                      {
                        id: 'standard' as ProjectSpeedId,
                        label: 'Standard Sprint Cadence (1.0×)',
                      },
                      {
                        id: 'accelerated' as ProjectSpeedId,
                        label: 'Accelerated Fast-Track (-25% Time)',
                      },
                    ].map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSpeed(sp.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          speed === sp.id
                            ? 'bg-[#6B4423] text-white border-[#6B4423]'
                            : 'bg-[#F4EFE6] dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-[#DCD2C2] dark:border-[#2E2720]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>

                  {/* Currency Display Toggle */}
                  <div className="mt-3 pt-2 border-t border-[#E5DDD0] dark:border-[#2C251F] flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#6B635B] dark:text-[#A89F94]">
                      Currency View:
                    </span>
                    <div className="inline-flex rounded-lg bg-[#EFE7DA] dark:bg-[#25201B] p-0.5">
                      {(['both', 'usd', 'bdt'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setCurrencyMode(mode)}
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase cursor-pointer ${
                            currencyMode === mode
                              ? 'bg-[#191614] dark:bg-[#D89D70] text-white dark:text-[#171512]'
                              : 'text-[#6B635B] dark:text-[#A89F94]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Add-on Modules */}
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2">
                  {language === 'bn'
                    ? '৫. অতিরিক্ত ইঞ্জিনিয়ারিং মডিউল (ঐচ্ছিক)'
                    : '5. Optional Engineering Add-On Modules'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SCOPE_ADDONS.map((addon) => {
                    const checked = addonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          checked
                            ? 'bg-[#EFE7DA] dark:bg-[#26201A] border-[#6B4423] dark:border-[#D89D70]'
                            : 'bg-[#F4EFE6] dark:bg-[#1E1A16] border-[#DCD2C2] dark:border-[#2E2720]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                            {addon.label[language]}
                          </div>
                          <div className="text-[10.5px] text-[#6B635B] dark:text-[#A89F94] mt-0.5">
                            {addon.summary[language]}
                          </div>
                        </div>
                        <span className="text-[10.5px] font-mono font-bold text-[#6B4423] dark:text-[#D89D70] shrink-0">
                          +${addon.priceUsd}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Proposal Output & Milestone Roadmap */}
            <div className="lg:col-span-5 rounded-2xl bg-[#191614] text-[#FBF7F0] p-5 sm:p-6 border border-[#342C24] space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#2E2720] pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#D89D70]">
                    LIVE ARCHITECTURE ESTIMATE
                  </span>
                  <h3 className="text-base font-extrabold text-white">
                    {projectName.trim() || scopeEstimate.domainLabel}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#D89D70]/15 text-[#D89D70] text-[10.5px] font-mono font-bold">
                  {scopeEstimate.recommendedVenture}
                </span>
              </div>

              {/* Investment & Timeline Readout */}
              <div className="grid grid-cols-2 gap-3 bg-[#221D18] rounded-xl p-3.5 border border-[#332B23]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#A8A096]">
                    Estimated Investment
                  </div>
                  {(currencyMode === 'both' || currencyMode === 'usd') && (
                    <div className="text-lg sm:text-xl font-black text-[#D89D70] tabular-nums mt-0.5">
                      ${scopeEstimate.minUsd.toLocaleString()} – $
                      {scopeEstimate.maxUsd.toLocaleString()}
                    </div>
                  )}
                  {(currencyMode === 'both' || currencyMode === 'bdt') && (
                    <div className="text-xs font-mono text-[#E6DDD2] tabular-nums">
                      ৳{scopeEstimate.minBdt.toLocaleString()} – ৳
                      {scopeEstimate.maxBdt.toLocaleString()} BDT
                    </div>
                  )}
                </div>

                <div className="border-l border-[#332B23] pl-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#A8A096]">
                    Delivery Timeline
                  </div>
                  <div className="text-lg sm:text-xl font-black text-white tabular-nums mt-0.5">
                    ~{scopeEstimate.estimatedWeeks} Weeks
                  </div>
                  <div className="text-[11px] text-[#4EA470] font-semibold">
                    {scopeEstimate.speedLabel}
                  </div>
                </div>
              </div>

              {/* 4-Phase Engineering Milestone Roadmap */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#D89D70]">
                  4-Phase Milestone Roadmap
                </div>
                {scopeEstimate.milestones.map((m) => (
                  <div
                    key={m.phase}
                    className="p-2.5 rounded-lg bg-[#221D18]/80 border border-[#2E2720] text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-white">
                      <span>
                        {m.phase}: {m.title}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#D89D70]">
                        {m.durationWeeks}w
                      </span>
                    </div>
                    <div className="text-[11px] text-[#A8A096] mt-0.5">
                      {m.deliverable}
                    </div>
                  </div>
                ))}
              </div>

              {scopeSentToast && (
                <div className="p-2.5 rounded-lg bg-[#1F7A4C]/25 border border-[#4EA470]/40 text-xs text-[#BEF264] font-bold">
                  {scopeSentToast}
                </div>
              )}

              {/* Primary & Secondary Proposal Actions */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleSendScopeToContact}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D89D70] hover:bg-[#E5B087] text-[#171512] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {language === 'bn'
                      ? 'এই প্রপোজালসহ তোহাকে মেসেজ পাঠান'
                      : 'Send This Scope Brief to S.M. Toha'}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadScopeProposal}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#26201A] hover:bg-[#312A22] text-[#E6DDD2] border border-[#3A3128] text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D89D70]" />
                    <span>Download Proposal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('discovery')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#26201A] hover:bg-[#312A22] text-[#E6DDD2] border border-[#3A3128] text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#D89D70]" />
                    <span>Book 15-Min Call</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 3: INTERACTIVE "LIVE SANDBOX / TRY THE SYSTEM" DEMOS
           ===================================================================== */}
        {activeTab === 'sandbox' && (
          <div className="space-y-5">
            {/* Sub-switcher between IoT Telemetry Simulator & AI Extraction Playground */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#EFE7DA] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720]">
                <button
                  type="button"
                  onClick={() => setSandboxMode('iot-nilm')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    sandboxMode === 'iot-nilm'
                      ? 'bg-[#6B4423] text-white'
                      : 'text-[#5C554E] dark:text-[#B8AFA6]'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>
                    Demo A: BuildIoT BD 50 Hz MQTT &amp; NILM Grid Simulator
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxMode('ai-rag')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    sandboxMode === 'ai-rag'
                      ? 'bg-[#6B4423] text-white'
                      : 'text-[#5C554E] dark:text-[#B8AFA6]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>
                    Demo B: GiKPiK AI Tender/Order &amp; AST Playground
                  </span>
                </button>
              </div>

              <span className="text-[11px] font-mono text-[#1F7A4C] dark:text-[#4EA470] font-bold">
                ● DETERMINISTIC IN-BROWSER TELEMETRY ENGINE
              </span>
            </div>

            {sandboxMode === 'iot-nilm' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 5 Columns: Appliance Load Switches + Noise Injection */}
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70]">
                    Toggle Live ESP32 Current Transformer (CT) Loads
                  </div>

                  <div className="space-y-2">
                    {NILM_APPLIANCES.map((app) => {
                      const isOn = activeAppliances.includes(app.id);
                      const isSolar = app.watts < 0;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => toggleAppliance(app.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isOn
                              ? 'bg-[#191614] text-[#FBF7F0] border-[#6B4423] dark:border-[#D89D70]'
                              : 'bg-[#F4EFE6] dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-[#DCD2C2] dark:border-[#2E2720]'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-extrabold">{app.name}</div>
                            <div className="text-[10px] font-mono opacity-75">
                              {app.category} · Signature: {app.signatureTag}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span
                              className={`text-xs font-mono font-extrabold px-2 py-0.5 rounded ${
                                isOn
                                  ? isSolar
                                    ? 'bg-[#1F7A4C] text-white'
                                    : 'bg-[#D89D70] text-[#171512]'
                                  : 'bg-[#E5DDD0] dark:bg-[#2A241E] text-[#6B635B]'
                              }`}
                            >
                              {isSolar ? `${app.watts}W (PV)` : `+${app.watts}W`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid Harmonic Noise Slider */}
                  <div className="p-3 rounded-xl bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720]">
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <label htmlFor="nilm-noise-slider">
                        Grid Line Harmonic Noise Injection
                      </label>
                      <span className="font-mono text-[#6B4423] dark:text-[#D89D70]">
                        {noiseLevel}%
                      </span>
                    </div>
                    <input
                      id="nilm-noise-slider"
                      type="range"
                      min={0}
                      max={15}
                      value={noiseLevel}
                      onChange={(e) => setNoiseLevel(Number(e.target.value))}
                      className="w-full accent-[#6B4423]"
                    />
                  </div>
                </div>

                {/* Right 7 Columns: Real-Time 50 Hz Oscilloscope & NILM Disaggregation Readout */}
                <div className="lg:col-span-7 rounded-2xl bg-[#141210] text-[#F4EEE5] p-5 border border-[#2E2720] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A241E] pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#A3E635]">
                        ESP32-WROOM-32D · MQTT 50 HZ STREAM
                      </span>
                      <h4 className="text-sm font-extrabold text-white">
                        Non-Intrusive Load Monitoring (NILM) Edge Disaggregator
                      </h4>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#1F7A4C]/20 text-[#4EA470] font-bold">
                      NILM F1 Confidence: {nilmFrame.nilmConfidencePercent}%
                    </span>
                  </div>

                  {/* 4 Telemetry KPI Boxes */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#1D1916] border border-[#2E2720]">
                      <div className="text-[10px] font-mono text-[#A8A096]">
                        GROSS ACTIVE LOAD
                      </div>
                      <div className="text-lg font-black text-[#D89D70] tabular-nums">
                        {nilmFrame.totalWatts} W
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1916] border border-[#2E2720]">
                      <div className="text-[10px] font-mono text-[#A8A096]">
                        NET GRID DRAW
                      </div>
                      <div className="text-lg font-black text-[#A3E635] tabular-nums">
                        {nilmFrame.netGridWatts} W
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1916] border border-[#2E2720]">
                      <div className="text-[10px] font-mono text-[#A8A096]">
                        RMS VOLTAGE / PF
                      </div>
                      <div className="text-lg font-black text-white tabular-nums">
                        {nilmFrame.rmsVoltage}V · {nilmFrame.powerFactor}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1916] border border-[#2E2720]">
                      <div className="text-[10px] font-mono text-[#A8A096]">
                        HARMONIC THD / LATENCY
                      </div>
                      <div className="text-lg font-black text-white tabular-nums">
                        {nilmFrame.thdPercent}% · {nilmFrame.mqttBrokerLatencyMs}ms
                      </div>
                    </div>
                  </div>

                  {/* Live 50 Hz Waveform SVG */}
                  <div className="rounded-xl bg-[#0E0C0A] border border-[#26201A] p-3">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#8C8277] mb-1">
                      <span>CH1: CT-100A CURRENT HARMONIC WAVEFORM (50 HZ)</span>
                      <span>
                        EST. MONTHLY BILL: ৳{nilmFrame.estimatedMonthlyCostBdt.toLocaleString()}{' '}
                        BDT
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 360 72"
                      className="w-full h-16 overflow-visible"
                      aria-label="50 Hz IoT current waveform oscilloscope"
                    >
                      <line
                        x1="0"
                        y1="36"
                        x2="360"
                        y2="36"
                        stroke="#2A241E"
                        strokeDasharray="4 4"
                      />
                      <path
                        d={buildOscilloscopePath()}
                        fill="none"
                        stroke="#A3E635"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Disaggregated Signatures */}
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-mono uppercase text-[#D89D70]">
                      Disaggregated Appliance Signatures ({nilmFrame.detectedSignatures.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {nilmFrame.detectedSignatures.map((sig) => (
                        <div
                          key={sig.id}
                          className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#1D1916] border border-[#2C251F] text-xs"
                        >
                          <span className="truncate font-semibold">{sig.name}</span>
                          <span className="font-mono text-[11px] text-[#A3E635] shrink-0 ml-2">
                            {sig.confidence}% F1
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA Bar */}
                  <div className="pt-2 border-t border-[#2A241E] flex flex-wrap items-center justify-between gap-2">
                    <a
                      href="https://buildiotbd.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D89D70] hover:underline"
                    >
                      <span>Order ESP32 &amp; CT Sensors at BuildIoTBD.com</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setDomain('iot-hardware');
                        setActiveTab('scoper');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A3E635] text-[#141A08] text-xs font-extrabold cursor-pointer"
                    >
                      <span>Scope Custom IoT Telemetry Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Demo B: GiKPiK AI & AST Extraction Playground */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70]">
                    Select Real-World Unstructured Input Payload
                  </div>
                  <div className="space-y-2">
                    {AI_SANDBOX_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleTriggerAiRun(preset.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          selectedAiPresetId === preset.id
                            ? 'bg-[#191614] text-[#FBF7F0] border-[#6B4423] dark:border-[#D89D70]'
                            : 'bg-[#F4EFE6] dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-[#DCD2C2] dark:border-[#2E2720]'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {preset.title[language]}
                        </div>
                        <div className="text-[10.5px] font-mono opacity-75 mt-0.5">
                          {preset.domain} · Latency: {preset.latencyMs}ms
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] space-y-2">
                    <div className="text-[10.5px] font-mono uppercase font-bold text-[#6B4423] dark:text-[#D89D70]">
                      RAW INPUT STREAM
                    </div>
                    <pre className="text-xs font-mono whitespace-pre-wrap text-[#171512] dark:text-[#E6DDD2] bg-[#FBF8F3] dark:bg-[#141210] p-3 rounded-lg border border-[#E2D8C8] dark:border-[#2A241E]">
                      {activeAiPreset.rawInput}
                    </pre>
                    <button
                      type="button"
                      onClick={() => handleTriggerAiRun()}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#6B4423] text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {aiRunning
                          ? 'Executing Deterministic Pipeline...'
                          : `Run Extraction Pipeline (Run #${aiRunCount})`}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl bg-[#141210] text-[#F4EEE5] p-5 border border-[#2E2720] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A241E] pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D89D70]">
                        STRUCTURED JSON / AST OUTPUT
                      </span>
                      <h4 className="text-sm font-extrabold text-white">
                        {activeAiPreset.title[language]}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#1F7A4C]/20 text-[#4EA470] font-bold">
                        Saves ~{activeAiPreset.manualMinutesSavedPerRun} mins/doc
                      </span>
                      <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#D89D70]/20 text-[#D89D70] font-bold">
                        {activeAiPreset.latencyMs}ms
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {activeAiPreset.pipelineSteps.map((step) => (
                      <div
                        key={step}
                        className="px-3 py-2 rounded-lg bg-[#1D1916] border border-[#2C251F] text-[11px] font-mono text-[#E6DDD2]"
                      >
                        {step}
                      </div>
                    ))}
                  </div>

                  <pre className="text-xs font-mono overflow-x-auto p-3.5 rounded-xl bg-[#0E0C0A] border border-[#26201A] text-[#BEF264]">
                    {JSON.stringify(activeAiPreset.extractedJson, null, 2)}
                  </pre>

                  <div className="pt-2 border-t border-[#2A241E] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#A8A096]">
                      Accuracy Benchmark: <strong>{activeAiPreset.accuracyPercent}%</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDomain('ai-automation');
                        setActiveTab('scoper');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D89D70] text-[#171512] text-xs font-extrabold cursor-pointer"
                    >
                      <span>Automate This Workflow for My Team</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            TAB 4: 15-MIN DISCOVERY CALL SLOT PICKER & EXECUTIVE DOSSIER
           ===================================================================== */}
        {activeTab === 'discovery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: 15-Minute Discovery Call Slot Picker + Fast-Lane */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70]">
                    DIRECT ENGINEERING FAST-LANE
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Book a 15-Minute Architecture Discovery Call
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F7A4C] dark:text-[#4EA470]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Instant .ICS Calendar Invite</span>
                </span>
              </div>

              {callBookedReceipt ? (
                <div className="p-5 rounded-2xl bg-[#1F7A4C]/12 border border-[#1F7A4C]/35 space-y-3">
                  <div className="flex items-center gap-2 text-base font-extrabold text-[#1F7A4C] dark:text-[#4EA470]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Discovery Call Slot Confirmed &amp; Calendar Invite Downloaded!</span>
                  </div>
                  <p className="text-xs text-[#3E3933] dark:text-[#D6CCC0] leading-relaxed">
                    Thank you, <strong>{callBookedReceipt.name}</strong>. Your 15-minute slot (
                    <strong>{callBookedReceipt.slot}</strong>) has been logged in S.M. Toha&apos;s
                    Admin Inbox (<code className="font-mono">{callBookedReceipt.id}</code>) and
                    your <code className="font-mono">.ics</code> calendar invite has been
                    downloaded.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCallBookedReceipt(null)}
                    className="px-4 py-2 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-white dark:text-[#171512] text-xs font-extrabold cursor-pointer"
                  >
                    Book Another Slot
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConfirmDiscoveryCall} noValidate className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Preferred Day
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {['Tomorrow', 'This Thursday', 'Next Monday'].map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => setCallDay(day)}
                            className={`px-2 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              callDay === day
                                ? 'bg-[#191614] dark:bg-[#D89D70] text-white dark:text-[#171512] border-[#191614]'
                                : 'bg-[#F4EFE6] dark:bg-[#1E1A16] border-[#DCD2C2] dark:border-[#2E2720]'
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="discovery-time-select"
                        className="block text-xs font-bold mb-1"
                      >
                        Preferred Time Window
                      </label>
                      <select
                        id="discovery-time-select"
                        value={callTime}
                        onChange={(e) => setCallTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] text-xs font-bold"
                      >
                        <option value="11:00 AM BST (GMT+6)">11:00 AM BST (GMT+6)</option>
                        <option value="3:00 PM BST (GMT+6)">3:00 PM BST (GMT+6)</option>
                        <option value="8:00 PM BST (10:00 AM EST)">
                          8:00 PM BST (10:00 AM EST)
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="discovery-topic-select"
                      className="block text-xs font-bold mb-1"
                    >
                      Discussion Track
                    </label>
                    <select
                      id="discovery-topic-select"
                      value={callTopic}
                      onChange={(e) => setCallTopic(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] text-xs font-bold"
                    >
                      <option value="Full-Stack SaaS / Web App (GiKPiK.tech)">
                        Full-Stack SaaS / Web App (GiKPiK.tech)
                      </option>
                      <option value="AI Agent & Workflow Automation (GiKPiK.tech)">
                        AI Agent &amp; Workflow Automation (GiKPiK.tech)
                      </option>
                      <option value="IoT Edge-to-Cloud & ESP32 Hardware (BuildIoT BD)">
                        IoT Edge-to-Cloud &amp; ESP32 Hardware (BuildIoT BD)
                      </option>
                      <option value="Fixed-Scope Sprint / Technical Advisory">
                        Fixed-Scope Sprint / Technical Advisory
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="discovery-client-name"
                        className="block text-xs font-bold mb-1"
                      >
                        Your Name *
                      </label>
                      <input
                        id="discovery-client-name"
                        type="text"
                        value={callName}
                        onChange={(e) => setCallName(e.target.value)}
                        placeholder="e.g., Alex Morgan"
                        className="w-full px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="discovery-client-email"
                        className="block text-xs font-bold mb-1"
                      >
                        Work Email *
                      </label>
                      <input
                        id="discovery-client-email"
                        type="email"
                        value={callEmail}
                        onChange={(e) => setCallEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="discovery-client-notes"
                      className="block text-xs font-bold mb-1"
                    >
                      Brief Goal / Link (Optional)
                    </label>
                    <input
                      id="discovery-client-notes"
                      type="text"
                      value={callNotes}
                      onChange={(e) => setCallNotes(e.target.value)}
                      placeholder="e.g., Launching MVP in 4 weeks, need Next.js + FastAPI"
                      className="w-full px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1E1A16] border border-[#DCD2C2] dark:border-[#2E2720] text-xs"
                    />
                  </div>

                  {callError && (
                    <p role="alert" className="text-xs font-bold text-[#C93B2B]">
                      {callError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={callSubmitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {callSubmitting
                          ? 'Confirming Slot...'
                          : 'Confirm 15-Min Call & Download .ICS'}
                      </span>
                    </button>

                    <a
                      href={fastLaneLinks.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#1F7A4C]/15 text-[#1F7A4C] dark:text-[#4EA470] border border-[#1F7A4C]/30 text-xs font-extrabold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Fast-Lane</span>
                    </a>

                    <a
                      href={fastLaneLinks.mailtoUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EFE7DA] dark:bg-[#25201B] text-[#6B4423] dark:text-[#D89D70] text-xs font-bold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Direct Email Brief</span>
                    </a>
                  </div>
                </form>
              )}
            </div>

            {/* Right 5 Columns: One-Page Executive Capabilities Dossier Card */}
            <div className="lg:col-span-5 rounded-2xl bg-[#191614] text-[#FBF7F0] p-5 sm:p-6 border border-[#342C24] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D89D70]">
                  PROCUREMENT &amp; CTO BRIEFING
                </span>
                <span className="px-2 py-0.5 rounded bg-[#1F7A4C]/25 text-[#4EA470] text-[10px] font-mono font-bold">
                  LIVE CMS SYNCED
                </span>
              </div>

              <h3 className="text-lg font-extrabold text-white">
                One-Page Executive Resume &amp; Capabilities Dossier
              </h3>
              <p className="text-xs text-[#B8AFA6] leading-relaxed">
                Need to share S.M. Toha&apos;s engineering profile, GiKPiK.tech software sprint
                packages, and BuildIoT BD hardware capabilities with your co-founder or
                procurement board? Download or preview the print-ready Executive Dossier.
              </p>

              <div className="p-3.5 rounded-xl bg-[#221D18] border border-[#332B23] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#A8A096]">Lead Architect:</span>
                  <span className="font-bold text-white">
                    {cmsSnapshot.siteMetadata.shortName || 'S.M. Toha'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A8A096]">Ventures Included:</span>
                  <span className="font-mono text-[#D89D70]">
                    GiKPiK.tech + BuildIoT BD
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A8A096]">Production Systems Indexed:</span>
                  <span className="font-mono text-white">
                    {cmsSnapshot.projects.length} Case Studies
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A8A096]">Fixed-Scope Sprints:</span>
                  <span className="font-mono text-[#4EA470]">
                    {sprintPackages.length} Ready-to-Book Tracks
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDossierModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D89D70] hover:bg-[#E5B087] text-[#171512] text-xs font-extrabold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Preview Executive Dossier</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadExecutiveDossier}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#26201A] hover:bg-[#312A22] text-[#E6DDD2] border border-[#3A3128] text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#D89D70]" />
                  <span>Download Dossier (.HTML)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          INTERACTIVE ONE-PAGE EXECUTIVE DOSSIER MODAL
         ===================================================================== */}
      {dossierModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="executive-dossier-modal-title"
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#171512]/80 backdrop-blur-xs overflow-y-auto"
          onClick={() => setDossierModalOpen(false)}
        >
          <div
            className="bg-[#FBF8F3] dark:bg-[#181512] text-[#171512] dark:text-[#F5EFE6] border border-[#DCD2C2] dark:border-[#342C24] rounded-2xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#171512] dark:border-[#D89D70] pb-4">
              <div>
                <div className="text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-[#6B4423] dark:text-[#D89D70]">
                  EXECUTIVE ENGINEERING DOSSIER &amp; CAPABILITIES DECK
                </div>
                <h2
                  id="executive-dossier-modal-title"
                  className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5"
                >
                  {cmsSnapshot.siteMetadata.name}
                </h2>
                <p className="text-xs text-[#5C554E] dark:text-[#B8AFA6] mt-1 max-w-xl">
                  {cmsSnapshot.siteMetadata.heroIntro}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadExecutiveDossier}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-white dark:text-[#171512] text-xs font-extrabold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Print-Ready File</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFE7DA] dark:bg-[#26201A] text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  aria-label="Close Executive Dossier Modal"
                  onClick={() => setDossierModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#EFE7DA] dark:bg-[#26201A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dual Ventures Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F4EFE6] dark:bg-[#211C18] border border-[#E2D8C8] dark:border-[#332B23]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-[#6B4423] dark:text-[#A3E635]">
                    GiKPiK.tech · Software Engineering Studio
                  </span>
                  <Building2 className="w-4 h-4 text-[#6B4423] dark:text-[#A3E635]" />
                </div>
                <p className="text-xs text-[#5C554E] dark:text-[#C8BEB3]">
                  Turnkey web &amp; mobile applications, AI agent workflows, bilingual tender
                  PDF automation, and multi-vendor e-commerce platforms.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4EFE6] dark:bg-[#211C18] border border-[#E2D8C8] dark:border-[#332B23]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-[#6B4423] dark:text-[#D89D70]">
                    BuildIoT BD (buildiotbd.com) · IoT &amp; Hardware
                  </span>
                  <Cpu className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
                </div>
                <p className="text-xs text-[#5C554E] dark:text-[#C8BEB3]">
                  ESP32, Arduino, Raspberry Pi, industrial current/voltage sensors, and lab
                  starter kits shipped across all 64 districts in Bangladesh.
                </p>
              </div>
            </div>

            {/* Fixed-Scope Sprints Table */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2.5">
                Productized Fixed-Scope Engineering Sprints
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {sprintPackages.map((sp) => (
                  <div
                    key={sp.id}
                    className="p-3.5 rounded-xl bg-[#F4EFE6] dark:bg-[#211C18] border border-[#E2D8C8] dark:border-[#332B23]"
                  >
                    <div className="text-[10px] font-mono font-bold text-[#6B4423] dark:text-[#D89D70]">
                      {sp.duration} · {sp.priceUsd} ({sp.priceBdt})
                    </div>
                    <div className="text-xs font-extrabold mt-0.5">{sp.title}</div>
                    <div className="text-[11px] text-[#1F7A4C] dark:text-[#4EA470] font-bold mt-1">
                      ROI: {sp.roiHighlight}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Production Benchmarks */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4423] dark:text-[#D89D70] mb-2.5">
                Flagship Production Architectures &amp; Benchmarks
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {cmsSnapshot.projects.slice(0, 6).map((proj) => (
                  <div
                    key={proj.id}
                    className="p-3 rounded-xl bg-[#F4EFE6] dark:bg-[#211C18] border border-[#E2D8C8] dark:border-[#332B23]"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#6B4423] dark:text-[#D89D70]">
                      <span>{proj.category}</span>
                      <span>{proj.metricValue || proj.language}</span>
                    </div>
                    <div className="text-xs font-extrabold mt-0.5">{proj.name}</div>
                    <p className="text-[11px] text-[#5C554E] dark:text-[#B8AFA6] line-clamp-2 mt-0.5">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
