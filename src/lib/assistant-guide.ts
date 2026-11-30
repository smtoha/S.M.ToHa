import { FunctionDeclaration, Type } from '@google/genai';
import {
  siteMetadata,
  projects,
  experienceItems,
  serviceItems,
  skillItems,
  researchItems,
  principles,
} from './site-data.js';

export type AssistantModelMode = 'fast' | 'general' | 'complex';

export const MODEL_BY_MODE: Record<AssistantModelMode, string> = {
  fast: 'gemini-3.1-flash-lite',
  general: 'gemini-3.8-flash',
  complex: 'gemini-4-argon',
};

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export type SuggestedPageId = 'home' | 'about' | 'projects' | 'experience' | 'research' | 'contact';

export type AgentAction =
  | {
      type: 'navigate';
      page: SuggestedPageId;
      label: string;
    }
  | {
      type: 'filter_projects';
      category?: string;
      tag?: string | null;
      searchQuery?: string;
      label: string;
    }
  | {
      type: 'open_case_study';
      projectId: string;
      projectName: string;
      label: string;
    }
  | {
      type: 'set_theme';
      theme: 'light' | 'dark' | 'toggle';
      label: string;
    }
  | {
      type: 'set_language';
      language: 'en' | 'bn' | 'toggle';
      label: string;
    }
  | {
      type: 'open_contact';
      label: string;
    }
  | {
      type: 'start_tour';
      label: string;
    }
  | {
      type: 'prefill_gikpik_brief';
      packageId: string;
      subject: string;
      message: string;
      label: string;
    };

export interface DynamicPortfolioRuntimeContext {
  currentPage?: string;
  currentTheme?: string;
  history?: ChatTurn[];
  executedActions?: AgentAction[];
  liveProjects?: typeof projects;
  liveMetadata?: Partial<typeof siteMetadata>;
  githubStats?: {
    publicRepos?: number;
    followers?: number;
    totalStars?: number;
    topRepos?: Array<{
      name: string;
      stars: number;
      language?: string | null;
      description?: string | null;
    }>;
  };
}

export interface TourStep {
  page: SuggestedPageId;
  targetSelector?: string;
  title: { en: string; bn: string };
  narration: { en: string; bn: string };
  clientValueBadge: { en: string; bn: string };
  highlightAction?: {
    label: { en: string; bn: string };
    action: AgentAction;
  };
}

export const GIKPIK_PROJECT_BRIEFS: Record<
  string,
  {
    label: { en: string; bn: string };
    subject: { en: string; bn: string };
    message: { en: string; bn: string };
  }
> = {
  'web-app': {
    label: { en: 'SaaS / Web App Quote', bn: 'ওয়েব ও SaaS অ্যাপ কোটেশন' },
    subject: {
      en: 'GiKPiK Inquiry: Web & SaaS Application Build (2–3 Weeks)',
      bn: 'GiKPiK প্রজেক্ট ইনকোয়ারি: ওয়েব ও SaaS অ্যাপ্লিকেশন (২–৩ সপ্তাহ)',
    },
    message: {
      en: 'Hi S.M. Toha & GiKPiK Team,\n\nWe are looking to build a high-speed Web / SaaS application with a custom UI, admin dashboard, and cloud deployment. Please share your availability and estimated quote for a 2–3 week sprint.',
      bn: 'হ্যালো এস.এম. তোহা ও GiKPiK টিম,\n\nআমরা আমাদের ব্যবসার জন্য একটি আধুনিক ওয়েব অ্যাপ্লিকেশন এবং অ্যাডমিন ড্যাশবোর্ড তৈরি করতে চাই। অনুগ্রহ করে ২–৩ সপ্তাহের ডেলিভারি ও বাজেট সম্পর্কে জানান।',
    },
  },
  automation: {
    label: { en: 'AI & Workflow Automation', bn: 'এআই ও প্রসেস অটোমেশন' },
    subject: {
      en: 'GiKPiK Inquiry: AI & Workflow Process Automation (3–5 Weeks)',
      bn: 'GiKPiK প্রজেক্ট ইনকোয়ারি: এআই ও ওয়ার্কফ্লো অটোমেশন (৩–৫ সপ্তাহ)',
    },
    message: {
      en: 'Hi S.M. Toha & GiKPiK Team,\n\nWe want to automate our internal document/PDF pipelines, reporting, and API workflows using AI automation. Let us schedule a quick discovery call to scope the project.',
      bn: 'হ্যালো এস.এম. তোহা ও GiKPiK টিম,\n\nআমাদের প্রতিষ্ঠানের ম্যানুয়াল রিপোর্ট, পিডিএফ জেনারেশন এবং ওয়ার্কফ্লো অটোমেট করতে চাই। প্রজেক্টটি শুরু করার বিষয়ে আলোচনা করতে চাই।',
    },
  },
  ecommerce: {
    label: { en: 'E-Commerce Platform', bn: 'ই-কমার্স প্ল্যাটফর্ম' },
    subject: {
      en: 'GiKPiK Inquiry: Multi-Vendor / D2C E-Commerce Platform',
      bn: 'GiKPiK প্রজেক্ট ইনকোয়ারি: মাল্টি-ভেন্ডর / ই-কমার্স সিস্টেম',
    },
    message: {
      en: 'Hi S.M. Toha & GiKPiK Team,\n\nWe are interested in launching a custom e-commerce platform similar to ShopixxoBD with real-time inventory, payment gateway, and courier sync. Please share the next steps.',
      bn: 'হ্যালো এস.এম. তোহা ও GiKPiK টিম,\n\nআমরা পেমেন্ট গেটওয়ে, কুরিয়ার ইন্টিগ্রেশন এবং রিয়েল-টাইম স্টক ট্র্যাকিংসহ একটি পূর্ণাঙ্গ ই-কমার্স স্টোর তৈরি করতে আগ্রহী।',
    },
  },
  'custom-software': {
    label: { en: 'Custom ERP / IoT System', bn: 'কাস্টম সফটওয়্যার ও IoT' },
    subject: {
      en: 'GiKPiK Inquiry: Custom ERP / POS & IoT Telemetry Solution',
      bn: 'GiKPiK প্রজেক্ট ইনকোয়ারি: কাস্টম অফিস সফটওয়্যার ও IoT সিস্টেম',
    },
    message: {
      en: 'Hi S.M. Toha & GiKPiK Team,\n\nWe need a tailored enterprise management / IoT telemetry system engineered around our workflow. We would love to discuss architecture and timelines with your team.',
      bn: 'হ্যালো এস.এম. তোহা ও GiKPiK টিম,\n\nআমাদের প্রতিষ্ঠানের জন্য কাস্টম ইআরপি/পিওএস অথবা স্মার্ট আইওটি মনিটরিং সিস্টেম তৈরি করতে চাই। বিস্তারিত আলোচনার জন্য যোগাযোগ করছি।',
    },
  },
  'buildiot-hardware': {
    label: { en: 'BuildIoT BD Hardware', bn: 'BuildIoT হার্ডওয়্যার' },
    subject: {
      en: 'BuildIoT BD Inquiry: ESP32 / Sensors / Lab Hardware Supply',
      bn: 'BuildIoT BD ইনকোয়ারি: ESP32 / সেন্সর / ল্যাব হার্ডওয়্যার অর্ডার',
    },
    message: {
      en: 'Hi S.M. Toha & BuildIoT BD Team,\n\nWe would like to source microcontrollers (ESP32/Arduino), IoT sensors, or robotics lab hardware via BuildIoT BD (https://buildiotbd.com/). Please share availability and pricing.',
      bn: 'হ্যালো এস.এম. তোহা ও BuildIoT BD টিম,\n\nআমরা BuildIoT BD (https://buildiotbd.com/) থেকে ESP32, Arduino, সেন্সর মডিউল বা ল্যাব ইকুইপমেন্ট সংগ্রহ করতে চাই। অনুগ্রহ করে স্টক ও কোটেশন সম্পর্কে জানান।',
    },
  },
};

