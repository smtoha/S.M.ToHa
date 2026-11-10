import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  ShoppingBag,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useLanguage } from '../context/language-context';

interface GiKPiKCompanyBannerProps {
  variant?: 'footer' | 'page';
}

type CompanyId = 'gikpik' | 'buildiot';

interface GiKPiKSolutionTab {
  id: string;
  companyId: CompanyId;
  icon: React.ReactNode;
  label: { en: string; bn: string };
  packageTitle: { en: string; bn: string };
  timeline: { en: string; bn: string };
  summary: { en: string; bn: string };
  deliverables: { en: string[]; bn: string[] };
}

const GIKPIK_SOLUTIONS: GiKPiKSolutionTab[] = [
  {
    id: 'web-app',
    companyId: 'gikpik',
    icon: <Globe className="w-3.5 h-3.5" />,
    label: {
      en: 'Web & Mobile Apps',
      bn: 'ওয়েব ও মোবাইল অ্যাপ',
    },
    packageTitle: {
      en: 'Business Starter & Full-Stack Web Systems',
      bn: 'বিজনেস স্টার্টার ও ফুল-স্ট্যাক ওয়েব সিস্টেম',
    },
    timeline: {
      en: '2–3 Weeks Delivery',
      bn: '২–৩ সপ্তাহে ডেলিভারি',
    },
    summary: {
      en: 'High-speed, responsive websites, SaaS portals, and mobile-ready web applications built with modern React, Next.js, and scalable cloud backends.',
      bn: 'আধুনিক, দ্রুতগতির ওয়েবসাইট, ড্যাশবোর্ড এবং মোবাইল-বান্ধব ওয়েব অ্যাপ্লিকেশন যা আপনার ব্যবসাকে অনলাইনে এগিয়ে রাখে।',
    },
    deliverables: {
      en: ['Custom UI/UX & Bilingual Ready', 'Admin Dashboard & Analytics', 'SEO & High-Speed Hosting Setup'],
      bn: ['কাস্টম ডিজাইন ও বাংলা/ইংরেজি সাপোর্ট', 'অ্যাডমিন প্যানেল ও অ্যানালিটিক্স', 'দ্রুতগতির হোস্টিং ও এসইও সেটআপ'],
    },
  },
  {
    id: 'automation',
    companyId: 'gikpik',
    icon: <Workflow className="w-3.5 h-3.5" />,
    label: {
      en: 'Process Automation',
      bn: 'প্রসেস অটোমেশন',
    },
    packageTitle: {
      en: 'Workflow & AI Process Automation',
      bn: 'ওয়ার্কফ্লো এবং এআই প্রসেস অটোমেশন',
    },
    timeline: {
      en: '3–5 Weeks Delivery',
      bn: '৩–৫ সপ্তাহে ডেলিভারি',
    },
    summary: {
      en: 'Eliminate repetitive manual tasks, spreadsheets, and bottlenecks with automated reporting, invoice/tender PDF generation, and AI agent workflows.',
      bn: 'ম্যানুয়াল ডেটা এন্ট্রি, রিপোর্ট তৈরি ও ইনভয়েসিং স্বয়ংক্রিয় করে সময় এবং অপারেশনাল খরচ বাঁচান।',
    },
    deliverables: {
      en: ['Automated PDF/Report Pipelines', 'WhatsApp/Email Bot Notifications', 'Custom API & ERP Sync'],
      bn: ['স্বয়ংক্রিয় পিডিএফ ও রিপোর্ট তৈরি', 'হোয়াটসঅ্যাপ ও ইমেইল অ্যালার্ট বট', 'কাস্টম এপিআই ইন্টিগ্রেশন'],
    },
  },
  {
    id: 'ecommerce',
    companyId: 'gikpik',
    icon: <ShoppingBag className="w-3.5 h-3.5" />,
    label: {
      en: 'E-Commerce',
      bn: 'ই-কমার্স সিস্টেম',
    },
    packageTitle: {
      en: 'Multi-Vendor & D2C E-Commerce Engine',
      bn: 'মাল্টি-ভেন্ডর ও ডিটুসি ই-কমার্স সিস্টেম',
    },
    timeline: {
      en: '3–5 Weeks Delivery',
      bn: '৩–৫ সপ্তাহে ডেলিভারি',
    },
    summary: {
      en: 'Complete online storefront with automated inventory tracking, courier integration, bKash/SSLCommerz/Stripe checkout, and order analytics.',
      bn: 'অর্ডার ম্যানেজমেন্ট, স্টক ট্র্যাকিং, পেমেন্ট গেটওয়ে এবং কুরিয়ার ইন্টিগ্রেশনসহ পূর্ণাঙ্গ অনলাইন স্টোর।',
    },
    deliverables: {
      en: ['Real-Time Stock & Order Tracking', 'Payment Gateway & Courier Sync', 'Conversion-Optimized Checkout'],
      bn: ['রিয়েল-টাইম স্টক ও অর্ডার ট্র্যাকিং', 'পেমেন্ট গেটওয়ে ও কুরিয়ার সংযোগ', 'সহজ ও দ্রুত চেকআউট অভিজ্ঞতা'],
    },
  },
  {
    id: 'custom-software',
    companyId: 'gikpik',
    icon: <Cpu className="w-3.5 h-3.5" />,
    label: {
      en: 'Custom Software & IoT',
      bn: 'কাস্টম সফটওয়্যার ও IoT',
    },
    packageTitle: {
      en: 'MVP Build, Custom ERP/POS & IoT Telemetry',
      bn: 'কাস্টম অফিস সফটওয়্যার, পিওএস ও আইওটি সিস্টেম',
    },
    timeline: {
      en: '4–6 Weeks Delivery',
      bn: '৪–৬ সপ্তাহে ডেলিভারি',
    },
    summary: {
      en: 'Tailored internal management software, POS/inventory portals, and ESP32 IoT telemetry systems engineered around your exact business rules.',
      bn: 'আপনার প্রতিষ্ঠানের নিজস্ব নিয়ম অনুযায়ী তৈরি কাস্টম অফিস ম্যানেজমেন্ট, পিওএস এবং স্মার্ট আইওটি মনিটরিং সিস্টেম।',
    },
    deliverables: {
      en: ['Role-Based Staff Access Control', 'Live Hardware/Cloud Telemetry', 'Dedicated Ongoing Maintenance'],
      bn: ['রোল-ভিত্তিক স্টাফ অ্যাক্সেস কন্ট্রোল', 'লাইভ ক্লাউড ও হার্ডওয়্যার টেলিমেট্রি', 'নিয়মিত মেইনটেন্যান্স ও সাপোর্ট'],
    },
  },
];

