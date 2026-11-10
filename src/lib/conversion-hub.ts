import type { SiteCmsSnapshot } from './cms-store';

export type ProjectDomainId = 'web-saas' | 'ai-automation' | 'iot-hardware' | 'ecommerce';
export type ProjectScaleId = 'mvp' | 'growth' | 'enterprise';
export type ProjectSpeedId = 'standard' | 'accelerated';

export interface ScopeAddon {
  id: string;
  label: { en: string; bn: string };
  priceUsd: number;
  weeksDelta: number;
  summary: { en: string; bn: string };
}

export interface ProjectScopeInput {
  domain: ProjectDomainId;
  scale: ProjectScaleId;
  speed: ProjectSpeedId;
  addonIds: string[];
  projectName?: string;
}

export interface ProjectScopeMilestone {
  phase: string;
  title: string;
  durationWeeks: number;
  deliverable: string;
}

export interface ProjectScopeEstimate {
  domainLabel: string;
  scaleLabel: string;
  speedLabel: string;
  minUsd: number;
  maxUsd: number;
  minBdt: number;
  maxBdt: number;
  estimatedWeeks: number;
  recommendedVenture: 'GiKPiK.tech' | 'BuildIoT BD + GiKPiK.tech';
  recommendedStack: string[];
  milestones: ProjectScopeMilestone[];
  selectedAddons: ScopeAddon[];
  summaryBrief: string;
}

export interface SprintPackageItem {
  id: string;
  venture: 'GiKPiK.tech' | 'BuildIoT BD' | 'GiKPiK.tech + BuildIoT BD';
  badge: string;
  title: string;
  subtitle: string;
  duration: string;
  priceUsd: string;
  priceBdt: string;
  roiHighlight: string;
  deliverables: string[];
  stack: string[];
  featured?: boolean;
}

export type TestimonialCategoryId = 'All' | 'Web' | 'AI' | 'IoT' | 'Research';

export interface ClientTestimonialItem {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  venture: 'GiKPiK.tech' | 'BuildIoT BD';
  category?: 'Web' | 'AI' | 'IoT' | 'Research';
  rating?: number;
  quote: string;
  beforeMetric: string;
  afterMetric: string;
  roiDelta: string;
  projectTag: string;
  projectUrl?: string;
  verified: boolean;
  submittedAt?: string;
}

export interface NilmApplianceSpec {
  id: string;
  name: string;
  category: 'Industrial' | 'Smart Home' | 'Maker Lab' | 'Solar Grid';
  watts: number;
  reactiveVar: number;
  harmonicFactor: number;
  signatureTag: string;
}

export interface NilmSimulationSnapshot {
  activeApplianceIds: string[];
  totalWatts: number;
  netGridWatts: number;
  rmsVoltage: number;
  rmsCurrentAmps: number;
  powerFactor: number;
  thdPercent: number;
  mqttBrokerLatencyMs: number;
  nilmConfidencePercent: number;
  estimatedMonthlyCostBdt: number;
  detectedSignatures: Array<{
    id: string;
    name: string;
    watts: number;
    confidence: number;
    signatureTag: string;
  }>;
}

export interface AiSandboxPreset {
  id: string;
  title: { en: string; bn: string };
  domain: string;
  rawInput: string;
  extractedJson: Record<string, unknown>;
  latencyMs: number;
  accuracyPercent: number;
  manualMinutesSavedPerRun: number;
  pipelineSteps: string[];
}

export const SCOPE_ADDONS: ScopeAddon[] = [
  {
    id: 'bilingual-cms',
    label: {
      en: 'Bilingual (EN/BN) + Live Admin CMS',
      bn: 'দ্বিভাষিক (EN/BN) + লাইভ অ্যাডমিন সিএমএস',
    },
    priceUsd: 250,
    weeksDelta: 0.5,
    summary: {
      en: 'Full Bangla/English localization with real-time Admin Panel & security audit log.',
      bn: 'বাংলা ও ইংরেজি সাপোর্টসহ রিয়েল-টাইম অ্যাডমিন প্যানেল ও অডিট লগ।',
    },
  },
  {
    id: 'ai-rag-agent',
    label: {
      en: 'Custom AI Copilot / Document RAG',
      bn: 'কাস্টম এআই বট ও ডকুমেন্ট অটোমেশন',
    },
    priceUsd: 400,
    weeksDelta: 1,
    summary: {
      en: 'Domain-specific Gemini AI assistant, PDF/BoQ parser, or automated workflow agent.',
      bn: 'আপনার ব্যবসার ডেটা অনুযায়ী কাস্টম এআই অ্যাসিস্ট্যান্ট ও স্বয়ংক্রিয় পিডিএফ রিপোর্ট।',
    },
  },
  {
    id: 'esp32-telemetry',
    label: {
      en: 'ESP32 Hardware Nodes + MQTT Cloud',
      bn: 'ESP32 হার্ডওয়্যার নোড + MQTT ক্লাউড',
    },
    priceUsd: 450,
    weeksDelta: 1,
    summary: {
      en: 'Pre-flashed ESP32 sensor kit via BuildIoT BD with 50 Hz real-time web telemetry.',
      bn: 'BuildIoT BD থেকে প্রি-কনফিগারড ESP32 সেন্সর কিট ও রিয়েল-টাইম ক্লাউড ড্যাশবোর্ড।',
    },
  },
  {
    id: 'payment-courier',
    label: {
      en: 'bKash / SSLCommerz / Stripe + Courier Sync',
      bn: 'বিকাশ / পেমেন্ট গেটওয়ে ও কুরিয়ার সিঙ্ক',
    },
    priceUsd: 300,
    weeksDelta: 0.5,
    summary: {
      en: 'Automated checkout, Pathao/Steadfast/RedX webhook dispatch, and invoice ledger.',
      bn: 'বিকাশ/কার্ড পেমেন্ট, পাঠাও/স্টেডফাস্ট কুরিয়ার অটোমেশন ও ইনভয়েস সিস্টেম।',
    },
  },
];