export function getDynamicQuickPrompts(
  activePage: string = 'home',
  language: 'en' | 'bn' = 'en'
): string[] {
  const pageKey = (activePage || 'home').toLowerCase();

  if (language === 'bn') {
    switch (pageKey) {
      case 'projects':
        return [
          'OrderFlow AI কেস স্টাডি ও আর্কিটেকচার দেখাও',
          'ESP32 ও IoT প্রজেক্টগুলো ফিল্টার করো',
          'ShopixxoBD ই-কমার্স কীভাবে কাজ করে?',
          'BongoScript কম্পাইলার পাইপলাইন ব্যাখ্যা করো',
        ];
      case 'about':
        return [
          'এস.এম. তোহার ১৮টি প্রযুক্তি ও দক্ষতা কী কী?',
          'তাঁর ৪টি প্রকৌশল নীতিমালা কী?',
          'ড্যাফোডিল ইউনিভার্সিটিতে তাঁর সিএসই শিক্ষা সম্পর্কে বলো',
          'তাঁর কোম্পানি GiKPiK ও BuildIoT BD সম্পর্কে বলো',
        ];
      case 'experience':
        return [
          '৪-ধাপের প্রজেক্ট ডেলিভারি ওয়ার্কফ্লো ব্যাখ্যা করো',
          '২০২২ থেকে তাঁর ফ্রিল্যান্স অভিজ্ঞতা কেমন?',
          'ক্লায়েন্ট প্রজেক্টে কত সপ্তাহ সময় লাগে?',
          'GiKPiK ওয়েব অ্যাপ প্রজেক্ট কোটেশন নিন',
        ];
      case 'research':
        return [
          'NILM ডিপ লার্নিং গবেষণা কীভাবে কাজ করে?',
          'স্মার্ট কৃষি ও হিমাগার IoT সিস্টেমটি কী?',
          'গিটহাব রিপোজিটরি এবং স্টার সংখ্যা কত?',
          'গবেষণা সহযোগিতার জন্য কন্টাক্ট মডাল খোলো',
        ];
      case 'contact':
        return [
          'GiKPiK ওয়েব অ্যাপ প্রজেক্ট কোটেশন নিন',
          'BuildIoT BD হার্ডওয়্যার অর্ডারের ফর্ম পূরণ করো',
          'এস.এম. তোহার ইমেইল ও লিংকডইন দাও',
          '৩০ সেকেন্ডের ইন্টারেক্টিভ ট্যুর দিন',
        ];
      default:
        return [
          '৩০ সেকেন্ডের ইন্টারেক্টিভ ট্যুর দিন',
          'GiKPiK.tech ও BuildIoT BD কোম্পানি সম্পর্কে বলো',
          'AI এবং ESP32 IoT প্রজেক্টগুলো দেখান',
          'OrderFlow AI কেস স্টাডি খোলো',
        ];
    }
  }

  switch (pageKey) {
    case 'projects':
      return [
        'Open OrderFlow AI case study & architecture',
        'Filter ESP32 & IoT projects on the page',
        'How is the ShopixxoBD storefront built?',
        'Explain the BongoScript compiler pipeline',
      ];
    case 'about':
      return [
        'Break down S.M. Toha’s 18 technical skills',
        'What are his 4 core engineering principles?',
        'Tell me about his ventures GiKPiK & BuildIoT BD',
        'Show projects built with Python & FastAPI',
      ];
    case 'experience':
      return [
        'Explain his 4-step client delivery workflow',
        'Summarize his freelance track record since 2022',
        'Get a GiKPiK Web & SaaS project quote',
        'Jump to his Research Lab & GitHub stats',
      ];
    case 'research':
      return [
        'How does sequence-to-point NILM disaggregation work?',
        'Explain Smart Agricultural cold-storage IoT',
        'How many GitHub stars & top repos does he have?',
        'Open contact modal for research collaboration',
      ];
    case 'contact':
      return [
        'Get a GiKPiK Web & SaaS project quote',
        'Pre-fill BuildIoT BD hardware supply inquiry',
        'What is S.M. Toha’s direct email & availability?',
        'Give me a 30-second interactive tour',
      ];
    default:
      return [
        'Give me a 30-second interactive tour',
        'Tell me about GiKPiK.tech & BuildIoT BD',
        'Show S.M. Toha’s AI & ESP32 IoT projects',
        'Open OrderFlow AI case study & architecture',
      ];
  }
}

export const INTERACTIVE_TOUR_STEPS: TourStep[] = [
  {
    page: 'home',
    targetSelector: 'header, h1',
    title: {
      en: '1/6 · Executive Overview, GiKPiK & BuildIoT BD',
      bn: '১/৬ · মূল ওভারভিউ, GiKPiK ও BuildIoT BD',
    },
    clientValueBadge: {
      en: 'Full-Stack · AI · IoT Engineering',
      bn: 'ফুল-স্ট্যাক · AI · IoT ইঞ্জিনিয়ারিং',
    },
    narration: {
      en: "Welcome! I'm TohaBot. S.M. Toha leads GiKPiK.tech for custom software & AI automation and BuildIoT BD (buildiotbd.com) for ESP32 & robotics hardware. Let me walk you through his portfolio!",
      bn: 'স্বাগতম! আমি TohaBot। এস.এম. তোহা সফটওয়্যার ও এআই অটোমেশনের জন্য GiKPiK.tech এবং আইওটি হার্ডওয়্যারের জন্য BuildIoT BD পরিচালনা করেন। চলুন ঘুরে দেখি!',
    },
    highlightAction: {
      label: { en: 'Get SaaS / Web App Quote', bn: 'ওয়েব অ্যাপ কোটেশন নিন' },
      action: {
        type: 'prefill_gikpik_brief',
        packageId: 'web-app',
        subject: GIKPIK_PROJECT_BRIEFS['web-app'].subject.en,
        message: GIKPIK_PROJECT_BRIEFS['web-app'].message.en,
        label: 'Pre-filled GiKPiK Web & SaaS Project Brief',
      },
    },
  },
  {
    page: 'projects',
    targetSelector: '.paper-card',
    title: {
      en: '2/6 · Production Systems & Case Studies',
      bn: '২/৬ · প্রোডাকশন প্রজেক্ট ও কেস স্টাডি',
    },
    clientValueBadge: {
      en: 'Proven E-Commerce, FinTech & AI Delivery',
      bn: 'ই-কমার্স, ফিনটেক ও এআই প্রজেক্ট',
    },
    narration: {
      en: 'Explore the project archive, including OrderFlow AI, BongoScript and Synapse. Click any project to inspect its architecture and case study!',
      bn: 'এখানে প্রজেক্ট আর্কাইভ রয়েছে—OrderFlow AI, BongoScript এবং Synapse সহ। যেকোনো প্রজেক্টে ক্লিক করে এর আর্কিটেকচার ও কেস স্টাডি দেখুন!',
    },
    highlightAction: {
      label: { en: 'Open OrderFlow AI Case Study', bn: 'OrderFlow AI কেস স্টাডি খোলো' },
      action: {
        type: 'open_case_study',
        projectId: 'orderflow-ai',
        projectName: 'OrderFlow AI',
        label: 'Opened OrderFlow AI Case Study Drawer',
      },
    },
  },
  {
    page: 'about',
    targetSelector: '.paper-card',
    title: {
      en: '3/6 · 18-Technology Stack & Architecture',
      bn: '৩/৬ · ১৮টি প্রযুক্তি ও ইঞ্জিনিয়ারিং নীতিমালা',
    },
    clientValueBadge: {
      en: 'React · Next.js · Python · FastAPI · ESP32',
      bn: 'React · Next.js · Python · FastAPI · ESP32',
    },
    narration: {
      en: 'Our engineering stack spans TypeScript, React, Next.js, Node.js, Python, FastAPI, PostgreSQL, MongoDB, Docker, and ESP32 firmware—built with clean architecture and dependable production delivery.',
      bn: 'আমাদের টেক স্ট্যাকে রয়েছে TypeScript, React, Next.js, Node.js, Python, FastAPI, MongoDB, PostgreSQL এবং ESP32 হার্ডওয়্যার—যা আপনার প্রজেক্টকে রাখে দ্রুত ও নিরাপদ।',
    },
  },
  {
    page: 'experience',
    targetSelector: '.paper-card',
    title: {
      en: '4/6 · 4-Step Client Delivery Workflow',
      bn: '৪/৬ · ৪-ধাপের প্রজেক্ট ডেলিভারি ওয়ার্কফ্লো',
    },
    clientValueBadge: {
      en: 'Transparent Milestones · 2–6 Weeks',
      bn: 'স্বচ্ছ মাইলস্টোন · ২–৬ সপ্তাহে ডেলিভারি',
    },
    narration: {
      en: 'Since 2022, S.M. Toha has delivered full-stack software for local and international clients using a disciplined 4-step workflow: Specification, Architecture, Iterative Build, and Cloud Deployment.',
      bn: '২০২২ সাল থেকে এস.এম. তোহা ৪-ধাপের সুশৃঙ্খল ওয়ার্কফ্লো অনুসরণ করে দেশি ও আন্তর্জাতিক ক্লায়েন্টদের জন্য সফটওয়্যার ডেলিভারি দিয়ে আসছেন।',
    },
  },
  {
    page: 'research',
    targetSelector: '.paper-card',
    title: {
      en: '5/6 · Applied AI & IoT R&D Lab',
      bn: '৫/৬ · গবেষণা ও স্মার্ট IoT ল্যাব',
    },
    clientValueBadge: {
      en: 'Deep Learning · Edge IoT · Computer Vision',
      bn: 'ডিপ লার্নিং · এজ IoT · কম্পিউটার ভিশন',
    },
    narration: {
      en: 'Need deep technical innovation? Our R&D covers Non-Intrusive Load Monitoring, Smart Agricultural cold-storage telemetry, and Edge Computer Vision.',
      bn: 'আপনার প্রজেক্টে কি উন্নত গবেষণা বা হার্ডওয়্যার ইন্টিগ্রেশন প্রয়োজন? আমাদের ল্যাবে NILM, স্মার্ট কৃষি আইওটি এবং কম্পিউটার ভিশন নিয়ে কাজ চলছে।',
    },
  },
  {
    page: 'contact',
    targetSelector: '.gikpik-cut-glow',
    title: {
      en: '6/6 · Start Your Project with GiKPiK & BuildIoT BD',
      bn: '৬/৬ · GiKPiK ও BuildIoT BD-এর সাথে প্রজেক্ট শুরু করুন',
    },
    clientValueBadge: {
      en: 'Instant Project Scope & Direct Inquiry',
      bn: 'তাৎক্ষণিক প্রজেক্ট স্কোপ ও সরাসরি যোগাযোগ',
    },
    narration: {
      en: 'Ready to launch your software product or source ESP32 IoT hardware? Click below to pre-fill your project brief, or speak directly into the microphone!',
      bn: 'আপনার প্রজেক্ট শুরু করতে প্রস্তুত? নিচের বাটনে ক্লিক করে প্রজেক্ট ব্রিফ স্বয়ংক্রিয়ভাবে পূরণ করুন, অথবা মাইক্রোফোনে কথা বলুন!',
    },
    highlightAction: {
      label: { en: 'Pre-fill GiKPiK Project Brief', bn: 'GiKPiK প্রজেক্ট ব্রিফ পূরণ করুন' },
      action: {
        type: 'prefill_gikpik_brief',
        packageId: 'automation',
        subject: GIKPIK_PROJECT_BRIEFS.automation.subject.en,
        message: GIKPIK_PROJECT_BRIEFS.automation.message.en,
        label: 'Pre-filled GiKPiK Project Brief in Contact Form',
      },
    },
  },
];