const BUILDIOT_SOLUTIONS: GiKPiKSolutionTab[] = [
  {
    id: 'iot-boards',
    companyId: 'buildiot',
    icon: <Cpu className="w-3.5 h-3.5" />,
    label: {
      en: 'ESP32 & Dev Boards',
      bn: 'ESP32 ও ডেভ বোর্ড',
    },
    packageTitle: {
      en: 'Microcontrollers, ESP32, Arduino & Raspberry Pi Boards',
      bn: 'মাইক্রোকন্ট্রোলার, ESP32, Arduino ও Raspberry Pi বোর্ড',
    },
    timeline: {
      en: '64 Districts Delivery',
      bn: '৬৪ জেলায় ডেলিভারি',
    },
    summary: {
      en: 'Authentic ESP32 Wi-Fi/BLE nodes, Arduino Uno/Mega/Nano, Raspberry Pi, and embedded development boards shipped across all 64 districts in Bangladesh via BuildIoT BD.',
      bn: 'বিল্ডআইওটি বিডি (BuildIoT BD)-এর মাধ্যমে সারা বাংলাদেশের ৬৪ জেলায় আসল ESP32, Arduino, Raspberry Pi এবং আইওটি ডেভেলপমেন্ট বোর্ড দ্রুত ডেলিভারি।',
    },
    deliverables: {
      en: ['ESP32, NodeMCU & Arduino Boards', 'Raspberry Pi & Edge Modules', 'COD, bKash & Nagad Checkout'],
      bn: ['ESP32, NodeMCU ও Arduino বোর্ড', 'Raspberry Pi ও এজ মডিউল', 'ক্যাশ অন ডেলিভারি, বিকাশ ও নগদ'],
    },
  },
  {
    id: 'sensors-modules',
    companyId: 'buildiot',
    icon: <Layers className="w-3.5 h-3.5" />,
    label: {
      en: 'Sensors & Modules',
      bn: 'সেন্সর ও মডিউল',
    },
    packageTitle: {
      en: 'Industrial & Maker Sensors, Relays, Motors & Power',
      bn: 'সেন্সর, রিলে, মোটর ড্রাইভার ও পাওয়ার মডিউল',
    },
    timeline: {
      en: 'In-Stock · Fast Dispatch',
      bn: 'স্টকে আছে · দ্রুত শিপমেন্ট',
    },
    summary: {
      en: 'Current/voltage telemetry sensors, ultrasonic & environmental sensors, relay modules, RTCs, motor drivers, and Li-Po/18650 power components for robotics and smart systems.',
      bn: 'রোবোটিক্স, স্মার্ট এনার্জি এবং অটোমেশন প্রজেক্টের জন্য কারেন্ট/ভোল্টেজ সেন্সর, আল্ট্রাসনিক, রিলে, মোটর ড্রাইভার এবং ব্যাটারি/পাওয়ার মডিউল।',
    },
    deliverables: {
      en: ['Current, Voltage & Env Sensors', 'Motors, Drivers & Relay Modules', 'OLED/LCD Displays & Passives'],
      bn: ['কারেন্ট, ভোল্টেজ ও পরিবেশ সেন্সর', 'মোটর, ড্রাইভার ও রিলে মডিউল', 'ডিসপ্লে ও ইলেকট্রনিক কম্পোনেন্ট'],
    },
  },
  {
    id: 'starter-kits',
    companyId: 'buildiot',
    icon: <ShoppingBag className="w-3.5 h-3.5" />,
    label: {
      en: 'Starter & Maker Kits',
      bn: 'স্টার্টার ও মেকার কিট',
    },
    packageTitle: {
      en: 'Arduino & ESP32 Learning Kits, 3D Filaments & Lab Tools',
      bn: 'Arduino ও ESP32 লার্নিং কিট, 3D ফিলামেন্ট ও টুলস',
    },
    timeline: {
      en: 'Student & Lab Ready',
      bn: 'শিক্ষার্থী ও ল্যাব রেডি',
    },
    summary: {
      en: 'Curated IoT and robotics starter kits, 3D printing filaments, soldering stations, and step-by-step project tutorials tailored for CSE/EEE students and makers.',
      bn: 'সিএসই/ইইই শিক্ষার্থী এবং হবিস্টদের জন্য পূর্ণাঙ্গ Arduino ও ESP32 লার্নিং কিট, 3D প্রিন্টিং ফিলামেন্ট, সোল্ডারিং টুলস এবং প্রজেক্ট টিউটোরিয়াল।',
    },
    deliverables: {
      en: ['All-in-One IoT & Sensor Kits', '3D Printing Filaments & Tools', 'Free Bangla/EN Project Guides'],
      bn: ['অল-ইন-ওয়ান IoT ও সেন্সর কিট', '3D প্রিন্টিং ফিলামেন্ট ও মেকার টুলস', 'ফ্রি প্রজেক্ট গাইড ও টিউটোরিয়াল'],
    },
  },
  {
    id: 'bulk-lab-quote',
    companyId: 'buildiot',
    icon: <Workflow className="w-3.5 h-3.5" />,
    label: {
      en: 'Lab & Bulk Supply',
      bn: 'ল্যাব ও বাল্ক সাপ্লাই',
    },
    packageTitle: {
      en: 'University Lab, Robotics Club & Corporate Hardware Supply',
      bn: 'বিশ্ববিদ্যালয় ল্যাব, রোবোটিক্স ক্লাব ও কর্পোরেট হার্ডওয়্যার সাপ্লাই',
    },
    timeline: {
      en: 'Custom Institutional Quote',
      bn: 'কাস্টম ইনস্টিটিউশনাল কোটেশন',
    },
    summary: {
      en: 'Sourcing hardware for a university lab, thesis batch, or R&D prototype? Request custom institutional pricing and bundled equipment delivery from BuildIoT BD.',
      bn: 'বিশ্ববিদ্যালয়ের ল্যাব, থিসিস প্রজেক্ট বা রিসার্চ টিমের জন্য একসাথে হার্ডওয়্যার প্রয়োজন? BuildIoT BD থেকে বিশেষ ছাড়ে বাল্ক কোটেশন ও সাপ্লাই নিন।',
    },
    deliverables: {
      en: ['Wholesale Institutional Pricing', 'Custom Thesis & R&D BOM Sourcing', 'Dedicated Technical Support'],
      bn: ['পাইকারি ও প্রাতিষ্ঠানিক মূল্যছাড়', 'থিসিস ও R&D প্রজেক্টের ফুল পার্টস', 'ডেডিকেটেড টেকনিক্যাল সাপোর্ট'],
    },
  },
];