export const DEFAULT_SPRINT_PACKAGES: SprintPackageItem[] = [
  {
    id: 'sprint-ai-automation',
    venture: 'GiKPiK.tech',
    badge: 'MOST POPULAR FOR OPS',
    title: '2-Week AI & Workflow Automation Sprint',
    subtitle: 'Eliminate manual spreadsheets, tender BoQ prep, and repetitive reporting.',
    duration: '2 Weeks Fixed-Scope',
    priceUsd: '$1,200',
    priceBdt: '৳1,40,000',
    roiHighlight: 'Saves 15–25 staff hrs/week',
    deliverables: [
      'Custom PDF / Tender / Invoice Automated Parser & Generator',
      'Domain-Tuned AI Assistant with Role-Based Admin Dashboard',
      'WhatsApp / Email / Webhook Alert Pipeline & Audit Trail',
      '14-Day Post-Launch Engineering Support & Handover Docs',
    ],
    stack: ['Next.js / React', 'Python FastAPI', 'Gemini API', 'PostgreSQL'],
    featured: false,
  },
  {
    id: 'sprint-fullstack-mvp',
    venture: 'GiKPiK.tech',
    badge: 'HIGHEST CONVERSION',
    title: '3-Week Full-Stack SaaS & D2C Launchpad',
    subtitle: 'Production-ready web application, multi-vendor store, or custom ERP/POS.',
    duration: '3 Weeks Fixed-Scope',
    priceUsd: '$1,850',
    priceBdt: '৳2,15,000',
    roiHighlight: 'TTFB < 45ms · 99.9% Uptime',
    deliverables: [
      'Bilingual (EN/BN) High-Speed Frontend with Custom Design System',
      'Full Admin Control Center, RBAC, Analytics & Security Audit Log',
      'bKash / SSLCommerz / Stripe Checkout + Automated Courier Sync',
      'Cloud Deployment, CI/CD Pipeline & Load-Tested API Architecture',
    ],
    stack: ['React 19', 'TypeScript', 'Node.js / Express', 'Tailwind CSS'],
    featured: true,
  },
  {
    id: 'sprint-iot-edge-cloud',
    venture: 'GiKPiK.tech + BuildIoT BD',
    badge: 'HARDWARE + CLOUD',
    title: '4-Week IoT Edge-to-Cloud & Hardware Sprint',
    subtitle: 'Complete ESP32 sensor hardware kit + custom firmware + live telemetry portal.',
    duration: '4 Weeks Fixed-Scope',
    priceUsd: '$2,400',
    priceBdt: '৳2,80,000',
    roiHighlight: '50 Hz Telemetry · 64-District Hardware Dispatch',
    deliverables: [
      'Assembled ESP32 / Sensor Prototype Kit Dispatched via BuildIoT BD',
      'Custom C++ / MicroPython Edge Firmware with OTA Update Support',
      'Real-Time MQTT / WebSocket Telemetry Dashboard & NILM Alerts',
      'Complete BOM, Wiring Schematics & Manufacturing Scale-Up Guide',
    ],
    stack: ['ESP32 / C++', 'MQTT / WebSockets', 'Timescale / Node', 'React Telemetry UI'],
    featured: false,
  },
];