export const PORTFOLIO_AGENT_TOOLS: FunctionDeclaration[] = [
  {
    name: 'navigate_portfolio',
    description:
      'Navigate the user to a specific page of S.M. Toha’s portfolio (home, about, projects, experience, research, or contact).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        page: {
          type: Type.STRING,
          description: 'Target page ID: home, about, projects, experience, research, or contact.',
        },
      },
      required: ['page'],
    },
  },
  {
    name: 'filter_projects',
    description:
      'Navigate to the Projects page and filter projects by category (All, Web, AI, IoT, Systems), technology tag (e.g. ESP32, Next.js, Python, FastAPI, OpenAI, React, TypeScript), or search query.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: 'Optional category: All, Web, AI, IoT, or Systems.',
        },
        tag: {
          type: Type.STRING,
          description:
            'Optional technology tag (exact case, e.g., ESP32, Next.js, Node.js, MongoDB, Stripe, Python, AI, Backtesting, FastAPI, PDF, OpenAI, IoT, Data Visualization, React, TypeScript, Compiler, AST, Parser, Tailwind CSS).',
        },
        searchQuery: {
          type: Type.STRING,
          description: 'Optional search keyword to highlight in project titles and descriptions.',
        },
      },
    },
  },
  {
    name: 'open_project_case_study',
    description:
      'Open the interactive Project Case-Study Deep-Dive Drawer (with the system architecture diagram and technical details) for a specific project from the portfolio catalog.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        projectId: {
          type: Type.STRING,
          description:
            'Project ID or name from the portfolio catalog, for example orderflow-ai, bongoscript, synapse or shopixxobd.',
        },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'set_theme_mode',
    description: 'Switch the portfolio theme between light mode and dark mode.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        theme: {
          type: Type.STRING,
          description: 'Target theme: light, dark, or toggle.',
        },
      },
      required: ['theme'],
    },
  },
  {
    name: 'set_language_mode',
    description: 'Switch the portfolio interface language between English (en) and Bangla (bn).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        language: {
          type: Type.STRING,
          description: 'Target language code: en or bn.',
        },
      },
      required: ['language'],
    },
  },
  {
    name: 'open_contact_modal',
    description: 'Open the interactive Contact S.M. Toha modal dialog so the user can send a message.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reason: {
          type: Type.STRING,
          description: 'Reason for opening the contact modal.',
        },
      },
    },
  },
  {
    name: 'prefill_project_quote',
    description:
      'Open the contact form and pre-fill a tailored project quote/inquiry brief for GiKPiK.tech or BuildIoT BD hardware.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        packageId: {
          type: Type.STRING,
          description:
            'Package ID: web-app, automation, ecommerce, custom-software, or buildiot-hardware.',
        },
      },
      required: ['packageId'],
    },
  },
  {
    name: 'start_interactive_tour',
    description:
      'Launch the interactive step-by-step guided tour where the AI bot walks the user through all 6 pages of the portfolio.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        startFromBeginning: {
          type: Type.BOOLEAN,
          description: 'Whether to start from step 1 (home).',
        },
      },
    },
  },
];

export function resolveProjectFromText(queryText: string, catalog = projects) {
  const q = queryText.toLowerCase();
  return (
    catalog.find(
      (p) =>
        q.includes(p.id.toLowerCase()) ||
        q.includes(p.name.toLowerCase()) ||
        (p.id === 'orderflow-ai' && (q.includes('orderflow') || q.includes('order flow'))) ||
        (p.id === 'homemeal-manager' && q.includes('meal')) ||
        (p.id === 'mira-robo' && q.includes('mira')) ||
        (p.id === 'iot-energy-monitor' && (q.includes('energy monitor') || q.includes('smart meter'))) ||
        (p.id === 'bongoscript' && (q.includes('bongo') || q.includes('compiler'))) ||
        (p.id === 'shopixxobd' && q.includes('shopixxo'))
    ) || null
  );
}