const MARQUEE_ITEMS_EN = [
  'GIKPIK.TECH · SOFTWARE AGENCY',
  'BUILDIOTBD.COM · IOT & HARDWARE STORE',
  'WEB & MOBILE APPS',
  'ESP32, ARDUINO & RASPBERRY PI',
  'AI & WORKFLOW AUTOMATION',
  'SENSORS, STARTER KITS & 3D FILAMENTS',
  '64-DISTRICT DELIVERY IN BANGLADESH',
];

const MARQUEE_ITEMS_BN = [
  'GIKPIK.TECH (গিকপিক সফটওয়্যার)',
  'BUILDIOTBD.COM (বিল্ডআইওটি বিডি)',
  'ওয়েব ও মোবাইল অ্যাপ ডেভেলপমেন্ট',
  'ESP32, ARDUINO ও সেন্সর স্টোর',
  'প্রসেস ও এআই অটোমেশন',
  'সারা বাংলাদেশের ৬৪ জেলায় হার্ডওয়্যার ডেলিভারি',
];

export const GiKPiKCompanyBanner: React.FC<GiKPiKCompanyBannerProps> = ({
  variant = 'footer',
}) => {
  const { language } = useLanguage();
  const [activeCompany, setActiveCompany] = useState<CompanyId>('gikpik');
  const [activeTabId, setActiveTabId] = useState<string>('web-app');

  const currentSolutions =
    activeCompany === 'buildiot' ? BUILDIOT_SOLUTIONS : GIKPIK_SOLUTIONS;

  const activeTab =
    currentSolutions.find((item) => item.id === activeTabId) || currentSolutions[0];

  const handleSelectCompany = (company: CompanyId) => {
    setActiveCompany(company);
    setActiveTabId(company === 'buildiot' ? BUILDIOT_SOLUTIONS[0].id : GIKPIK_SOLUTIONS[0].id);
  };

  const gikpikBaseUrl = 'https://rakibulx33.github.io/gikpik/bn/';
  const gikpikContactUrl = 'https://rakibulx33.github.io/gikpik/bn/#contact';
  const gikpikEnglishUrl = 'https://rakibulx33.github.io/gikpik/';
  const buildIotUrl = 'https://buildiotbd.com/';

  const marqueeItems = language === 'bn' ? MARQUEE_ITEMS_BN : MARQUEE_ITEMS_EN;

  return (
    <div
      className={`gikpik-cut-glow rounded-2xl border ${
        variant === 'footer'
          ? 'bg-gradient-to-br from-[#1C1814] via-[#171411] to-[#1D2415] border-[#332B22] text-[#F4EEE5]'
          : 'bg-gradient-to-br from-[#1C1814] via-[#181512] to-[#1D2415] border-[#332B22] text-[#F4EEE5]'
      } p-5 sm:p-6 shadow-xl mb-7 relative overflow-hidden`}
    >
      {/* Subtle radial lime & copper glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(163, 230, 53, 0.35) 0%, rgba(189, 135, 93, 0.15) 50%, transparent 75%)',
        }}
      />

      {/* Top Infinite Marquee Ticker featuring both GiKPiK.tech & BuildIoT BD */}
      <div className="overflow-hidden border-b border-[#2E2720] pb-3 mb-5 select-none">
        <div className="animate-gikpik-marquee flex items-center gap-6 text-[10px] font-extrabold tracking-[0.2em] uppercase text-[#A3E635]/85">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2.5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 6 Columns: Dual Company Showcase (GiKPiK.tech + BuildIoT BD side-by-side) */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#A3E635]/15 border border-[#A3E635]/35 text-[#BEF264] text-[10.5px] font-extrabold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5 text-[#A3E635]" />
              <span>
                {language === 'bn'
                  ? 'আমাদের দুই কোম্পানি · GiKPiK.tech ও BuildIoT BD'
                  : 'Our Companies · GiKPiK.tech & BuildIoT BD'}
              </span>
            </span>

            <span className="text-[11px] font-semibold text-[#D6CCC0]">
              {language === 'bn'
                ? 'সফটওয়্যার এজেন্সি  ·  আইওটি হার্ডওয়্যার স্টোর'
                : 'Software Studio  ·  IoT Hardware Store'}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug text-balance">
            {language === 'bn' ? (
              <>
                সফটওয়্যার প্রজেক্টে <span className="text-[#BEF264]">GiKPiK.tech</span> এবং আইওটি ও হার্ডওয়্যারে{' '}
                <span className="text-[#D89D70]">BuildIoT BD</span>
              </>
            ) : (
              <>
                Software Engineering with <span className="text-[#BEF264]">GiKPiK.tech</span> &amp; IoT Hardware via{' '}
                <span className="text-[#D89D70]">BuildIoT BD</span>
              </>
            )}
          </h3>

          <p className="text-xs sm:text-[13px] text-[#B8AFA6] leading-relaxed">
            {language === 'bn'
              ? 'এস.এম. তোহার নেতৃত্বে আমাদের দুটি প্রতিষ্ঠান পরিচালিত হয়—কাস্টম ওয়েব অ্যাপ, অটোমেশন ও ই-কমার্স সফটওয়্যারের জন্য GiKPiK.tech এবং সারা বাংলাদেশে ESP32, Arduino, সেন্সর ও রোবোটিক্স হার্ডওয়্যার সরবরাহের জন্য BuildIoT BD (buildiotbd.com)।'
              : 'Alongside individual research and engineering, S.M. Toha leads two dedicated ventures: GiKPiK.tech for turnkey web apps, AI workflow automation & custom software, and BuildIoT BD (buildiotbd.com) for ESP32, Arduino, sensors, and IoT hardware across all 64 districts in Bangladesh.'}
          </p>

          {/* Side-by-Side Twin Company Cards: GiKPiK.tech | BuildIoT BD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Company 1: GiKPiK.tech */}
            <div
              onClick={() => handleSelectCompany('gikpik')}
              className={`rounded-xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                activeCompany === 'gikpik'
                  ? 'bg-[#1D2415]/90 border-[#A3E635]/60 shadow-md'
                  : 'bg-[#181512]/80 border-[#332B22] hover:border-[#A3E635]/40'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#BEF264] tracking-tight">
                    GiKPiK.tech
                  </span>
                  <span className="text-[10px] font-semibold text-[#A3E635]">
                    {language === 'bn' ? 'সফটওয়্যার এজেন্সি' : 'Software Agency'}
                  </span>
                </div>
                <p className="text-[11px] text-[#C8BEB3] leading-relaxed">
                  {language === 'bn'
                    ? 'ওয়েব ও মোবাইল অ্যাপ, এআই অটোমেশন, ই-কমার্স এবং কাস্টম ইআরপি/পিওএস সফটওয়্যার।'
                    : 'Turnkey web & mobile apps, AI process automation, multi-vendor e-commerce & ERP/POS.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <a
                  href={gikpikContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#A3E635] hover:bg-[#BEF264] text-[#141A08] text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{language === 'bn' ? 'GiKPiK সাইট' : 'Visit GiKPiK.tech'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={gikpikEnglishUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#25201B] hover:bg-[#312A23] text-[#E6DDD2] border border-[#3D342B] text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>EN</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href={gikpikBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#25201B] hover:bg-[#312A23] text-[#E6DDD2] border border-[#3D342B] text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>বাংলা</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Company 2: BuildIoT BD (https://buildiotbd.com/) */}
            <div
              onClick={() => handleSelectCompany('buildiot')}
              className={`rounded-xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                activeCompany === 'buildiot'
                  ? 'bg-[#261D16]/95 border-[#D89D70]/70 shadow-md'
                  : 'bg-[#181512]/80 border-[#332B22] hover:border-[#D89D70]/45'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#F3C69F] tracking-tight">
                    BuildIoT BD
                  </span>
                  <span className="text-[10px] font-semibold text-[#D89D70]">
                    {language === 'bn' ? 'আইওটি ও হার্ডওয়্যার' : 'IoT & Hardware'}
                  </span>
                </div>
                <p className="text-[11px] text-[#C8BEB3] leading-relaxed">
                  {language === 'bn'
                    ? 'ESP32, Arduino, Raspberry Pi, সেন্সর, স্টার্টার কিট ও ৬৪ জেলায় হার্ডওয়্যার ডেলিভারি।'
                    : 'ESP32, Arduino, Raspberry Pi, sensors, maker kits & 64-district hardware delivery in BD.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <a
                  href={buildIotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D89D70] hover:bg-[#E5B087] text-[#171512] text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{language === 'bn' ? 'BuildIoTBD.com দেখুন' : 'Visit BuildIoTBD.com'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectCompany('buildiot');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#25201B] hover:bg-[#312A23] text-[#E6DDD2] border border-[#3D342B] text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{language === 'bn' ? 'হার্ডওয়্যার লিস্ট' : 'Hardware & Kits'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 6 Columns: Interactive Company & Solutions Explorer (Switch between GiKPiK & BuildIoT BD) */}
        <div className="lg:col-span-6 bg-[#14110E]/90 border border-[#2E2720] rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            {/* Company Switcher Tabs */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#1E1915] border border-[#2E2720]">
              <button
                type="button"
                onClick={() => handleSelectCompany('gikpik')}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCompany === 'gikpik'
                    ? 'bg-[#A3E635] text-[#141A08]'
                    : 'text-[#B8AFA6] hover:text-white'
                }`}
              >
                {language === 'bn' ? 'GiKPiK.tech (সফটওয়্যার)' : 'GiKPiK.tech (Software)'}
              </button>
              <button
                type="button"
                onClick={() => handleSelectCompany('buildiot')}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCompany === 'buildiot'
                    ? 'bg-[#D89D70] text-[#171512]'
                    : 'text-[#B8AFA6] hover:text-white'
                }`}
              >
                {language === 'bn' ? 'BuildIoT BD (হার্ডওয়্যার)' : 'BuildIoT BD (Hardware)'}
              </button>
            </div>

            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded tabular-nums ${
                activeCompany === 'buildiot'
                  ? 'text-[#F3C69F] bg-[#D89D70]/15'
                  : 'text-[#A3E635] bg-[#A3E635]/10'
              }`}
            >
              {activeTab.timeline[language]}
            </span>
          </div>

          {/* Interactive Solution / Hardware Category Tabs */}
          <div
            className="flex flex-wrap gap-1.5 mb-3.5"
            role="tablist"
            aria-label={
              activeCompany === 'buildiot'
                ? 'BuildIoT BD hardware categories'
                : 'GiKPiK agency solutions'
            }
          >
            {currentSolutions.map((tab) => {
              const isSelected = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? activeCompany === 'buildiot'
                        ? 'bg-[#D89D70] text-[#171512] shadow-xs'
                        : 'bg-[#A3E635] text-[#141A08] shadow-xs'
                      : 'bg-[#211C18] text-[#B8AFA6] hover:text-white border border-[#312922]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label[language]}</span>
                </button>
              );
            })}
          </div>

          {/* Animated Tab Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeCompany}-${activeTab.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2.5"
            >
              <div className="text-sm font-extrabold text-white">
                {activeTab.packageTitle[language]}
              </div>
              <p className="text-xs text-[#A8A096] leading-relaxed">
                {activeTab.summary[language]}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {activeTab.deliverables[language].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 text-[11px] text-[#E6DDD2] bg-[#1E1A16] border border-[#2C251F] rounded-lg px-2.5 py-1.5"
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        activeCompany === 'buildiot' ? 'text-[#D89D70]' : 'text-[#A3E635]'
                      }`}
                    />
                    <span className="truncate">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#26201A]">
                <a
                  href={activeCompany === 'buildiot' ? buildIotUrl : gikpikBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D6CCC0] hover:text-white underline-offset-4 hover:underline"
                >
                  <span>
                    {activeCompany === 'buildiot'
                      ? language === 'bn'
                        ? 'buildiotbd.com স্টোরে অর্ডার করুন'
                        : 'Browse Store at buildiotbd.com'
                      : language === 'bn'
                        ? 'GiKPiK.tech ওয়েবসাইট দেখুন'
                        : 'Explore GiKPiK.tech Studio'}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const companyName =
                      activeCompany === 'buildiot' ? 'BuildIoT BD (buildiotbd.com)' : 'GiKPiK.tech';
                    const subjectText =
                      language === 'bn'
                        ? `${companyName} ইনকোয়ারি: ${activeTab.packageTitle.bn} (${activeTab.timeline.bn})`
                        : `${companyName} Inquiry: ${activeTab.packageTitle.en} (${activeTab.timeline.en})`;
                    const messageText =
                      language === 'bn'
                        ? `হ্যালো এস.এম. তোহা ও ${companyName} টিম,\n\nআমরা "${activeTab.packageTitle.bn}" (${activeTab.timeline.bn}) বিষয়ে আগ্রহী। প্রয়োজনীয় বিষয়সমূহ: ${activeTab.deliverables.bn.join(', ')}।\n\nঅনুগ্রহ করে মূল্য ও পরবর্তী ধাপ সম্পর্কে জানান।`
                        : `Hi S.M. Toha & ${companyName} Team,\n\nWe are interested in "${activeTab.packageTitle.en}" (${activeTab.timeline.en}) including: ${activeTab.deliverables.en.join(', ')}.\n\nPlease share availability and pricing details.`;

                    window.dispatchEvent(
                      new CustomEvent('gikpik-prefill-contact', {
                        detail: {
                          packageId: activeTab.id,
                          subject: subjectText,
                          message: messageText,
                          openModal: variant === 'footer',
                        },
                      })
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCompany === 'buildiot'
                      ? 'bg-[#D89D70]/20 hover:bg-[#D89D70] text-[#F3C69F] hover:text-[#171512] border border-[#D89D70]/50'
                      : 'bg-[#A3E635]/20 hover:bg-[#A3E635] text-[#BEF264] hover:text-[#141A08] border border-[#A3E635]/45'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {activeCompany === 'buildiot'
                      ? language === 'bn'
                        ? 'হার্ডওয়্যার / ল্যাব কোটেশন নিন'
                        : 'Request Hardware / Lab Quote'
                      : language === 'bn'
                        ? 'এই প্যাকেজের কোটেশন নিন (Auto-Fill)'
                        : 'Get Instant Quote for This Package'}
                  </span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