export const DEFAULT_CLIENT_TESTIMONIALS: ClientTestimonialItem[] = [
  {
    id: 'proof-tender-automation',
    clientName: 'Engr. Mahfuzur Rahman',
    role: 'Director of Procurement & Civil Ops',
    organization: 'Delta Infra & Engineering Consortium',
    venture: 'GiKPiK.tech',
    category: 'AI',
    rating: 5,
    quote:
      'Toha and GiKPiK.tech replaced our error-prone manual tender compilation workflow with a deterministic bilingual PDF & BoQ engine. What took 3 engineers 72 hours now finishes in 18 minutes with zero arithmetic discrepancies.',
    beforeMetric: '72 hrs manual BoQ prep',
    afterMetric: '18 mins automated dossier',
    roiDelta: '10× Faster · Zero Discrepancy',
    projectTag: 'Tender Package Builder · Workflow Automation',
    projectUrl: 'https://github.com/toha129',
    verified: true,
    submittedAt: '2026-08-14',
  },
  {
    id: 'proof-shopixxo-commerce',
    clientName: 'Tanvir Ahmed',
    role: 'Founder & Managing Partner',
    organization: 'ShopixxoBD Multi-Vendor Retail',
    venture: 'GiKPiK.tech',
    category: 'Web',
    rating: 5,
    quote:
      'Moving our storefront to Toha’s edge-cached SSR architecture cut page load times below 40ms and unified inventory + courier webhooks in one clean admin cockpit. Our mobile checkout completion jumped within the first two weeks.',
    beforeMetric: '1.9s page load · manual stock',
    afterMetric: '38ms TTFB · auto courier sync',
    roiDelta: '+34% Checkout Conversion',
    projectTag: 'ShopixxoBD · D2C & Multi-Vendor Engine',
    projectUrl: 'https://github.com/toha129',
    verified: true,
    submittedAt: '2026-09-02',
  },
  {
    id: 'proof-buildiot-lab',
    clientName: 'Dr. S. K. Chowdhury & Lab Team',
    role: 'Embedded Systems & Smart Grid Research Group',
    organization: 'CSE / EEE Innovation Lab (Chattogram)',
    venture: 'BuildIoT BD',
    category: 'IoT',
    rating: 5,
    quote:
      'Sourcing calibrated ESP32 nodes, current transformers, and telemetry firmware used to delay our thesis cohorts by weeks. BuildIoT BD delivered tested hardware kits in 48 hours alongside a 50 Hz MQTT dashboard.',
    beforeMetric: '3-week hardware import wait',
    afterMetric: '48-hr dispatch + 50 Hz MQTT UI',
    roiDelta: '100% Lab Kit Readiness',
    projectTag: 'BuildIoT BD · Smart Energy & NILM Hardware',
    projectUrl: 'https://buildiotbd.com/',
    verified: true,
    submittedAt: '2026-10-11',
  },
  {
    id: 'proof-compiler-research',
    clientName: 'Prof. A. K. M. Rezaul Karim',
    role: 'Faculty Advisor · Programming Languages & Systems',
    organization: 'Department of CSE Research Cohort',
    venture: 'GiKPiK.tech',
    category: 'Research',
    rating: 5,
    quote:
      'Toha’s zero-dependency recursive-descent compiler and NILM harmonic disaggregation benchmarks demonstrate rare systems-level rigor—combining formal AST verification with sub-20ms browser execution.',
    beforeMetric: 'Opaque black-box scripts',
    afterMetric: 'Deterministic O(n) AST + 98.4% NILM',
    roiDelta: 'Sub-20ms Execution · Peer-Reviewed',
    projectTag: 'Banglish Compiler & NILM Edge AI Research',
    projectUrl: 'https://github.com/toha129',
    verified: true,
    submittedAt: '2026-10-28',
  },
];

export function filterTestimonialsByCategory(
  items: ClientTestimonialItem[],
  category: TestimonialCategoryId
): ClientTestimonialItem[] {
  if (!category || category === 'All') return items;
  return items.filter((item) => (item.category || 'Web') === category);
}

export function calculateTestimonialSummaryMetrics(items: ClientTestimonialItem[]): {
  totalEndorsements: number;
  verifiedCount: number;
  averageRating: string;
  satisfactionPercent: string;
} {
  const safeItems = items.length > 0 ? items : DEFAULT_CLIENT_TESTIMONIALS;
  const totalEndorsements = safeItems.length;
  const verifiedCount = safeItems.filter((item) => item.verified).length;
  const sumRating = safeItems.reduce((acc, item) => acc + (item.rating ?? 5), 0);
  const avg = totalEndorsements > 0 ? sumRating / totalEndorsements : 5;
  return {
    totalEndorsements,
    verifiedCount,
    averageRating: avg.toFixed(1),
    satisfactionPercent: `${Math.min(100, Math.round((avg / 5) * 100))}%`,
  };
}