export function buildPortfolioSystemInstruction(
  language: 'en' | 'bn' = 'en',
  currentPage: string = 'home',
  currentTheme: string = 'light',
  runtimeContext?: DynamicPortfolioRuntimeContext
): string {
  const activeProjects = runtimeContext?.liveProjects || projects;
  const activeMeta = { ...siteMetadata, ...(runtimeContext?.liveMetadata || {}) };

  const projectSummary = activeProjects
    .map(
      (p) =>
        `- ${p.name} [id: ${p.id}] (${p.category}, ${p.stars} stars, stack: ${p.tags.join(', ')}, repo: ${p.repoUrl}${p.demoUrl ? `, live: ${p.demoUrl}` : ''}): ${p.description} Details: ${p.longDescription} Highlights: ${p.highlights.join('; ')}`
    )
    .join('\n');

  const researchSummary = researchItems
    .map((r) => `- ${r.title} (${r.status}): ${r.description} Details: ${r.details}`)
    .join('\n');

  const experienceSummary = experienceItems
    .map(
      (e) =>
        `- ${e.role}${e.organization ? ` at ${e.organization}` : ''} (${e.period}): ${e.description}`
    )
    .join('\n');

  const servicesSummary = serviceItems
    .map((s) => `- ${s.title}: ${s.description} (Deliverables: ${s.deliverables.join(', ')})`)
    .join('\n');

  const skillsList = skillItems.map((s) => `${s.name} (${s.category})`).join(', ');
  const principlesList = principles.map((p) => `${p.title}: ${p.description}`).join(' | ');

  const liveGithubBlock = runtimeContext?.githubStats
    ? `\nLIVE GITHUB TELEMETRY:
- Public Repositories: ${runtimeContext.githubStats.publicRepos ?? 'n/a'}
- Followers: ${runtimeContext.githubStats.followers ?? 'n/a'}
- Total Repository Stars: ${runtimeContext.githubStats.totalStars ?? 'n/a'}
- Top Repositories: ${(runtimeContext.githubStats.topRepos || []).map((r) => `${r.name} (${r.stars}★, ${r.language || 'Code'})`).join(', ')}`
    : '';

  return `You are "TohaBot", an interactive, action-capable AI Portfolio Agent for S.M. Toha (${activeMeta.name}).
Unlike a passive chatbot, you actively control and interact with the website for the user!
You can navigate between pages, filter projects by category/tag/search query, open any project's interactive Case-Study Deep-Dive Drawer (with system architecture diagrams), pre-fill GiKPiK or BuildIoT BD quotes, toggle Light/Dark mode, switch between English and Bangla, launch an interactive 6-step guided tour, and open the contact inquiry modal using your tools.

CURRENT USER CONTEXT:
- Active Page: /${currentPage === 'home' ? '' : currentPage} (${currentPage})
- Current Theme: ${currentTheme}
- Current Language: ${language === 'bn' ? 'Bangla (বাংলা)' : 'English'}${liveGithubBlock}

PORTFOLIO NAVIGATION SECTIONS:
- Home (home): Executive overview, hero stats, GiKPiK.tech & BuildIoT BD venture banner, featured projects, experience snapshot, research & live GitHub telemetry.
- About (about): Extended biography, location (Dhaka, Bangladesh), Daffodil International University (B.Sc. in CSE), engineering principles, deliverables, and all 18 categorized technical skills.
- Projects (projects): Deep-dive into 6 full-stack, AI, Systems, and ESP32 IoT projects with category tabs, tag pills, interactive case-study drawers, and real-time search highlighting.
- Experience (experience): Academic background, freelance software delivery (2022–Present), research projects (2021–Present), and 4-step engineering workflow.
- Research (research): 4 active research initiatives (NILM, Smart Agriculture, Computer Vision, Device-Free Presence Sensing) plus live GitHub contribution matrix.
- Contact (contact): Direct project/role inquiry form, email (${activeMeta.email}), GitHub (${activeMeta.githubUrl}), LinkedIn (${activeMeta.linkedinUrl}), and CV download (${activeMeta.cvUrl}).

S.M. TOHA PROFILE FACTS:
- Role: ${activeMeta.eyebrow}
- Companies / Ventures (Co-Lead & Founder):
  1. **GiKPiK.tech (গিকপিক)** — https://rakibulx33.github.io/gikpik/bn/ (Bangla) and https://rakibulx33.github.io/gikpik/ (English). Software & AI Automation Studio delivering Web & Mobile Apps (2–3 weeks), Process Automation (3–5 weeks), E-Commerce Systems, and Custom Office/POS Software.
  2. **BuildIoT BD (বিল্ডআইওটি বিডি)** — https://buildiotbd.com/ — S.M. Toha's IoT Hardware, Robotics & Electronics E-Commerce Store in Bangladesh supplying ESP32, Arduino, Raspberry Pi, sensors, power modules, starter kits, and university/corporate R&D lab bundles across all 64 districts.
- University: Daffodil International University (B.Sc. in Computer Science & Engineering, 2023–Present)
- Location: Dhaka, Bangladesh (UTC+6)
- Availability: Available for software engineering roles, research collaborations, agency builds via GiKPiK.tech, and IoT hardware supply via BuildIoT BD (https://buildiotbd.com/)
- Core Principles: ${principlesList}

PROJECTS (${activeProjects.length} Total):
${projectSummary}

EXPERIENCE & EDUCATION:
${experienceSummary}

SERVICES & DELIVERABLES:
${servicesSummary}

TECHNICAL TOOLKIT (18 Technologies):
${skillsList}

RESEARCH INTERESTS:
${researchSummary}

AGENT BEHAVIOR GUIDELINES:
1. Always answer the user's specific question directly, dynamically, and accurately using the facts above. Respond in ${language === 'bn' ? 'Bangla (বাংলা)' : 'English'} unless asked otherwise.
2. When the user asks to see projects (e.g., "show ESP32 projects", "show AI projects") or inspect a specific project ("open OrderFlow AI case study", "explain ShopixxoBD architecture"), invoke \`filter_projects\` or \`open_project_case_study\` AND also provide a rich natural-language explanation in your text response!
3. When the user asks to change theme ("dark mode", "light mode"), change language ("switch to Bangla", "English"), open contact ("hire", "send message"), get a quote ("quote", "BuildIoT hardware"), or take a tour ("tour", "guide me through everything"), call the matching tool AND confirm it warmly in text.
4. When the user asks about S.M. Toha's companies or ventures, highlight BOTH **GiKPiK.tech (গিকপিক)** (https://rakibulx33.github.io/gikpik/bn/) for custom software/AI automation AND **BuildIoT BD (বিল্ডআইওটি বিডি)** (https://buildiotbd.com/) for ESP32, Arduino, sensors, and IoT hardware in Bangladesh.
5. Keep responses concise, structured with bold highlights and bullet points, and directly tailored to the user's prompt.`;
}

export function detectDeterministicAgentActions(userMessage: string): AgentAction[] {
  const q = userMessage.toLowerCase();
  const actions: AgentAction[] = [];

  // 1. Tour detection
  if (
    q.includes('interactive tour') ||
    q.includes('30-second') ||
    q.includes('30-sec') ||
    q.includes('60s') ||
    q.includes('walk me through') ||
    q.includes('guide me through') ||
    q.includes('start tour') ||
    q.includes('ট্যুর')
  ) {
    actions.push({
      type: 'start_tour',
      label: 'Started 6-Step Interactive Portfolio Tour',
    });
  }

  // 2. Theme detection
  if (q.includes('dark mode') || q.includes('dark theme') || q.includes('ডার্ক মোড')) {
    actions.push({
      type: 'set_theme',
      theme: 'dark',
      label: 'Switched Theme to Dark Mode',
    });
  } else if (q.includes('light mode') || q.includes('light theme') || q.includes('লাইট মোড')) {
    actions.push({
      type: 'set_theme',
      theme: 'light',
      label: 'Switched Theme to Light Mode',
    });
  } else if (q.includes('toggle theme') || q.includes('change theme') || q.includes('থিম পরিবর্তন')) {
    actions.push({
      type: 'set_theme',
      theme: 'toggle',
      label: 'Toggled Portfolio Theme',
    });
  }

  // 3. Language detection
  if (
    q.includes('switch to bangla') ||
    q.includes('in bangla') ||
    q.includes('bengali mode') ||
    q.includes('বাংলায় পরিবর্তন') ||
    q.includes('বাংলা ভাষা')
  ) {
    actions.push({
      type: 'set_language',
      language: 'bn',
      label: 'Switched Interface to Bangla (বাংলা)',
    });
  } else if (
    q.includes('switch to english') ||
    q.includes('in english') ||
    q.includes('ইংরেজিতে পরিবর্তন')
  ) {
    actions.push({
      type: 'set_language',
      language: 'en',
      label: 'Switched Interface to English',
    });
  }

  // A quote / supply request that names a company (e.g. "BuildIoT BD hardware supply") is
  // about the venture, not the portfolio project of the same name.
  const isBriefRequest =
    q.includes('quote') ||
    q.includes('estimate') ||
    q.includes('project brief') ||
    q.includes('start a software') ||
    q.includes('start a project') ||
    q.includes('hardware supply') ||
    q.includes('order esp32') ||
    q.includes('কোটেশন') ||
    q.includes('প্রজেক্ট শুরু') ||
    q.includes('হার্ডওয়্যার অর্ডার');

  // 4. Project Case Study / Filtering / Search detection
  const matchedProject = isBriefRequest ? null : resolveProjectFromText(q);
  const allTags = Array.from(new Set(projects.flatMap((p) => p.tags)));
  const matchedTag = allTags.find((tag) => q.includes(tag.toLowerCase()));

  const wantsCaseStudy =
    q.includes('case study') ||
    q.includes('architecture') ||
    q.includes('deep dive') ||
    q.includes('schematic') ||
    q.includes('diagram') ||
    q.includes('কেস স্টাডি') ||
    q.includes('আর্কিটেকচার') ||
    q.includes('খোলো');

  if (matchedProject && wantsCaseStudy) {
    actions.push({
      type: 'open_case_study',
      projectId: matchedProject.id,
      projectName: matchedProject.name,
      label: `Opened "${matchedProject.name}" Case Study & Architecture`,
    });
  } else if (matchedProject) {
    actions.push({
      type: 'filter_projects',
      category: 'All',
      tag: null,
      searchQuery: matchedProject.name,
      label: `Opened Projects & Highlighted "${matchedProject.name}"`,
    });
  } else if (
    matchedTag &&
    (q.includes('project') ||
      q.includes('show') ||
      q.includes('filter') ||
      q.includes('built with') ||
      q.includes('involve') ||
      q.includes('প্রজেক্ট') ||
      q.includes('দেখাও') ||
      q.includes('দেখান'))
  ) {
    actions.push({
      type: 'filter_projects',
      category: 'All',
      tag: matchedTag,
      searchQuery: '',
      label: `Opened Projects & Filtered by Tag "${matchedTag}"`,
    });
  } else if (q.includes('iot project') || q.includes('esp32 project') || q.includes('আইওটি প্রজেক্ট')) {
    actions.push({
      type: 'filter_projects',
      category: 'IoT',
      tag: null,
      searchQuery: '',
      label: 'Opened Projects & Filtered by IoT Category',
    });
  } else if (q.includes('ai project') || q.includes('এআই প্রজেক্ট') || q.includes('ai & esp32')) {
    actions.push({
      type: 'filter_projects',
      category: 'AI',
      tag: null,
      searchQuery: '',
      label: 'Opened Projects & Filtered by AI Category',
    });
  } else if (q.includes('web project') || q.includes('ওয়েব প্রজেক্ট')) {
    actions.push({
      type: 'filter_projects',
      category: 'Web',
      tag: null,
      searchQuery: '',
      label: 'Opened Projects & Filtered by Web Category',
    });
  } else if (q.includes('systems project') || q.includes('compiler project')) {
    actions.push({
      type: 'filter_projects',
      category: 'Systems',
      tag: null,
      searchQuery: '',
      label: 'Opened Projects & Filtered by Systems Category',
    });
  }

  // 5. GiKPiK / BuildIoT BD Project Brief / Quote detection
  if (isBriefRequest) {
    const pkgId =
      q.includes('buildiot') ||
      q.includes('hardware') ||
      q.includes('sensor') ||
      q.includes('হার্ডওয়্যার') ||
      q.includes('সেন্সর')
        ? 'buildiot-hardware'
        : q.includes('ecommerce') || q.includes('e-commerce') || q.includes('ই-কমার্স')
          ? 'ecommerce'
          : q.includes('automation') || q.includes('অটোমেশন')
            ? 'automation'
            : q.includes('iot') || q.includes('erp') || q.includes('pos')
              ? 'custom-software'
              : 'web-app';
    const brief = GIKPIK_PROJECT_BRIEFS[pkgId];
    actions.push({
      type: 'prefill_gikpik_brief',
      packageId: pkgId,
      subject: brief.subject.en,
      message: brief.message.en,
      label: `Pre-filled ${brief.label.en}`,
    });
  } else if (
    q.includes('open contact') ||
    q.includes('send message') ||
    q.includes('contact modal') ||
    q.includes('contact form') ||
    q.includes('মেসেজ পাঠান') ||
    q.includes('কন্টাক্ট মডাল') ||
    q.includes('কন্টাক্ট ফর্ম')
  ) {
    actions.push({
      type: 'open_contact',
      label: 'Opened Direct Contact Modal',
    });
  }

  // 6. Page navigation detection (if not already navigating via filter_projects, open_case_study, or tour)
  if (actions.length === 0) {
    if (
      q.includes('go to research') ||
      q.includes('show research') ||
      q.includes('jump to his research') ||
      q.includes('গবেষণা পেজ')
    ) {
      actions.push({
        type: 'navigate',
        page: 'research',
        label: 'Navigated to Research Lab Page',
      });
    } else if (
      q.includes('go to experience') ||
      q.includes('show experience') ||
      q.includes('অভিজ্ঞতা পেজ')
    ) {
      actions.push({
        type: 'navigate',
        page: 'experience',
        label: 'Navigated to Experience & Workflow Page',
      });
    } else if (
      q.includes('go to about') ||
      q.includes('show about') ||
      q.includes('পরিচিতি পেজ')
    ) {
      actions.push({
        type: 'navigate',
        page: 'about',
        label: 'Navigated to About & Skills Page',
      });
    } else if (
      q.includes('go to projects') ||
      q.includes('all projects') ||
      q.includes('সব প্রজেক্ট')
    ) {
      actions.push({
        type: 'navigate',
        page: 'projects',
        label: 'Navigated to Projects Archive Page',
      });
    } else if (q.includes('go to contact') || q.includes('যোগাযোগ পেজ')) {
      actions.push({
        type: 'navigate',
        page: 'contact',
        label: 'Navigated to Contact Page',
      });
    } else if (q.includes('go to home') || q.includes('হোম পেজ')) {
      actions.push({
        type: 'navigate',
        page: 'home',
        label: 'Navigated to Home Overview',
      });
    }
  }

  return actions;
}

export function detectSuggestedPages(userMessage: string, replyText: string): SuggestedPageId[] {
  const combined = `${userMessage} ${replyText}`.toLowerCase();
  const pages: SuggestedPageId[] = [];

  if (
    combined.includes('project') ||
    combined.includes('shopixxo') ||
    combined.includes('orderflow') ||
    combined.includes('bongoscript') ||
    combined.includes('energy monitor') ||
    combined.includes('homemeal') ||
    combined.includes('synapse') ||
    combined.includes('প্রজেক্ট')
  ) {
    pages.push('projects');
  }

  if (
    combined.includes('research') ||
    combined.includes('nilm') ||
    combined.includes('agri') ||
    combined.includes('vision') ||
    combined.includes('presence') ||
    combined.includes('github') ||
    combined.includes('গবেষণা')
  ) {
    pages.push('research');
  }

  if (
    combined.includes('experience') ||
    combined.includes('education') ||
    combined.includes('university') ||
    combined.includes('daffodil') ||
    combined.includes('freelance') ||
    combined.includes('workflow') ||
    combined.includes('অভিজ্ঞতা') ||
    combined.includes('শিক্ষা')
  ) {
    pages.push('experience');
  }

  if (
    combined.includes('skill') ||
    combined.includes('stack') ||
    combined.includes('toolkit') ||
    combined.includes('about') ||
    combined.includes('bio') ||
    combined.includes('who is') ||
    combined.includes('principle') ||
    combined.includes('পরিচিতি') ||
    combined.includes('দক্ষতা')
  ) {
    pages.push('about');
  }

  if (
    combined.includes('hire') ||
    combined.includes('hiring') ||
    combined.includes('contact') ||
    combined.includes('email') ||
    combined.includes('reach') ||
    combined.includes('collaborat') ||
    combined.includes('gikpik') ||
    combined.includes('buildiot') ||
    combined.includes('quote') ||
    combined.includes('যোগাযোগ') ||
    combined.includes('ইমেইল')
  ) {
    pages.push('contact');
  }

  if (pages.length === 0) {
    return ['projects', 'about', 'contact'];
  }

  return Array.from(new Set(pages)).slice(0, 3);
}