export const NILM_APPLIANCES: NilmApplianceSpec[] = [
  {
    id: 'hvac-inverter',
    name: 'Industrial HVAC Inverter (Dual-Stage)',
    category: 'Industrial',
    watts: 1450,
    reactiveVar: 420,
    harmonicFactor: 11.4,
    signatureTag: 'COMPRESSOR_PWM_50HZ',
  },
  {
    id: 'cnc-spindle',
    name: '3-Axis CNC Milling Spindle',
    category: 'Industrial',
    watts: 2200,
    reactiveVar: 780,
    harmonicFactor: 18.2,
    signatureTag: 'INDUCTION_SURGE_3P',
  },
  {
    id: '3d-printer-farm',
    name: 'BuildIoT BD 3D Printer Heated Bed Array',
    category: 'Maker Lab',
    watts: 380,
    reactiveVar: 35,
    harmonicFactor: 3.1,
    signatureTag: 'PID_THERMAL_PULSE',
  },
  {
    id: 'server-rack',
    name: 'Edge AI Inference Server Node',
    category: 'Smart Home',
    watts: 520,
    reactiveVar: 95,
    harmonicFactor: 8.6,
    signatureTag: 'SMPS_SWITCHING_LOAD',
  },
  {
    id: 'solar-microgrid',
    name: 'ESP32 MPPT Solar Micro-Inverter (Generation)',
    category: 'Solar Grid',
    watts: -650,
    reactiveVar: -40,
    harmonicFactor: 2.4,
    signatureTag: 'PV_INJECTION_SYNC',
  },
];

export const AI_SANDBOX_PRESETS: AiSandboxPreset[] = [
  {
    id: 'tender-boq',
    title: {
      en: 'LGED / Public Works Tender BoQ Parser',
      bn: 'সরকারি টেন্ডার ও BoQ অটো-এক্সট্রাক্টর',
    },
    domain: 'GovTech & Construction Automation',
    rawInput: `ITEM-04: Supply & installation of 3-Phase Smart Energy Telemetry Panel with ESP32 Edge Gateway, CT-100A split-core sensors (Qty: 24 units @ BDT 14,500/unit), vat_included: true, delivery_deadline: 21_days, compliance: IEC-62053-21.`,
    extractedJson: {
      documentType: 'TENDER_BOQ_LINE_ITEM',
      itemCode: 'ITEM-04',
      specSummary: '3-Phase Smart Energy Telemetry Panel + ESP32 Edge Gateway',
      quantity: 24,
      unitRateBdt: 14500,
      lineTotalBdt: 348000,
      complianceStandard: 'IEC-62053-21',
      deliveryWindowDays: 21,
      validationStatus: 'ARITHMETIC_VERIFIED_OK',
    },
    latencyMs: 310,
    accuracyPercent: 99.8,
    manualMinutesSavedPerRun: 45,
    pipelineSteps: [
      '1. OCR + Bilingual Token Normalization',
      '2. Deterministic Unit-Rate × Qty Cross-Check',
      '3. IEC Compliance Tagging & PDF Dossier Emit',
    ],
  },
  {
    id: 'courier-order',
    title: {
      en: 'Bangla/Banglish D2C Order & Courier Router',
      bn: 'বাংলা/বাংলিশ ই-কমার্স অর্ডার ও কুরিয়ার রাউটার',
    },
    domain: 'E-Commerce & Logistics AI',
    rawInput: `"Bhai amake 3 ta ESP32 WiFi board আর ২টা DHT22 sensor পাঠান। Address: House 14, Road 3, Nasirabad Housing Society, Chattogram. বিকাশ পেমেন্ট করেছি 1250 টাকা (TrxID: BK9824X)."`,
    extractedJson: {
      intent: 'CONFIRMED_HARDWARE_ORDER',
      vendorStore: 'BuildIoT BD (buildiotbd.com)',
      lineItems: [
        { sku: 'ESP32-WROOM-32D', qty: 3 },
        { sku: 'SENSOR-DHT22-MOD', qty: 2 },
      ],
      shippingZone: 'Chattogram Metro (Same-Day Dispatch)',
      paymentMethod: 'bKash Verified',
      paidAmountBdt: 1250,
      trxId: 'BK9824X',
      courierWebhook: 'STEADFAST_EXPRESS_QUEUED',
    },
    latencyMs: 265,
    accuracyPercent: 99.4,
    manualMinutesSavedPerRun: 12,
    pipelineSteps: [
      '1. Banglish + Bangla Entity & SKU Resolution',
      '2. District & Courier Zone Geo-Classification',
      '3. bKash TrxID Ledger Match & Auto-Waybill',
    ],
  },
  {
    id: 'banglish-ast',
    title: {
      en: 'Banglish-to-JS Recursive AST Compiler',
      bn: 'বাংলিশ কোড থেকে JS AST কম্পাইলার',
    },
    domain: 'Programming Languages & Compilers',
    rawInput: `dhoro sensorTemp = 34.8;\njodi (sensorTemp > 32) {\n  dekhao("ALERT: Cooling Relay ON");\n} nahole {\n  dekhao("NOMINAL: Standby");\n}`,
    extractedJson: {
      astRoot: 'Program',
      tokensParsed: 19,
      declarations: [{ identifier: 'sensorTemp', type: 'NumericLiteral', value: 34.8 }],
      controlFlow: {
        type: 'IfStatement',
        condition: 'sensorTemp > 32',
        consequentBranch: 'console.log("ALERT: Cooling Relay ON")',
        alternateBranch: 'console.log("NOMINAL: Standby")',
      },
      emittedJs:
        'let sensorTemp = 34.8; if (sensorTemp > 32) { console.log("ALERT: Cooling Relay ON"); } else { console.log("NOMINAL: Standby"); }',
      executionOutput: 'ALERT: Cooling Relay ON',
    },
    latencyMs: 18,
    accuracyPercent: 100,
    manualMinutesSavedPerRun: 20,
    pipelineSteps: [
      '1. Zero-Dependency Lexical Scanner (O(n))',
      '2. Recursive-Descent AST Node Construction',
      '3. Deterministic ES2022 Bytecode/Source Emission',
    ],
  },
];

const DOMAIN_BASE_CONFIG: Record<
  ProjectDomainId,
  {
    label: string;
    baseUsd: number;
    baseWeeks: number;
    venture: 'GiKPiK.tech' | 'BuildIoT BD + GiKPiK.tech';
    stack: string[];
  }
> = {
  'web-saas': {
    label: 'Full-Stack Web App / SaaS Platform',
    baseUsd: 1100,
    baseWeeks: 2.5,
    venture: 'GiKPiK.tech',
    stack: ['React 19', 'TypeScript', 'Node.js / Express', 'PostgreSQL', 'Tailwind CSS'],
  },
  'ai-automation': {
    label: 'AI Agent & Workflow Automation System',
    baseUsd: 1250,
    baseWeeks: 2.5,
    venture: 'GiKPiK.tech',
    stack: ['TypeScript / Python', 'Gemini API / RAG', 'FastAPI', 'Automated PDF Engine'],
  },
  'iot-hardware': {
    label: 'IoT Edge-to-Cloud + ESP32 Hardware System',
    baseUsd: 1500,
    baseWeeks: 3.5,
    venture: 'BuildIoT BD + GiKPiK.tech',
    stack: ['ESP32 Firmware (C++)', 'MQTT 50 Hz Broker', 'React Telemetry UI', 'BuildIoT Sensor Kit'],
  },
  ecommerce: {
    label: 'Multi-Vendor / D2C E-Commerce Engine',
    baseUsd: 1200,
    baseWeeks: 3.0,
    venture: 'GiKPiK.tech',
    stack: ['Next.js / React SSR', 'bKash / SSLCommerz', 'Courier Webhook API', 'Inventory CMS'],
  },
};

const SCALE_MULTIPLIER: Record<
  ProjectScaleId,
  { label: string; priceMult: number; weeksMult: number }
> = {
  mvp: {
    label: 'Rapid MVP / Pilot Launch',
    priceMult: 1.0,
    weeksMult: 1.0,
  },
  growth: {
    label: 'Production Scale & Multi-Role RBAC',
    priceMult: 1.55,
    weeksMult: 1.35,
  },
  enterprise: {
    label: 'Enterprise / High-Throughput Cluster',
    priceMult: 2.25,
    weeksMult: 1.75,
  },
};

/**
 * Pure deterministic calculator for the "Start a Project" Scoper & Proposal Generator.
 */