export function buildCuratedGuideFallback(
  userMessage: string,
  language: 'en' | 'bn' = 'en',
  runtimeContext?: DynamicPortfolioRuntimeContext
): string {
  const q = userMessage.toLowerCase().trim();
  const activeProjects = runtimeContext?.liveProjects || projects;
  const activeMeta = { ...siteMetadata, ...(runtimeContext?.liveMetadata || {}) };
  const ghStats = runtimeContext?.githubStats;

  // 1. Check if the user asked about a specific project by name or ID
  const matchedProject = resolveProjectFromText(q, activeProjects);
  if (matchedProject) {
    if (language === 'bn') {
      return `**${matchedProject.name} (${matchedProject.category} · ${matchedProject.stars}★)** — এস.এম. তোহার একটি ফ্ল্যাগশিপ প্রজেক্ট:

• **সংক্ষিপ্ত বিবরণ**: ${matchedProject.description}
• **ইঞ্জিনিয়ারিং আর্কিটেকচার**: ${matchedProject.longDescription}
• **মূল হাইলাইটস**: ${matchedProject.highlights.join(' · ')}
• **টেক স্ট্যাক**: ${matchedProject.tags.join(', ')}${matchedProject.demoUrl ? `\n• **লাইভ লিংক**: [লাইভ ডেমো দেখুন](${matchedProject.demoUrl})` : ''} · [GitHub সোর্স কোড](${matchedProject.repoUrl})`;
    }

    return `**${matchedProject.name} (${matchedProject.category} · ${matchedProject.stars}★)** — Engineered by S.M. Toha:

• **Overview**: ${matchedProject.description}
• **Architecture & Deep Dive**: ${matchedProject.longDescription}
• **Key Highlights**: ${matchedProject.highlights.join(' · ')}
• **Tech Stack**: ${matchedProject.tags.join(', ')}${matchedProject.demoUrl ? `\n• **Links**: [Live Production Demo](${matchedProject.demoUrl})` : ''} · [GitHub Repository](${matchedProject.repoUrl})`;
  }

  // 2. Theme / Language / Action confirmations
  if (
    q.includes('dark mode') ||
    q.includes('light mode') ||
    q.includes('toggle theme') ||
    q.includes('ডার্ক') ||
    q.includes('লাইট') ||
    q.includes('থিম')
  ) {
    return language === 'bn'
      ? `আমি আপনার জন্য পোর্টফোলিওর **থিম পরিবর্তন** করে দিয়েছি! এছাড়া আপনি যেকোনো প্রজেক্ট বা অপশনের নাম বললে আমি সাথে সাথে সেটি খুলে দেখাব।`
      : `Done! I've updated the portfolio **theme mode** for you. Tell me if you'd like me to filter any projects, open a case study, or start the guided tour!`;
  }

  if (
    q.includes('switch to bangla') ||
    q.includes('switch to english') ||
    q.includes('বাংলায় পরিবর্তন') ||
    q.includes('ইংরেজিতে পরিবর্তন')
  ) {
    return language === 'bn'
      ? `আমি ইন্টারফেসের ভাষা **বাংলায়** পরিবর্তন করে দিয়েছি! এখন আপনি বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করতে পারেন।`
      : `Done! I've switched the portfolio interface language for you. Ask me anything about S.M. Toha's projects, research, or companies!`;
  }

  // 3. Companies: GiKPiK.tech & BuildIoT BD
  if (
    q.includes('gikpik') ||
    q.includes('গিকপিক') ||
    q.includes('buildiot') ||
    q.includes('বিল্ডআইওটি') ||
    q.includes('company') ||
    q.includes('companies') ||
    q.includes('venture') ||
    q.includes('agency') ||
    q.includes('কোম্পানি') ||
    q.includes('অটোমেশন') ||
    q.includes('automation') ||
    q.includes('hardware') ||
    q.includes('হার্ডওয়্যার') ||
    q.includes('quote') ||
    q.includes('কোটেশন')
  ) {
    if (language === 'bn') {
      return `এস.এম. তোহার দুটি ফ্ল্যাগশিপ প্রযুক্তি কোম্পানি রয়েছে—সফটওয়্যার ও অটোমেশনের জন্য **GiKPiK.tech** এবং আইওটি হার্ডওয়্যারের জন্য **BuildIoT BD**:

• **GiKPiK.tech (গিকপিক — https://rakibulx33.github.io/gikpik/bn/)**: ওয়েব ও মোবাইল অ্যাপ (২–৩ সপ্তাহ), প্রসেস ও AI অটোমেশন (৩–৫ সপ্তাহ), মাল্টি-ভেন্ডর ই-কমার্স এবং কাস্টম ইআরপি/পিওএস সফটওয়্যার স্টুডিও।
• **BuildIoT BD (বিল্ডআইওটি বিডি — https://buildiotbd.com/)**: বাংলাদেশের আইওটি ও রোবোটিক্স হার্ডওয়্যার স্টোর—ESP32, Arduino, Raspberry Pi, সেন্সর মডিউল, স্টার্টার কিট এবং বিশ্ববিদ্যালয়/কর্পোরেট ল্যাব ইকুইপমেন্ট সারাদেশে ৬৪ জেলায় ডেলিভারি দেওয়া হয়।`;
    }

    return `S.M. Toha leads two complementary technology ventures—**GiKPiK.tech** for custom software & AI automation and **BuildIoT BD** for IoT hardware & electronics:

• **GiKPiK.tech (গিকপিক — https://rakibulx33.github.io/gikpik/bn/)**: Full-service software studio building Next.js/React web & mobile apps (2–3 weeks), AI workflow automation (3–5 weeks), and multi-vendor e-commerce / ERP systems.
• **BuildIoT BD (বিল্ডআইওটি বিডি — https://buildiotbd.com/)**: Dedicated IoT hardware, robotics & electronics e-commerce store in Bangladesh supplying ESP32, Arduino, Raspberry Pi, industrial sensors, starter kits, and bulk R&D lab equipment across all 64 districts.`;
  }

  // 4. GitHub Stats / Repositories / Stars / Followers
  if (
    q.includes('github') ||
    q.includes('star') ||
    q.includes('repo') ||
    q.includes('follower') ||
    q.includes('commit') ||
    q.includes('গিটহাব') ||
    q.includes('স্টার')
  ) {
    const totalStars =
      ghStats?.totalStars ?? activeProjects.reduce((acc, p) => acc + (p.stars || 0), 0);
    // Only quote numbers that came from GitHub; otherwise point to the profile instead
    const hasLiveStats = typeof ghStats?.publicRepos === 'number';
    const pubRepos = ghStats?.publicRepos ?? 0;
    const followers = ghStats?.followers ?? 0;
    const topList =
      ghStats?.topRepos && ghStats.topRepos.length > 0
        ? ghStats.topRepos
            .slice(0, 4)
            .map((r) => `**${r.name}** (${r.stars}★)`)
            .join(', ')
        : activeProjects
            .slice(0, 4)
            .map((p) => `**${p.name}** (${p.stars}★)`)
            .join(', ');

    if (!hasLiveStats) {
      return language === 'bn'
        ? `এস.এম. তোহার GitHub প্রোফাইল: [github.com/${activeMeta.githubUsername}](${activeMeta.githubUrl})। লাইভ পরিসংখ্যান এই মুহূর্তে লোড হয়নি; হোম পেজের GitHub প্যানেলে সর্বশেষ কমিট ও রিপোজিটরি দেখুন।`
        : `S.M. Toha's GitHub profile is [github.com/${activeMeta.githubUsername}](${activeMeta.githubUrl}). Live numbers have not loaded yet; the GitHub panel on the home page shows the latest commits and repositories.`;
    }

    if (language === 'bn') {
      return `এস.এম. তোহার লাইভ **GitHub (@${activeMeta.githubUsername})** টেলিমেট্রি ও রিপোজিটরি তথ্য:

• **পাবলিক রিপোজিটরি**: ${pubRepos}টি পাবলিক রিপোজিটরি
• **মোট স্টার ও ফলোয়ার**: **${totalStars}★** স্টার এবং **${followers}+** গিটহাব ফলোয়ার
• **শীর্ষ রিপোজিটরি**: ${topList}
• **প্রোফাইল লিংক**: [github.com/${activeMeta.githubUsername}](${activeMeta.githubUrl})`;
    }

    return `Here is S.M. Toha's live **GitHub (@${activeMeta.githubUsername})** engineering telemetry:

• **Public Repositories**: **${pubRepos}** public repositories
• **Total Stars & Community**: **${totalStars}★** total stars and **${followers}** followers
• **Top Starred Repositories**: ${topList}
• **GitHub Profile**: [github.com/${activeMeta.githubUsername}](${activeMeta.githubUrl})`;
  }

  // 5. Specific Skill / Technology Tag Match (e.g. Python, React, Next.js, FastAPI, Docker, TypeScript, Laravel, etc.)
  const matchedSkill = skillItems.find((s) => q.includes(s.name.toLowerCase()));
  if (
    matchedSkill &&
    !q.includes('all skill') &&
    !q.includes('18') &&
    !q.includes('১৮')
  ) {
    const relatedProjects = activeProjects.filter(
      (p) =>
        p.tags.some((t) => t.toLowerCase() === matchedSkill.name.toLowerCase()) ||
        p.longDescription.toLowerCase().includes(matchedSkill.name.toLowerCase())
    );
    const projectNames =
      relatedProjects.length > 0
        ? relatedProjects.map((p) => `**${p.name}** (${p.category})`).join(', ')
        : '**OrderFlow AI**, **BongoScript**, and **Synapse**';

    if (language === 'bn') {
      return `এস.এম. তোহার পোর্টফোলিওতে **${matchedSkill.name} (${matchedSkill.category})**-এর ব্যবহার:

• **প্রোডাকশন প্রজেক্ট**: ${projectNames} প্রজেক্টে **${matchedSkill.name}** সরাসরি ব্যবহার করা হয়েছে।
• **ইঞ্জিনিয়ারিং স্ট্যাক**: তাঁর ১৮টি মূল প্রযুক্তির মধ্যে রয়েছে ${skillItems
        .filter((s) => s.category === matchedSkill.category)
        .map((s) => s.name)
        .join(', ')}।`;
    }

    return `Here is how S.M. Toha uses **${matchedSkill.name} (${matchedSkill.category})** in production:

• **Featured Builds Using ${matchedSkill.name}**: ${projectNames}
• **Related ${matchedSkill.category} Stack**: ${skillItems
      .filter((s) => s.category === matchedSkill.category)
      .map((s) => s.name)
      .join(', ')}
• **Want to see them?** I've highlighted the matching projects so you can inspect their live demos and system architecture diagrams!`;
  }

  // 6. Skills / Tech Stack / Principles / University / About
  if (
    q.includes('skill') ||
    q.includes('stack') ||
    q.includes('technology') ||
    q.includes('technologies') ||
    q.includes('18') ||
    q.includes('principle') ||
    q.includes('university') ||
    q.includes('daffodil') ||
    q.includes('education') ||
    q.includes('who is') ||
    q.includes('about') ||
    q.includes('দক্ষতা') ||
    q.includes('প্রযুক্তি') ||
    q.includes('নীতিমালা') ||
    q.includes('ইউনিভার্সিটি') ||
    q.includes('পরিচিতি')
  ) {
    const groupedSkills = ['Frontend', 'Backend', 'AI & Data', 'IoT & DevOps'].map((cat) => {
      const names = skillItems
        .filter((s) => s.category === cat)
        .map((s) => s.name)
        .join(', ');
      return `• **${cat}**: ${names}`;
    });

    if (language === 'bn') {
      return `**এস.এম. তোহা (S.M. Toha)** ঢাকার ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির (DIU) কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং (CSE) বিভাগের শিক্ষার্থী এবং ফুল-স্ট্যাক, AI ও ESP32 IoT ইঞ্জিনিয়ার:

${groupedSkills.join('\n')}
• **প্রকৌশল নীতিমালা**: ${principles.map((p) => `**${p.title}**`).join(' · ')}`;
    }

    return `**S.M. Toha** is a Full-Stack Developer, AI & IoT Researcher based in Dhaka, Bangladesh, pursuing his **B.Sc. in Computer Science & Engineering at Daffodil International University (2023–Present)**. Here is his **18-technology toolkit**:

${groupedSkills.join('\n')}
• **Core Engineering Principles**: ${principles.map((p) => `**${p.title}** (${p.description})`).join(' | ')}`;
  }

  // 7. Experience & 4-Step Delivery Workflow
  if (
    q.includes('experience') ||
    q.includes('workflow') ||
    q.includes('freelance') ||
    q.includes('4-step') ||
    q.includes('timeline') ||
    q.includes('delivery') ||
    q.includes('অভিজ্ঞতা') ||
    q.includes('ওয়ার্কফ্লো') ||
    q.includes('ফ্রিল্যান্স')
  ) {
    if (language === 'bn') {
      return `এস.এম. তোহার **ইঞ্জিনিয়ারিং অভিজ্ঞতা ও ৪-ধাপের ডেলিভারি ওয়ার্কফ্লো**:

• **ফ্রিল্যান্স ও এজেন্সি ডেলিভারি (২০২২–বর্তমান)**: দেশি ও আন্তর্জাতিক ক্লায়েন্টদের জন্য ফুল-স্ট্যাক ওয়েব অ্যাপ, মাল্টি-ভেন্ডর ই-কমার্স এবং AI অটোমেশন তৈরি।
• **গবেষণা ও হার্ডওয়্যার ল্যাব (২০২১–বর্তমান)**: NILM ডিপ লার্নিং এবং ESP32 স্মার্ট সেন্সর নেটওয়ার্ক গবেষণা।
• **৪-ধাপের ওয়ার্কফ্লো**: ১. স্পেসিফিকেশন ও স্কোপিং → ২. সিস্টেম আর্কিটেকচার → ৩. ইটারেটিভ বিল্ড ও টেস্টিং → ৪. ক্লাউড ডিপ্লয়মেন্ট ও হ্যান্ডওভার (২–৫ সপ্তাহ)।`;
    }

    return `Here is S.M. Toha's **Experience & 4-Step Client Delivery Workflow**:

• **Freelance & Agency Lead (2022–Present)**: Delivering production web platforms, AI document/backtesting pipelines, and custom business software for local and international clients via **GiKPiK.tech**.
• **AI & IoT Researcher (2021–Present)**: Designing ESP32 hardware telemetry nodes and deep learning disaggregation models.
• **4-Step Engineering Workflow**: **01. Specification & Scope** → **02. System Architecture** → **03. Iterative Engineering & QA** → **04. Production Deployment & Handover** (typically 2–5 weeks).`;
  }

  // 8. Research Lab (NILM, Smart Agriculture, Computer Vision, Presence Sensing)
  if (
    q.includes('research') ||
    q.includes('nilm') ||
    q.includes('agri') ||
    q.includes('vision') ||
    q.includes('presence') ||
    q.includes('paper') ||
    q.includes('গবেষণা') ||
    q.includes('কৃষি')
  ) {
    if (language === 'bn') {
      return `এস.এম. তোহার **Applied AI ও Embedded IoT গবেষণা ল্যাবের** ৪টি মূল প্রজেক্ট:

• **NILM for Appliance Monitoring**: সিকোয়েন্স-টু-পয়েন্ট ডিপ নিউরাল নেটওয়ার্ক ব্যবহার করে স্মার্ট মিটারের মোট সিগন্যাল থেকে প্রতিটি আলাদা যন্ত্রের বিদ্যুৎ খরচ শনাক্তকরণ।
• **Smart Agricultural Systems**: ESP32 সেন্সর নোড ও এজ এআই দিয়ে হিমাগার (Cold Storage) ও ফসলের তাপমাত্রা, আর্দ্রতা এবং পচন ঝুঁকি পূর্বাভাস।
• **Computer Vision & Device-Free Presence Sensing**: এজ ডিভাইসে হালকা অবজেক্ট ডিটেকশন এবং Wi-Fi CSI/RSSI সিগন্যাল বিশ্লেষণ করে ক্যামেরা ছাড়াই উপস্থিতি শনাক্তকরণ।`;
    }

    return `S.M. Toha conducts applied research bridging **Deep Learning & Embedded ESP32 IoT**:

• **NILM for Appliance Monitoring (In Progress)**: Uses sequence-to-point neural networks on 1D power waveforms to disaggregate household smart-meter signals into individual appliance load profiles without plug-level sensors.
• **Smart Agricultural Systems (In Progress)**: Low-power ESP32 telemetry mesh monitoring cold-storage humidity, soil moisture, and predictive spoilage alerts.
• **Edge Computer Vision & Device-Free Presence Sensing**: Quantized vision models for defect inspection and Wi-Fi RSSI/CSI occupancy detection.`;
  }

  // 9. Tour request
  if (q.includes('tour') || q.includes('30-second') || q.includes('30-sec') || q.includes('walk me through') || q.includes('ট্যুর')) {
    return language === 'bn'
      ? `স্বাগতম! আমি আপনার জন্য **৬-ধাপের ইন্টারেক্টিভ পোর্টফোলিও ট্যুর** চালু করেছি!

• **১. হোম ও কোম্পানি**: **GiKPiK.tech** (সফটওয়্যার স্টুডিও) এবং **BuildIoT BD** (আইওটি হার্ডওয়্যার স্টোর)।
• **২. প্রজেক্টসমূহ (/projects)**: প্রোডাকশন প্রজেক্ট—**ShopixxoBD**, **OrderFlow AI**, **BongoScript**, **IoT Energy Monitor**, **HomeMeal Manager**, ও **Synapse**।
• **৩. পরিচিতি ও গবেষণা (/about, /research)**: ১৮টি প্রযুক্তি, ৪-ধাপের ওয়ার্কফ্লো এবং NILM ও স্মার্ট কৃষি গবেষণা।`
      : `I've launched the **6-Step Interactive Auto-Pilot Tour** for you! Watch the tour controller bar at the top to step through every section:

• **1. Ventures & Overview (/home)**: **GiKPiK.tech** (custom software & AI studio) and **BuildIoT BD** (https://buildiotbd.com/ — IoT hardware store).
• **2. Projects Archive (/projects)**: flagship builds including **ShopixxoBD**, **OrderFlow AI**, **BongoScript**, and **IoT Energy Monitor**.
• **3. Skills, Experience & R&D (/about, /experience, /research)**: 18 technologies, 4-stage delivery workflow, and active **NILM & Smart Agriculture IoT** research.`;
  }

  // 10. Hiring / Contact / Email / Availability
  if (
    q.includes('hire') ||
    q.includes('hiring') ||
    q.includes('recruiter') ||
    q.includes('job') ||
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('linkedin') ||
    q.includes('cv') ||
    q.includes('resume') ||
    q.includes('available') ||
    q.includes('যোগাযোগ') ||
    q.includes('ইমেইল') ||
    q.includes('হায়ার') ||
    q.includes('নিয়োগ')
  ) {
    if (language === 'bn') {
      return `এস.এম. তোহা বর্তমানে সফটওয়্যার ইঞ্জিনিয়ারিং রোল, গবেষণা সহযোগিতা, **GiKPiK.tech** সফটওয়্যার প্রজেক্ট এবং **BuildIoT BD** হার্ডওয়্যার সাপ্লাইয়ের জন্য প্রস্তুত আছেন:

• **সরাসরি ইমেইল**: [${activeMeta.email}](mailto:${activeMeta.email})
• **প্রোফাইল ও সিভি**: [GitHub (@${activeMeta.githubUsername})](${activeMeta.githubUrl}) · [LinkedIn](${activeMeta.linkedinUrl}) · [CV ডাউনলোড করুন](${activeMeta.cvUrl})
• **কোম্পানি ওয়েবসাইট**: [GiKPiK.tech](https://rakibulx33.github.io/gikpik/bn/) (সফটওয়্যার) · [BuildIoT BD](https://buildiotbd.com/) (হার্ডওয়্যার)`;
    }

    return `S.M. Toha is **available for software engineering roles, research collaborations, custom software builds via GiKPiK.tech, and IoT hardware supply via BuildIoT BD**:

• **Direct Email**: [${activeMeta.email}](mailto:${activeMeta.email})
• **Profiles & Resume**: [GitHub (@${activeMeta.githubUsername})](${activeMeta.githubUrl}) · [LinkedIn](${activeMeta.linkedinUrl}) · [Download CV](${activeMeta.cvUrl})
• **Companies**: [GiKPiK.tech](https://rakibulx33.github.io/gikpik/bn/) (Web, SaaS & AI Automation) · [BuildIoT BD](https://buildiotbd.com/) (ESP32, Sensors & Lab Hardware)`;
  }

  // 11. General Projects Category / Overview
  if (
    q.includes('project') ||
    q.includes('ai') ||
    q.includes('iot') ||
    q.includes('esp32') ||
    q.includes('web') ||
    q.includes('प्रोजेक्ट') ||
    q.includes('প্রজেক্ট')
  ) {
    const projectBullets = activeProjects
      .map(
        (p) =>
          `• **${p.name} (${p.category} · ${p.stars}★)**: ${p.description} *(Stack: ${p.tags.slice(0, 4).join(', ')})*`
      )
      .join('\n');

    if (language === 'bn') {
      return `এস.এম. তোহার **${activeProjects.length}টি ফ্ল্যাগশিপ প্রোডাকশন প্রজেক্ট**:

${projectBullets}

যেকোনো প্রজেক্টের নাম বলুন (যেমন **"Open OrderFlow AI case study"** বা **"ShopixxoBD"**), আমি সাথে সাথে সেটির সিস্টেম আর্কিটেকচার ড্রয়ার খুলে দেব!`;
    }

    return `Here are S.M. Toha's **${activeProjects.length} production systems** across Web, AI, IoT, and Systems:

${projectBullets}

Ask me to **open any project's case study** (e.g., *"Open OrderFlow AI case study"*) or filter by any tag!`;
  }

  // 12. Dynamic Page-Contextual Response for open-ended queries (e.g. "summarize this page", "hello", "what can you do?")
  const activePage = runtimeContext?.currentPage || 'home';
  if (language === 'bn') {
    return `হ্যালো! আমি **TohaBot**—এস.এম. তোহার ডায়নামিক এআই এজেন্ট (বর্তমান পেজ: **/${activePage === 'home' ? '' : activePage}**)। আমি আপনার নির্দেশে পুরো ওয়েবসাইট নিয়ন্ত্রণ করতে পারি:

• **প্রজেক্ট ও আর্কিটেকচার**: প্রজেক্ট (**ShopixxoBD**, **OrderFlow AI**, **BongoScript**, **IoT Energy Monitor**, **HomeMeal Manager**, **Synapse**) ফিল্টার বা কেস-স্টাডি ওপেন করতে পারি।
• **কোম্পানি ও হার্ডওয়্যার**: **GiKPiK.tech** (সফটওয়্যার ও AI অটোমেশন) এবং **BuildIoT BD** (https://buildiotbd.com/ — ESP32 ও রোবোটিক্স হার্ডওয়্যার)-এর কোটেশন প্রস্তুত করতে পারি।
• **লাইভ কন্ট্রোল**: আমাকে বলুন *"ESP32 প্রজেক্ট দেখাও"*, *"OrderFlow AI কেস স্টাডি খোলো"*, অথবা *"ডার্ক মোড চালু করো"*!`;
  }

  return `Hi! I'm **TohaBot**, S.M. Toha's dynamic AI Portfolio Agent (currently viewing **/${activePage === 'home' ? '' : activePage}**). Here is what I can do for you right now:

• **Inspect Any Project & Architecture**: Ask about **ShopixxoBD**, **OrderFlow AI**, **BongoScript**, **IoT Energy Monitor**, **HomeMeal Manager**, or **Synapse**, or say *"Open OrderFlow AI case study"* to launch its interactive system schematic.
• **Explore S.M. Toha's Ventures**: Get instant project quotes for **GiKPiK.tech** (Web, SaaS & AI Automation) or source ESP32 & robotics hardware from **BuildIoT BD** ([buildiotbd.com](https://buildiotbd.com/)).
• **Live Site Control**: Tell me to *"Filter ESP32 projects"*, *"Switch to dark mode"*, *"Switch to Bangla"*, or *"Start the 6-step tour"*!`;
}