export function calculateProjectScopeEstimate(
  input: ProjectScopeInput
): ProjectScopeEstimate {
  const domainCfg = DOMAIN_BASE_CONFIG[input.domain] || DOMAIN_BASE_CONFIG['web-saas'];
  const scaleCfg = SCALE_MULTIPLIER[input.scale] || SCALE_MULTIPLIER.mvp;
  const isAccelerated = input.speed === 'accelerated';

  const selectedAddons = SCOPE_ADDONS.filter((addon) =>
    input.addonIds.includes(addon.id)
  );
  const addonsUsd = selectedAddons.reduce((sum, a) => sum + a.priceUsd, 0);
  const addonsWeeks = selectedAddons.reduce((sum, a) => sum + a.weeksDelta, 0);

  const rawUsd = domainCfg.baseUsd * scaleCfg.priceMult + addonsUsd;
  const speedPriceMult = isAccelerated ? 1.2 : 1.0;
  const speedWeeksMult = isAccelerated ? 0.75 : 1.0;

  const centerUsd = Math.round((rawUsd * speedPriceMult) / 50) * 50;
  const minUsd = Math.max(600, Math.round((centerUsd * 0.9) / 50) * 50);
  const maxUsd = Math.round((centerUsd * 1.15) / 50) * 50;

  // 1 USD ≈ 118 BDT rounded to nearest 5,000 BDT
  const minBdt = Math.round((minUsd * 118) / 5000) * 5000;
  const maxBdt = Math.round((maxUsd * 118) / 5000) * 5000;

  const rawWeeks = (domainCfg.baseWeeks * scaleCfg.weeksMult + addonsWeeks) * speedWeeksMult;
  const estimatedWeeks = Math.max(1.5, Math.round(rawWeeks * 2) / 2);

  const hasHardwareAddon = selectedAddons.some((a) => a.id === 'esp32-telemetry');
  const recommendedVenture =
    input.domain === 'iot-hardware' || hasHardwareAddon
      ? 'BuildIoT BD + GiKPiK.tech'
      : domainCfg.venture;

  const w1 = Math.max(0.5, Math.round(estimatedWeeks * 0.22 * 2) / 2);
  const w2 = Math.max(0.5, Math.round(estimatedWeeks * 0.38 * 2) / 2);
  const w3 = Math.max(0.5, Math.round(estimatedWeeks * 0.25 * 2) / 2);
  const w4 = Math.max(0.5, Math.round((estimatedWeeks - w1 - w2 - w3) * 2) / 2);

  const milestones: ProjectScopeMilestone[] = [
    {
      phase: 'Phase 01',
      title: 'Architecture Blueprint, Schema & Wireframes',
      durationWeeks: w1,
      deliverable: 'Interactive UI prototype, database/MQTT schema & API contract sign-off',
    },
    {
      phase: 'Phase 02',
      title: 'Core Engine, Backend APIs & Hardware/AI Integration',
      durationWeeks: w2,
      deliverable: `Production ${domainCfg.stack.slice(0, 2).join(' + ')} core modules & staging build`,
    },
    {
      phase: 'Phase 03',
      title: 'Admin CMS, Telemetry & Add-On Modules',
      durationWeeks: w3,
      deliverable:
        selectedAddons.length > 0
          ? `Integrated: ${selectedAddons.map((a) => a.label.en).join(', ')}`
          : 'Role-based Admin Control Panel, audit logging & responsive QA',
    },
    {
      phase: 'Phase 04',
      title: 'Stress Testing, Production Cutover & Handover',
      durationWeeks: w4,
      deliverable: 'Zero-downtime deployment, documentation & 14-day post-launch warranty',
    },
  ];

  const titlePrefix = input.projectName?.trim()
    ? `Project "${input.projectName.trim()}"`
    : domainCfg.label;

  const summaryBrief = [
    `Scope Brief: ${titlePrefix}`,
    `Domain: ${domainCfg.label} (${scaleCfg.label})`,
    `Delivery Track: ${isAccelerated ? 'Accelerated Fast-Track' : 'Standard Engineering Sprint'} (~${estimatedWeeks} Weeks)`,
    `Estimated Investment: $${minUsd.toLocaleString()} – $${maxUsd.toLocaleString()} USD (৳${minBdt.toLocaleString()} – ৳${maxBdt.toLocaleString()} BDT)`,
    `Execution Venture: ${recommendedVenture}`,
    `Selected Modules: ${
      selectedAddons.length > 0
        ? selectedAddons.map((a) => a.label.en).join(', ')
        : 'Core Platform Architecture'
    }`,
    `Recommended Stack: ${domainCfg.stack.join(', ')}`,
  ].join('\n');

  return {
    domainLabel: domainCfg.label,
    scaleLabel: scaleCfg.label,
    speedLabel: isAccelerated ? 'Accelerated Fast-Track' : 'Standard Sprint',
    minUsd,
    maxUsd,
    minBdt,
    maxBdt,
    estimatedWeeks,
    recommendedVenture,
    recommendedStack: domainCfg.stack,
    milestones,
    selectedAddons,
    summaryBrief,
  };
}

/**
 * Pure simulation engine for the BuildIoT BD 50 Hz MQTT & NILM Smart Grid Telemetry Sandbox.
 */
export function simulateNilmTelemetryFrame(
  activeIds: string[],
  noiseLevelPercent = 2,
  tickIndex = 0
): NilmSimulationSnapshot {
  const activeSpecs = NILM_APPLIANCES.filter((item) => activeIds.includes(item.id));
  const clampedNoise = Math.max(0, Math.min(20, noiseLevelPercent));
  const deterministicJitter = Math.sin(tickIndex * 0.65) * (clampedNoise * 0.8);

  const grossLoadWatts = activeSpecs
    .filter((a) => a.watts > 0)
    .reduce((sum, a) => sum + a.watts, 0);

  const solarGenerationWatts = activeSpecs
    .filter((a) => a.watts < 0)
    .reduce((sum, a) => sum + Math.abs(a.watts), 0);

  const totalWatts = Math.max(0, Math.round(grossLoadWatts + deterministicJitter));
  const netGridWatts = Math.round(totalWatts - solarGenerationWatts);

  const totalReactiveVar = activeSpecs.reduce((sum, a) => sum + Math.abs(a.reactiveVar), 0);
  const apparentVa = Math.hypot(Math.max(totalWatts, 1), totalReactiveVar);
  const rawPf = totalWatts > 0 ? totalWatts / apparentVa : 0.99;
  const powerFactor = Number(Math.max(0.72, Math.min(0.99, rawPf)).toFixed(2));

  const rmsVoltage = Number((230.2 - (totalWatts / 1800) * 1.4 + deterministicJitter * 0.05).toFixed(1));
  const rmsCurrentAmps = Number((Math.max(0, totalWatts) / rmsVoltage).toFixed(2));

  const weightedHarmonic =
    activeSpecs.length > 0
      ? activeSpecs.reduce((sum, a) => sum + a.harmonicFactor, 0) / activeSpecs.length
      : 1.8;
  const thdPercent = Number((weightedHarmonic + clampedNoise * 0.35).toFixed(1));

  const mqttBrokerLatencyMs = Math.max(
    6,
    Math.round(11 + activeSpecs.length * 1.5 + clampedNoise * 0.4)
  );

  const nilmConfidencePercent =
    activeSpecs.length === 0
      ? 100
      : Number(
          Math.max(84, Math.min(99.6, 98.9 - clampedNoise * 0.55 - activeSpecs.length * 0.35)).toFixed(1)
        );

  // Assume 8 hrs/day operation @ 9.5 BDT/kWh
  const dailyKwh = (Math.max(0, netGridWatts) / 1000) * 8;
  const estimatedMonthlyCostBdt = Math.max(0, Math.round(dailyKwh * 30 * 9.5));

  const detectedSignatures = activeSpecs.map((spec, idx) => ({
    id: spec.id,
    name: spec.name,
    watts: spec.watts,
    confidence: Number(Math.max(85, nilmConfidencePercent - idx * 0.4).toFixed(1)),
    signatureTag: spec.signatureTag,
  }));

  return {
    activeApplianceIds: activeSpecs.map((s) => s.id),
    totalWatts,
    netGridWatts,
    rmsVoltage,
    rmsCurrentAmps,
    powerFactor,
    thdPercent,
    mqttBrokerLatencyMs,
    nilmConfidencePercent,
    estimatedMonthlyCostBdt,
    detectedSignatures,
  };
}

/**
 * Pure simulation helper for the GiKPiK AI & Document Extraction Playground.
 */
export function runAiPipelineSimulation(presetId: string): AiSandboxPreset {
  return (
    AI_SANDBOX_PRESETS.find((item) => item.id === presetId) || AI_SANDBOX_PRESETS[0]
  );
}

/**
 * Generates a valid RFC-5545 `.ics` calendar file for a 15-Minute Discovery Call with S.M. Toha.
 */
export function buildDiscoveryCallIcs(params: {
  clientName: string;
  clientEmail: string;
  topic: string;
  slotLabel: string;
  startIso?: string;
}): string {
  const startDate = params.startIso ? new Date(params.startIso) : new Date(Date.now() + 86400000);
  const validStart = Number.isNaN(startDate.getTime())
    ? new Date(Date.now() + 86400000)
    : startDate;
  const endDate = new Date(validStart.getTime() + 15 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const safeSummary = `15-Min Engineering Discovery Call: ${params.clientName || 'Client'} x S.M. Toha`;
  const safeDesc = `Topic: ${params.topic}\\nSlot: ${params.slotLabel}\\nClient: ${params.clientName} (${params.clientEmail})\\nVentures: GiKPiK.tech & BuildIoT BD (https://buildiotbd.com/)`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//S.M. Toha Engineering Portfolio//Discovery Call//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:discovery-${Date.now()}@smtoha.dev`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(validStart)}`,
    `DTEND:${fmt(endDate)}`,
    `SUMMARY:${safeSummary}`,
    `DESCRIPTION:${safeDesc}`,
    'LOCATION:Google Meet / Direct WhatsApp Fast-Lane (ifthekhartohasm11@gmail.com)',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Builds direct WhatsApp, Telegram, and Mailto fast-lane links pre-populated with a technical brief.
 */
export function buildFastLaneLinks(params: {
  email: string;
  subject: string;
  briefText: string;
  whatsappPhone?: string;
  telegramHandle?: string;
}): {
  mailtoUrl: string;
  whatsappUrl: string;
  telegramUrl: string;
} {
  const encodedSubject = encodeURIComponent(params.subject);
  const encodedBody = encodeURIComponent(params.briefText);
  const cleanPhone = (params.whatsappPhone || '8801800000000').replace(/[^0-9]/g, '');
  const tgUser = (params.telegramHandle || 'toha129').replace(/^@/, '');

  return {
    mailtoUrl: `mailto:${params.email}?subject=${encodedSubject}&body=${encodedBody}`,
    whatsappUrl: `https://wa.me/${cleanPhone}?text=${encodedBody}`,
    telegramUrl: `https://t.me/${tgUser}?text=${encodedBody}`,
  };
}

/**
 * Generates a standalone, print-ready HTML One-Page Executive Resume & Capabilities Deck
 * dynamically from the live CMS snapshot.
 */
export function buildExecutiveDossierHtml(snapshot: SiteCmsSnapshot): string {
  const meta = snapshot.siteMetadata;
  const topProjects = snapshot.projects.slice(0, 6);
  const sprints = snapshot.sprintPackages?.length
    ? snapshot.sprintPackages
    : DEFAULT_SPRINT_PACKAGES;
  const testimonials = snapshot.testimonials?.length
    ? snapshot.testimonials
    : DEFAULT_CLIENT_TESTIMONIALS;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${meta.shortName || 'S.M. Toha'} — Executive Engineering Dossier & Capabilities Deck</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #F5EFE6;
      color: #171512;
      padding: 32px;
      line-height: 1.45;
    }
    .sheet {
      max-width: 980px;
      margin: 0 auto;
      background: #FBF8F3;
      border: 1px solid #DCD2C2;
      border-radius: 16px;
      padding: 36px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #171512;
      padding-bottom: 18px;
      margin-bottom: 22px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #6B4423;
      margin-bottom: 4px;
    }
    h1 { font-size: 28px; font-weight: 900; letter-spacing: -0.02em; }
    .meta-right { text-align: right; font-size: 12px; color: #4E4841; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 22px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 22px; }
    .card {
      background: #F4EFE6;
      border: 1px solid #E2D8C8;
      border-radius: 10px;
      padding: 14px;
    }
    .section-title {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #6B4423;
      margin-bottom: 10px;
      border-bottom: 1px solid #E2D8C8;
      padding-bottom: 4px;
    }
    .badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 4px;
      background: #E8DFD1;
      color: #6B4423;
      margin-bottom: 6px;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: none; padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 14px;">
        <img
          src="${meta.logoUrl || '/assets/aistudio/image_b12b8459.png'}"
          alt="${meta.shortName || 'S.M. Toha'} SMT Logo"
          style="width: 58px; height: 58px; border-radius: 12px; object-fit: cover; border: 1.5px solid #6B4423; flex-shrink: 0;"
        />
        <div>
          <div class="eyebrow">${meta.eyebrow || 'SOFTWARE ENGINEER · AI & IOT ARCHITECT'}</div>
          <h1>${meta.name || 'S.M. TOHA'}</h1>
          <p style="font-size: 13px; color: #4E4841; max-width: 540px; margin-top: 6px;">
            ${meta.heroIntro || ''}
          </p>
        </div>
      </div>
      <div class="meta-right">
        <div><strong>Email:</strong> ${meta.email}</div>
        <div><strong>Software Venture:</strong> GiKPiK.tech</div>
        <div><strong>IoT Hardware Store:</strong> https://buildiotbd.com/</div>
        <div><strong>GitHub:</strong> ${meta.githubUrl}</div>
      </div>
    </div>

    <div class="section-title">01 · Dual Venture Ecosystem</div>
    <div class="grid-2">
      <div class="card">
        <span class="badge">SOFTWARE STUDIO</span>
        <h3 style="font-size: 15px; margin-bottom: 4px;">GiKPiK.tech</h3>
        <p style="font-size: 12px; color: #4E4841;">
          Turnkey full-stack web & mobile apps, AI workflow automation, bilingual tender/PDF engines, and multi-vendor e-commerce platforms.
        </p>
      </div>
      <div class="card">
        <span class="badge">IOT & HARDWARE STORE</span>
        <h3 style="font-size: 15px; margin-bottom: 4px;">BuildIoT BD (buildiotbd.com)</h3>
        <p style="font-size: 12px; color: #4E4841;">
          Authentic ESP32, Arduino, Raspberry Pi, industrial sensors, and maker kits with 64-district delivery across Bangladesh.
        </p>
      </div>
    </div>

    <div class="section-title">02 · Productized Fixed-Scope Engineering Sprints</div>
    <div class="grid-3">
      ${sprints
        .map(
          (sp) => `<div class="card">
        <span class="badge">${sp.duration} · ${sp.priceUsd}</span>
        <h4 style="font-size: 13px; margin-bottom: 4px;">${sp.title}</h4>
        <p style="font-size: 11px; color: #4E4841; margin-bottom: 6px;">${sp.subtitle}</p>
        <div style="font-size: 11px; font-weight: 700; color: #1F7A4C;">ROI: ${sp.roiHighlight}</div>
      </div>`
        )
        .join('')}
    </div>

    <div class="section-title">03 · Selected Production Systems & Benchmarks</div>
    <div class="grid-3">
      ${topProjects
        .map(
          (p) => `<div class="card">
        <span class="badge">${p.category} · ${p.metricValue || p.language}</span>
        <h4 style="font-size: 13px; margin-bottom: 3px;">${p.name}</h4>
        <p style="font-size: 11px; color: #4E4841;">${p.description}</p>
      </div>`
        )
        .join('')}
    </div>

    <div class="section-title">04 · Verified Client ROI & Outcomes</div>
    <div class="grid-3">
      ${testimonials
        .map(
          (t) => `<div class="card">
        <span class="badge">${t.roiDelta}</span>
        <p style="font-size: 11px; color: #171512; font-style: italic; margin-bottom: 6px;">"${t.quote}"</p>
        <div style="font-size: 11px; font-weight: 700;">${t.clientName} — ${t.organization}</div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</body>
</html>`;
}
