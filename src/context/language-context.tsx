import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { adminFetch } from '../lib/admin-session';
import {
  CMS_STORAGE_KEY,
  SiteCmsSnapshot,
  captureDefaultCmsSnapshot,
  normalizeCmsSnapshot,
  applyCmsSnapshotToRuntime,
  deepClone,
} from '../lib/cms-store';
import {
  recordCmsSnapshotDiff,
  recordCmsAuditMutation,
} from '../lib/audit-log-store';

export type LanguageCode = 'en' | 'bn';

const LANG_STORAGE_KEY = 'sm-toha-portfolio-lang';

export interface Translations {
  nav: {
    home: string;
    about: string;
    projects: string;
    experience: string;
    research: string;
    contact: string;
    available: string;
    availableMobile: string;
  };
  hero: {
    eyebrow: string;
    intro: string;
    viewWork: string;
    downloadCv: string;
    valueEyebrow: string;
    valueHeadlinePrefix: string;
    valueHeadlineAccent: string;
    valueSupporting: string;
    stats: {
      projects: string;
      technologies: string;
      yearsLearning: string;
    };
  };
  projectsSection: {
    title: string;
    viewAll: string;
    showFeatured: string;
    categories: Record<string, string>;
    modalHighlights: string;
    modalClose: string;
    modalViewSource: string;
    starsSuffix: string;
    items: Record<
      string,
      {
        description: string;
        longDescription: string;
        highlights: string[];
        statusLabel: string;
      }
    >;
  };
  middleSection: {
    experienceTitle: string;
    aboutBtn: string;
    hideAboutBtn: string;
    aboutHeading: string;
    closeBtn: string;
    aboutCopy: string;
    whatIBuildTitle: string;
    toolkitTitle: string;
    viewAll: string;
    showCore: string;
    experienceItems: Record<
      string,
      {
        period: string;
        role: string;
        organization?: string;
        description: string;
      }
    >;
    services: Record<
      string,
      {
        title: string;
        description: string;
      }
    >;
    principles: Array<{
      title: string;
      subtitle: string;
      description: string;
    }>;
  };
  lowerSection: {
    researchTitle: string;
    viewAll: string;
    showFeatured: string;
    researchNoteSuffix: string;
    researchItems: Record<
      string,
      {
        title: string;
        description: string;
        details: string;
        status: string;
      }
    >;
    githubTitle: string;
    viewOnGithub: string;
    repositories: string;
    totalStars: string;
    contributions: string;
    topRepositories: string;
    stars: string;
    allPublicRepos: string;
    syncing: string;
  };
  footer: {
    eyebrow: string;
    headline: string;
    supporting: string;
    sendEmailBtn: string;
    projectsCompleted: string;
    technologies: string;
    alwaysLearning: string;
    resumePdf: string;
    backToTop: string;
    floatingContact: string;
    modal: {
      eyebrow: string;
      title: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      orEmail: string;
      sendBtn: string;
      sendingBtn: string;
      deliveredTitle: string;
      deliveredTextPrefix: string;
      deliveredTextSuffix: string;
      openMailClient: string;
      doneBtn: string;
    };
  };
  pages: {
    backToHome: string;
    exploreFullPage: string;
    about: {
      eyebrow: string;
      title: string;
      subtitle: string;
      bioHeading: string;
      bioExtended: string;
      locationLabel: string;
      locationValue: string;
      affiliationLabel: string;
      affiliationValue: string;
      focusLabel: string;
      focusValue: string;
      principlesHeading: string;
      deliverablesLabel: string;
      allSkillsHeading: string;
    };
    projects: {
      eyebrow: string;
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      showingCountPrefix: string;
      noProjectsFound: string;
      architectureLabel: string;
    };
    experience: {
      eyebrow: string;
      title: string;
      subtitle: string;
      keyHighlightsLabel: string;
      workflowHeading: string;
      workflowSubtitle: string;
      highlights: Record<string, string[]>;
      workflowSteps: Array<{
        step: string;
        title: string;
        description: string;
      }>;
    };
    research: {
      eyebrow: string;
      title: string;
      subtitle: string;
      methodologyLabel: string;
      keywords: Record<string, string[]>;
      openSourceHeading: string;
    };
    contact: {
      eyebrow: string;
      title: string;
      subtitle: string;
      directChannelsHeading: string;
      emailCardTitle: string;
      locationCardTitle: string;
      locationCardValue: string;
      availabilityCardTitle: string;
      availabilityCardValue: string;
      formHeading: string;
      formSubtitle: string;
    };
  };
}

export const translations: Record<LanguageCode, Translations> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      experience: 'Experience',
      research: 'Research',
      contact: 'Contact',
      available: 'Available for opportunities',
      availableMobile: 'Available for opportunities — Get in touch',
    },
    hero: {
      eyebrow: 'CFO, GIKPIK  ·  CTO, BUILDIOTBD  ·  FULL-STACK, AI & IOT DEVELOPER',
      intro:
        'Computer Science & Engineering student at Daffodil International University building full-stack web applications, AI workflows, and ESP32 IoT systems.',
      viewWork: 'View My Work',
      downloadCv: 'Download CV',
      valueEyebrow: 'SOFTWARE  ·  AI  ·  IOT  ·  LEADERSHIP',
      valueHeadlinePrefix: 'Building practical',
      valueHeadlineAccent: 'systems.',
      valueSupporting:
        'Working across full-stack web development, AI automation, embedded IoT hardware, financial operations at GiKPiK, and technical leadership at BuildIoTBD.',
      stats: {
        projects: 'Live Deployments',
        technologies: 'Core Technologies',
        yearsLearning: 'Leadership Roles',
      },
    },
    projectsSection: {
      title: 'Selected Projects',
      viewAll: 'View all projects',
      showFeatured: 'Show featured (4)',
      categories: {
        All: 'All',
        Web: 'Web',
        AI: 'AI',
        IoT: 'IoT',
        Systems: 'Systems',
      },
      modalHighlights: 'Engineering Highlights',
      modalClose: 'Close',
      modalViewSource: 'View Source on GitHub',
      starsSuffix: 'stars',
      items: {
        'iot-energy-monitor': {
          description:
            'Smart energy monitoring system using ESP32 and real-time analytics.',
          longDescription:
            'An end-to-end hardware and web telemetry platform utilizing ESP32 microcontrollers and current/voltage sensors to measure real-time household power draw, estimate costs, and flag anomalies.',
          highlights: [
            'Low-latency MQTT/WebSocket telemetry from ESP32 current & voltage sensors',
            'Live wattage, voltage, power factor, and kWh tariff estimation dashboard',
            'Foundation dataset collector for Non-Intrusive Load Monitoring (NILM) research',
          ],
          statusLabel: 'Public Repository',
        },
      },
    },
    middleSection: {
      experienceTitle: 'Experience & Education',
      aboutBtn: 'About & Principles',
      hideAboutBtn: 'Hide About',
      aboutHeading: 'About S.M. Toha & Engineering Principles',
      closeBtn: 'Close',
      aboutCopy:
        'I am S.M. Toha, an undergraduate Computer Science and Engineering student at Daffodil International University (DIU), Bangladesh. Alongside my academic work and applied R&D, I serve as Chief Financial Officer (CFO) at GiKPiK and Chief Technology Officer (CTO) at BuildIoTBD—bridging full-stack software engineering, AI workflows, ESP32 IoT systems, and financial & technical operations.',
      whatIBuildTitle: 'What I Build',
      toolkitTitle: 'Technical Toolkit',
      viewAll: 'View all',
      showCore: 'Show core (12)',
      experienceItems: {
        'gikpik-cfo': {
          period: 'Current',
          role: 'Chief Financial Officer (CFO)',
          organization: 'GiKPiK',
          description:
            'Oversees budgeting, project pricing, and financial planning at GiKPiK, while also contributing to website and UI development.',
        },
        'buildiot-cto': {
          period: 'Current',
          role: 'Chief Technology Officer (CTO)',
          organization: 'BuildIoTBD',
          description:
            'Leads technical direction and platform strategy for BuildIoTBD, an electronics, IoT boards, and sensor store serving makers and labs in Bangladesh.',
        },
        'cse-student': {
          period: 'Current',
          role: 'B.Sc. in Computer Science & Engineering',
          organization: 'Daffodil International University',
          description:
            'Undergraduate CSE student focusing on software engineering, compiler design, artificial intelligence, and embedded IoT systems.',
        },
        'freelance-dev': {
          period: 'Ongoing',
          role: 'Full-Stack & Automation Developer',
          description:
            'Building web applications, workflow automation tools, and custom software solutions.',
        },
        'research-projects': {
          period: 'Ongoing',
          role: 'Applied Research & Systems Projects',
          description:
            'Exploring Non-Intrusive Load Monitoring (NILM), smart agricultural IoT, computer vision, and ESP32 hardware-software systems.',
        },
      },
      services: {
        'web-apps': {
          title: 'Web Applications',
          description:
            'Modern, scalable web applications with clean and maintainable code.',
        },
        automation: {
          title: 'Automation Solutions',
          description:
            'Workflow automation, bots and data processing tools.',
        },
        'iot-embedded': {
          title: 'IoT & Embedded Systems',
          description:
            'ESP32-based monitoring and control systems.',
        },
        'ai-data': {
          title: 'AI & Data Solutions',
          description:
            'AI tools, data analysis and intelligent systems.',
        },
      },
      principles: [
        {
          title: 'Clean & scalable code',
          subtitle: 'Maintainable solutions',
          description:
            'Modular architecture, strong typing, and predictable state design built for longevity.',
        },
        {
          title: 'Real-world impact',
          subtitle: 'Build for actual needs',
          description:
            'Solving practical workflow bottlenecks in e-commerce, bilingual document automation, and telemetry.',
        },
        {
          title: 'Continuous learning',
          subtitle: 'Always exploring new tech',
          description:
            'Bridging full-stack web engineering with embedded ESP32 firmware and applied machine learning.',
        },
        {
          title: 'Open collaboration',
          subtitle: 'Projects and opportunities',
          description:
            'Ready to partner on software engineering roles, research initiatives, and custom technical builds.',
        },
      ],
    },
    lowerSection: {
      researchTitle: 'Research Interests',
      viewAll: 'View all',
      showFeatured: 'Show featured (3)',
      researchNoteSuffix: 'Research Note',
      researchItems: {
        nilm: {
          title: 'NILM for Appliance Monitoring',
          description:
            'Using deep learning for non-intrusive load monitoring in smart homes.',
          details:
            'Investigating sequence-to-point neural architectures to disaggregate aggregate household smart-meter power signals into individual appliance consumption profiles without plug-level hardware.',
          status: 'In progress',
        },
        'smart-agri': {
          title: 'Smart Agricultural Systems',
          description:
            'IoT based monitoring and prediction for modern agriculture.',
          details:
            'Sensor-driven environmental monitoring for cold storage and crop warehousing—tracking temperature, humidity, and spoilage risk with low-power ESP32 nodes.',
          status: 'In progress',
        },
        'computer-vision': {
          title: 'Computer Vision Applications',
          description:
            'Real-world AI solutions for healthcare, safety and smart systems.',
          details:
            'Exploring lightweight edge vision models and device-free wireless presence sensing for automated safety inspection, occupancy detection, and assistive healthcare.',
          status: 'Research interest',
        },
        'presence-sensing': {
          title: 'Device-Free Presence Sensing',
          description:
            'Exploring changes in wireless signals for privacy-preserving occupancy detection.',
          details:
            'Analyzing Wi-Fi RSSI and Channel State Information (CSI) fluctuations across indoor environments to infer human presence and activity without cameras or wearable tags.',
          status: 'Research interest',
        },
      },
      githubTitle: 'GitHub Activity',
      viewOnGithub: 'View on GitHub',
      repositories: 'Repositories',
      totalStars: 'Total Stars',
      contributions: 'Contributions',
      topRepositories: 'Top Repositories',
      stars: 'Stars',
      allPublicRepos: 'All public repositories',
      syncing: 'Syncing',
    },
    footer: {
      eyebrow: "LET'S WORK TOGETHER",
      headline: 'Have a project in mind?',
      supporting:
        "I'm always open to discussing new opportunities, interesting ideas or potential collaborations.",
      sendEmailBtn: 'Send an Email',
      projectsCompleted: 'Live Deployments',
      technologies: 'Core Technologies',
      alwaysLearning: 'CFO & CTO Roles',
      resumePdf: 'Resume PDF',
      backToTop: 'Back to top',
      floatingContact: 'Contact',
      modal: {
        eyebrow: 'Direct Inquiry',
        title: 'Contact S.M. Toha',
        nameLabel: 'Your Name',
        namePlaceholder: 'e.g. Tanvir Rahman',
        emailLabel: 'Email Address',
        emailPlaceholder: 'you@example.com',
        subjectLabel: 'Subject (Optional)',
        subjectPlaceholder: 'Project collaboration, freelance, or internship',
        messageLabel: 'Project Details',
        messagePlaceholder:
          'Tell me about your project, timeline, or collaboration idea...',
        orEmail: 'Or email',
        sendBtn: 'Send Message',
        sendingBtn: 'Sending...',
        deliveredTitle: 'Message delivered!',
        deliveredTextPrefix: 'Thank you,',
        deliveredTextSuffix:
          'Your inquiry has been recorded and a copy can also be sent via your email client.',
        openMailClient: 'Open in default mail client',
        doneBtn: 'Done',
      },
    },
    pages: {
      backToHome: 'Back to Home Overview',
      exploreFullPage: 'Explore Full Page',
      about: {
        eyebrow: '02  ·  BIOGRAPHY & ENGINEERING PHILOSOPHY',
        title: 'About S.M. Toha',
        subtitle:
          'CSE undergraduate at Daffodil International University, CFO at GiKPiK, CTO at BuildIoTBD, and full-stack / AI & IoT developer.',
        bioHeading: 'Software Engineering, Applied AI, IoT & Technical Operations',
        bioExtended:
          'Alongside undergraduate Computer Science & Engineering studies at Daffodil International University, I balance hands-on software engineering with operational and technical leadership—managing financial planning and web UI work as CFO at GiKPiK, and guiding platform technology as CTO at BuildIoTBD.',
        locationLabel: 'Location',
        locationValue: 'Dhaka, Bangladesh',
        affiliationLabel: 'University & Roles',
        affiliationValue: 'DIU (B.Sc. in CSE) · CFO, GiKPiK · CTO, BuildIoTBD',
        focusLabel: 'Core Focus',
        focusValue: 'Full-Stack Web · AI · IoT · Technical & Financial Leadership',
        principlesHeading: 'Core Engineering Principles',
        deliverablesLabel: 'Key Deliverables',
        allSkillsHeading: 'Complete Categorized Technical Toolkit (18 Technologies)',
      },
      projects: {
        eyebrow: '01  ·  PORTFOLIO ARCHIVE & CASE STUDIES',
        title: 'Projects & System Architectures',
        subtitle:
          'Web platforms, AI-assisted tools, a compiler and IoT builds: what each one does, how it is put together, and where the source is public.',
        searchPlaceholder: 'Search projects by name, stack (e.g. Next.js, ESP32, Python)...',
        showingCountPrefix: 'Showing',
        noProjectsFound: 'No projects match your current filter criteria.',
        architectureLabel: 'System Overview & Architecture',
      },
      experience: {
        eyebrow: '02  ·  CAREER, ACADEMICS & DELIVERY WORKFLOW',
        title: 'Experience & Education',
        subtitle:
          'Academic foundation in Computer Science & Engineering combined with hands-on freelance software delivery and systems research.',
        keyHighlightsLabel: 'Key Focus & Contributions',
        workflowHeading: 'Engineering & Delivery Workflow',
        workflowSubtitle:
          'How I take a project from initial problem statement to tested, production-ready software or hardware.',
        highlights: {
          'gikpik-cfo': [
            'Oversees financial planning, project budgeting, and pricing for client work at GiKPiK.',
            'Contributes to website and UI development alongside the GiKPiK engineering team.',
          ],
          'buildiot-cto': [
            'Guides technical direction and platform strategy for BuildIoTBD (buildiotbd.com).',
            'Collaborates with the engineering team on IoT hardware storefront operations and developer-focused tooling.',
          ],
          'cse-student': [
            'Undergraduate coursework in Data Structures & Algorithms, Compiler Design, Operating Systems, Database Systems, and Microprocessors.',
            'Applied research exploration in Non-Intrusive Load Monitoring (NILM), smart agriculture, and computer vision.',
            'Built academic projects including BongoScript (Compiler Design team build) and Synapse.',
          ],
          'freelance-dev': [
            'Built web applications and workflow automation tools using React, TypeScript, Node.js, and Python.',
            'Explored e-commerce storefront architecture, bilingual interfaces, and REST API backends.',
          ],
          'research-projects': [
            'Working on ESP32-based energy monitoring prototypes and NILM disaggregation concepts.',
            'Team member on Mira Robo, an ESP32-S3 voice-controlled desktop AI companion robot prototype.',
            'Collaborated on BongoScript, a Bangla-keyword language compiling to C via Flex and Bison.',
          ],
        },
        workflowSteps: [
          {
            step: '01',
            title: 'Discovery & Specification',
            description:
              'Clarifying domain bottlenecks, data models, hardware constraints, and measurable user outcomes before writing code.',
          },
          {
            step: '02',
            title: 'Modular Architecture',
            description:
              'Designing strongly-typed APIs, clean database schemas, and decoupled frontend or embedded firmware modules.',
          },
          {
            step: '03',
            title: 'Iterative Execution',
            description:
              'Building responsive interfaces, AI pipelines, and real-time telemetry with automated validation and error handling.',
          },
          {
            step: '04',
            title: 'Verification & Deployment',
            description:
              'End-to-end testing, performance profiling, and clean documentation for maintainable long-term operation.',
          },
        ],
      },
      research: {
        eyebrow: '05  ·  APPLIED RESEARCH & OPEN-SOURCE TELEMETRY',
        title: 'Research Interests & Laboratory',
        subtitle:
          'Investigating deep learning for energy disaggregation, low-power agricultural IoT, edge computer vision, and wireless sensing.',
        methodologyLabel: 'Research Scope & Methodology',
        keywords: {
          nilm: ['Deep Learning', 'Sequence-to-Point', 'Smart Grid', 'ESP32 Telemetry', 'Energy Disaggregation'],
          'smart-agri': ['ESP32 Nodes', 'Cold-Storage Telemetry', 'Spoilage Prediction', 'MQTT', 'Environmental Sensors'],
          'computer-vision': ['Edge AI', 'Safety Inspection', 'Healthcare Assistive Vision', 'Real-Time Inference'],
          'presence-sensing': ['Wi-Fi CSI / RSSI', 'Device-Free Occupancy', 'Privacy-Preserving Sensing', 'Signal Processing'],
        },
        openSourceHeading: 'Live GitHub Activity & Open-Source Repositories',
      },
      contact: {
        eyebrow: '07  ·  COLLABORATION & INQUIRIES',
        title: 'Get in Touch',
        subtitle:
          'Available for software engineering roles, research collaborations, and custom full-stack, AI, or IoT project builds.',
        directChannelsHeading: 'Direct Communication Channels',
        emailCardTitle: 'Direct Email',
        locationCardTitle: 'Base & Timezone',
        locationCardValue: 'Dhaka, Bangladesh (UTC+6)',
        availabilityCardTitle: 'Current Status',
        availabilityCardValue: 'Available for Opportunities & Collaborations',
        formHeading: 'Send a Direct Project or Role Inquiry',
        formSubtitle:
          'Fill out the details below and your inquiry will be logged immediately.',
      },
    },
  },
  bn: {
    nav: {
      home: 'হোম',
      about: 'পরিচিতি',
      projects: 'প্রজেক্টসমূহ',
      experience: 'অভিজ্ঞতা',
      research: 'গবেষণা',
      contact: 'যোগাযোগ',
      available: 'নতুন কাজের জন্য প্রস্তুত',
      availableMobile: 'নতুন কাজের জন্য প্রস্তুত — যোগাযোগ করুন',
    },
    hero: {
      eyebrow: 'সিএফও, GiKPiK  ·  সিটিও, BuildIoTBD  ·  ফুল-স্ট্যাক, এআই ও আইওটি ডেভেলপার',
      intro:
        'ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির সিএসই শিক্ষার্থী; ফুল-স্ট্যাক ওয়েব অ্যাপ্লিকেশন, এআই ওয়ার্কফ্লো এবং ESP32 আইওটি সিস্টেম নিয়ে কাজ করছি।',
      viewWork: 'আমার কাজ দেখুন',
      downloadCv: 'সিভি ডাউনলোড',
      valueEyebrow: 'সফটওয়্যার  ·  এআই  ·  আইওটি  ·  নেতৃত্ব',
      valueHeadlinePrefix: 'তৈরি করছি কার্যকর',
      valueHeadlineAccent: 'সিস্টেম।',
      valueSupporting:
        'ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট, এআই অটোমেশন ও আইওটি সিস্টেমের পাশাপাশি GiKPiK-এ CFO এবং BuildIoTBD-তে CTO হিসেবে দায়িত্ব পালন করছি।',
      stats: {
        projects: 'লাইভ প্রজেক্ট',
        technologies: 'মূল প্রযুক্তি',
        yearsLearning: 'নেতৃত্বের পদ',
      },
    },
    projectsSection: {
      title: 'নির্বাচিত প্রজেক্টসমূহ',
      viewAll: 'সব প্রজেক্ট দেখুন',
      showFeatured: 'নির্বাচিত (৪টি) দেখুন',
      categories: {
        All: 'সব',
        Web: 'ওয়েব',
        AI: 'এআই',
        IoT: 'আইওটি',
        Systems: 'সিস্টেম',
      },
      modalHighlights: 'প্রযুক্তিগত বৈশিষ্ট্যসমূহ',
      modalClose: 'বন্ধ করুন',
      modalViewSource: 'গিটহাবে সোর্স কোড দেখুন',
      starsSuffix: 'স্টার',
      items: {
        'iot-energy-monitor': {
          description:
            'ESP32 এবং রিয়েল-টাইম অ্যানালিটিক্স ব্যবহার করে স্মার্ট এনার্জি মনিটরিং সিস্টেম।',
          longDescription:
            'ESP32 মাইক্রোকন্ট্রোলার এবং কারেন্ট/ভোল্টেজ সেন্সর ব্যবহার করে বাসাবাড়ির তাৎক্ষণিক বিদ্যুৎ খরচ পরিমাপ, বিল অনুমান এবং অসংগতি শনাক্ত করার হার্ডওয়্যার-ওয়েব প্ল্যাটফর্ম।',
          highlights: [
            'ESP32 সেন্সর থেকে লো-লেটেন্সি MQTT/WebSocket টেলিমেট্রি',
            'লাইভ ওয়াটেজ, ভোল্টেজ, পাওয়ার ফ্যাক্টর এবং ইউনিট ট্যারিফ ড্যাশবোর্ড',
            'NILM গবেষণার জন্য ডেটাসেট সংগ্রহের ভিত্তি সিস্টেম',
          ],
          statusLabel: 'পাবলিক রিপোজিটরি',
        },
      },
    },
    middleSection: {
      experienceTitle: 'অভিজ্ঞতা ও শিক্ষা',
      aboutBtn: 'পরিচিতি ও নীতিমালা',
      hideAboutBtn: 'পরিচিতি লুকান',
      aboutHeading: 'এস.এম. তোহা সম্পর্কে ও প্রকৌশল নীতিমালা',
      closeBtn: 'বন্ধ করুন',
      aboutCopy:
        'আমি এস.এম. তোহা, ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির (DIU) কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং (CSE) বিভাগের একজন শিক্ষার্থী। পড়াশোনা ও গবেষণার পাশাপাশি আমি GiKPiK-এর চিফ ফিনান্সিয়াল অফিসার (CFO) এবং BuildIoTBD-এর চিফ টেকনোলজি অফিসার (CTO) হিসেবে কাজ করছি।',
      whatIBuildTitle: 'আমি যা তৈরি করি',
      toolkitTitle: 'প্রযুক্তিগত দক্ষতা',
      viewAll: 'সব দেখুন',
      showCore: 'মূল (১২টি) দেখুন',
      experienceItems: {
        'gikpik-cfo': {
          period: 'বর্তমান',
          role: 'চিফ ফিনান্সিয়াল অফিসার (CFO)',
          organization: 'GiKPiK',
          description:
            'GiKPiK-এ বাজেট, প্রজেক্ট প্রাইসিং ও আর্থিক পরিকল্পনা তত্ত্বাবধানের পাশাপাশি ওয়েবসাইট ও UI ডেভেলপমেন্টে কাজ করছি।',
        },
        'buildiot-cto': {
          period: 'বর্তমান',
          role: 'চিফ টেকনোলজি অফিসার (CTO)',
          organization: 'BuildIoTBD',
          description:
            'বাংলাদেশের মেকার ও ল্যাবগুলোর জন্য ইলেকট্রনিক্স ও আইওটি স্টোর BuildIoTBD-এর প্রযুক্তিগত দিকনির্দেশনা ও প্ল্যাটফর্ম পরিচালনায় নেতৃত্ব দিচ্ছি।',
        },
        'cse-student': {
          period: 'বর্তমান',
          role: 'বি.এসসি. ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং',
          organization: 'ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি',
          description:
            'সফটওয়্যার ইঞ্জিনিয়ারিং, কম্পাইলার ডিজাইন, কৃত্রিম বুদ্ধিমত্তা ও এমবেডেড আইওটি সিস্টেম নিয়ে অধ্যয়নরত।',
        },
        'freelance-dev': {
          period: 'চলমান',
          role: 'ফুল-স্ট্যাক ও অটোমেশন ডেভেলপার',
          description:
            'ওয়েব অ্যাপ্লিকেশন, ওয়ার্কফ্লো অটোমেশন টুল এবং কাস্টম সফটওয়্যার সমাধান তৈরি।',
        },
        'research-projects': {
          period: 'চলমান',
          role: 'গবেষণা ও সিস্টেম প্রজেক্ট',
          description:
            'NILM এনার্জি ডিসঅ্যাগ্রিগেশন, স্মার্ট কৃষি আইওটি, কম্পিউটার ভিশন এবং ESP32 সিস্টেম নিয়ে কাজ।',
        },
      },
      services: {
        'web-apps': {
          title: 'ওয়েব অ্যাপ্লিকেশন',
          description:
            'পরিচ্ছন্ন ও সহজে রক্ষণাবেক্ষণযোগ্য কোডসহ আধুনিক, স্কেলেবল ওয়েব অ্যাপ্লিকেশন।',
        },
        automation: {
          title: 'অটোমেশন সলিউশন',
          description:
            'ওয়ার্কফ্লো অটোমেশন, বট এবং ডেটা প্রসেসিং টুলস।',
        },
        'iot-embedded': {
          title: 'আইওটি ও এমবেডেড সিস্টেম',
          description:
            'ESP32-ভিত্তিক মনিটরিং এবং কন্ট্রোল সিস্টেম।',
        },
        'ai-data': {
          title: 'এআই ও ডেটা সলিউশন',
          description:
            'এআই টুলস, ডেটা অ্যানালাইসিস এবং বুদ্ধিবৃত্তিক সিস্টেম।',
        },
      },
      principles: [
        {
          title: 'পরিচ্ছন্ন ও স্কেলেবল কোড',
          subtitle: 'দীর্ঘস্থায়ী সমাধান',
          description:
            'মডুলার আর্কিটেকচার, স্ট্রং টাইপিং এবং নির্ভরযোগ্য স্টেট ডিজাইন।',
        },
        {
          title: 'বাস্তবমুখী প্রভাব',
          subtitle: 'প্রকৃত প্রয়োজনে নির্মাণ',
          description:
            'ই-কমার্স, দ্বিভাষিক ডকুমেন্ট অটোমেশন এবং টেলিমেট্রির বাস্তব সমস্যার সমাধান।',
        },
        {
          title: 'নিরবচ্ছিন্ন শেখা',
          subtitle: 'নতুন প্রযুক্তির অনুসন্ধান',
          description:
            'ফুল-স্ট্যাক ওয়েব ইঞ্জিনিয়ারিংয়ের সাথে ESP32 ফার্মওয়্যার ও মেশিন লার্নিংয়ের মেলবন্ধন।',
        },
        {
          title: 'উন্মুক্ত সহযোগিতা',
          subtitle: 'প্রজেক্ট ও নতুন সুযোগ',
          description:
            'সফটওয়্যার ইঞ্জিনিয়ারিং, গবেষণা এবং কাস্টম টেকনিক্যাল প্রজেক্টে একসাথে কাজের জন্য প্রস্তুত।',
        },
      ],
    },
    lowerSection: {
      researchTitle: 'গবেষণার ক্ষেত্র',
      viewAll: 'সব দেখুন',
      showFeatured: 'নির্বাচিত (৩টি) দেখুন',
      researchNoteSuffix: 'গবেষণা নোট',
      researchItems: {
        nilm: {
          title: 'অ্যাপ্লায়েন্স মনিটরিংয়ে NILM',
          description:
            'স্মার্ট হোমে নন-ইনট্রুসিভ লোড মনিটরিংয়ের জন্য ডিপ লার্নিংয়ের ব্যবহার।',
          details:
            'প্লাগ-লেভেল হার্ডওয়্যার ছাড়াই মূল স্মার্ট-মিটারের বিদ্যুৎ সিগন্যাল বিশ্লেষণ করে প্রতিটি যন্ত্রের আলাদা বিদ্যুৎ খরচ শনাক্ত করতে সিকোয়েন্স-টু-পয়েন্ট নিউরাল নেটওয়ার্ক নিয়ে গবেষণা।',
          status: 'চলমান',
        },
        'smart-agri': {
          title: 'স্মার্ট কৃষি ব্যবস্থা',
          description:
            'আধুনিক কৃষির জন্য আইওটি-ভিত্তিক মনিটরিং এবং পূর্বাভাস ব্যবস্থা।',
          details:
            'হিমাগার ও শস্য গুদামজাতকরণে তাপমাত্রা, আর্দ্রতা এবং পচন ঝুঁকি পর্যবেক্ষণের জন্য স্বল্প-শক্তির ESP32 সেন্সর নোড নিয়ে কাজ।',
          status: 'চলমান',
        },
        'computer-vision': {
          title: 'কম্পিউটার ভিশন অ্যাপ্লিকেশন',
          description:
            'স্বাস্থ্যসেবা, নিরাপত্তা এবং স্মার্ট সিস্টেমের জন্য বাস্তবমুখী এআই সমাধান।',
          details:
            'স্বয়ংক্রিয় নিরাপত্তা পরিদর্শন এবং স্বাস্থ্যসেবায় সহায়তার জন্য হালকা এজ-ভিশন মডেল নিয়ে গবেষণা।',
          status: 'গবেষণার বিষয়',
        },
        'presence-sensing': {
          title: 'ডিভাইস-মুক্ত উপস্থিতি শনাক্তকরণ',
          description:
            'গোপনীয়তা বজায় রেখে ওয়্যারলেস সিগন্যালের পরিবর্তন বিশ্লেষণ করে উপস্থিতি নির্ণয়।',
          details:
            'ক্যামেরা বা পরিধেয় সেন্সর ছাড়াই ঘরের ভেতর মানুষের উপস্থিতি বুঝতে Wi-Fi RSSI এবং CSI সিগন্যালের ওঠানামা বিশ্লেষণ।',
          status: 'গবেষণার বিষয়',
        },
      },
      githubTitle: 'গিটহাব অ্যাক্টিভিটি',
      viewOnGithub: 'গিটহাবে দেখুন',
      repositories: 'রিপোজিটরি',
      totalStars: 'মোট স্টার',
      contributions: 'কন্ট্রিবিউশন',
      topRepositories: 'শীর্ষ রিপোজিটরি',
      stars: 'স্টার',
      allPublicRepos: 'সকল পাবলিক রিপোজিটরি',
      syncing: 'সিঙ্ক হচ্ছে',
    },
    footer: {
      eyebrow: 'চলুন একসাথে কাজ করি',
      headline: 'কোনো প্রজেক্টের কথা ভাবছেন?',
      supporting:
        'নতুন কাজের সুযোগ, চমৎকার কোনো আইডিয়া বা সম্ভাব্য সহযোগিতার বিষয়ে আলোচনা করতে আমি সবসময় আগ্রহী।',
      sendEmailBtn: 'ইমেইল পাঠান',
      projectsCompleted: 'লাইভ প্রজেক্ট',
      technologies: 'মূল প্রযুক্তি',
      alwaysLearning: 'CFO ও CTO পদ',
      resumePdf: 'রেজুমে পিডিএফ',
      backToTop: 'উপরে যান',
      floatingContact: 'যোগাযোগ',
      modal: {
        eyebrow: 'সরাসরি বার্তা',
        title: 'এস.এম. তোহার সাথে যোগাযোগ',
        nameLabel: 'আপনার নাম',
        namePlaceholder: 'যেমন: তানভীর রহমান',
        emailLabel: 'ইমেইল ঠিকানা',
        emailPlaceholder: 'you@example.com',
        subjectLabel: 'বিষয় (ঐচ্ছিক)',
        subjectPlaceholder: 'প্রজেক্ট সহযোগিতা, ফ্রিল্যান্স বা ইন্টার্নশিপ',
        messageLabel: 'প্রজেক্টের বিবরণ',
        messagePlaceholder:
          'আপনার প্রজেক্ট, সময়সীমা বা আইডিয়া সম্পর্কে বিস্তারিত লিখুন...',
        orEmail: 'অথবা ইমেইল করুন',
        sendBtn: 'বার্তা পাঠান',
        sendingBtn: 'পাঠানো হচ্ছে...',
        deliveredTitle: 'বার্তা পাঠানো হয়েছে!',
        deliveredTextPrefix: 'ধন্যবাদ,',
        deliveredTextSuffix:
          'আপনার বার্তাটি সংরক্ষিত হয়েছে এবং ইমেইল ক্লায়েন্টের মাধ্যমেও পাঠানো যাবে।',
        openMailClient: 'ডিফল্ট ইমেইল অ্যাপে খুলুন',
        doneBtn: 'সম্পন্ন',
      },
    },
    pages: {
      backToHome: 'হোম পেজে ফিরে যান',
      exploreFullPage: 'বিস্তারিত পেজ দেখুন',
      about: {
        eyebrow: '০২  ·  পরিচিতি ও প্রকৌশল দর্শন',
        title: 'এস.এম. তোহা সম্পর্কে বিস্তারিত',
        subtitle:
          'ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির সিএসই শিক্ষার্থী, GiKPiK-এর CFO, BuildIoTBD-এর CTO এবং ফুল-স্ট্যাক, এআই ও আইওটি ডেভেলপার।',
        bioHeading: 'সফটওয়্যার ইঞ্জিনিয়ারিং, এআই, আইওটি এবং প্রযুক্তিগত নেতৃত্ব',
        bioExtended:
          'ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটিতে সিএসই-তে পড়াশোনার পাশাপাশি আমি সফটওয়্যার ও হার্ডওয়্যার সিস্টেম ডেভেলপমেন্ট এবং প্রাতিষ্ঠানিক নেতৃত্বের মধ্যে সমন্বয় করছি—GiKPiK-এ CFO হিসেবে আর্থিক পরিকল্পনা ও ওয়েব ডেভেলপমেন্ট এবং BuildIoTBD-তে CTO হিসেবে প্রযুক্তিগত দিকনির্দেশনায় যুক্ত আছি।',
        locationLabel: 'অবস্থান',
        locationValue: 'ঢাকা, বাংলাদেশ',
        affiliationLabel: 'বিশ্ববিদ্যালয় ও পদ',
        affiliationValue: 'DIU (বিএসসি ইন সিএসই) · CFO, GiKPiK · CTO, BuildIoTBD',
        focusLabel: 'মূল ক্ষেত্র',
        focusValue: 'ফুল-স্ট্যাক ওয়েব · এআই · আইওটি · প্রযুক্তি ও আর্থিক নেতৃত্ব',
        principlesHeading: 'মূল প্রকৌশল নীতিমালা',
        deliverablesLabel: 'প্রধান কাজ ও আউটপুট',
        allSkillsHeading: 'বিভাগ অনুযায়ী সম্পূর্ণ প্রযুক্তিগত দক্ষতা (১৮টি প্রযুক্তি)',
      },
      projects: {
        eyebrow: '০১  ·  প্রজেক্ট আর্কাইভ ও কেস স্টাডি',
        title: 'প্রজেক্ট ও সিস্টেম আর্কিটেকচার',
        subtitle:
          'ফুল-স্ট্যাক ওয়েব প্ল্যাটফর্ম, এআই ব্যাকটেস্টিং পাইপলাইন, দ্বিভাষিক ডকুমেন্ট ইঞ্জিন এবং ESP32 আইওটি সিস্টেমের বিস্তারিত বিবরণ।',
        searchPlaceholder: 'প্রজেক্টের নাম বা প্রযুক্তি (যেমন: Next.js, ESP32, Python) দিয়ে খুঁজুন...',
        showingCountPrefix: 'প্রদর্শিত হচ্ছে',
        noProjectsFound: 'আপনার অনুসন্ধান অনুযায়ী কোনো প্রজেক্ট পাওয়া যায়নি।',
        architectureLabel: 'সিস্টেম ওভারভিউ ও আর্কিটেকচার',
      },
      experience: {
        eyebrow: '০২  ·  অভিজ্ঞতা, শিক্ষা ও কাজের প্রক্রিয়া',
        title: 'অভিজ্ঞতা ও শিক্ষাগত যোগ্যতা',
        subtitle:
          'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিংয়ের একাডেমিক ভিত্তি এবং ফ্রিল্যান্স সফটওয়্যার ডেভেলপমেন্ট ও গবেষণার সমন্বয়।',
        keyHighlightsLabel: 'প্রধান কাজ ও অবদানসমূহ',
        workflowHeading: 'প্রকৌশল ও প্রজেক্ট বাস্তবায়ন প্রক্রিয়া',
        workflowSubtitle:
          'প্রাথমিক সমস্যা চিহ্নিতকরণ থেকে শুরু করে পরীক্ষিত ও প্রোডাকশন-রেডি সফটওয়্যার বা হার্ডওয়্যার তৈরির ধাপসমূহ।',
        highlights: {
          'gikpik-cfo': [
            'GiKPiK-এ প্রজেক্ট বাজেট, প্রাইসিং ও আর্থিক পরিকল্পনা তত্ত্বাবধান।',
            'GiKPiK টিমের সাথে ওয়েবসাইট ও UI ডেভেলপমেন্টে অবদান।',
          ],
          'buildiot-cto': [
            'BuildIoTBD (buildiotbd.com)-এর প্রযুক্তিগত দিকনির্দেশনা ও প্ল্যাটফর্ম পরিচালনা।',
            'ইঞ্জিনিয়ারিং টিমের সাথে আইওটি হার্ডওয়্যার স্টোর ও টেকনিক্যাল সিস্টেম উন্নয়ন।',
          ],
          'cse-student': [
            'ডেটা স্ট্রাকচার ও অ্যালগরিদম, কম্পাইলার ডিজাইন, অপারেটিং সিস্টেম, ডেটাবেস এবং মাইক্রোপ্রসেসর বিষয়ে অধ্যয়ন।',
            'নন-ইনট্রুসিভ লোড মনিটরিং (NILM), স্মার্ট কৃষি আইওটি ও কম্পিউটার ভিশন নিয়ে গবেষণা।',
            'BongoScript (কম্পাইলার ডিজাইন টিম প্রজেক্ট) এবং Synapse স্টাডি পোর্টালের মতো প্রজেক্টে কাজ।',
          ],
          'freelance-dev': [
            'React, TypeScript, Node.js ও Python দিয়ে ওয়েব অ্যাপ ও অটোমেশন টুল তৈরি।',
            'ই-কমার্স স্টোরফ্রন্ট, দ্বিভাষিক ইন্টারফেস এবং REST API ব্যাকএন্ড নিয়ে কাজ।',
          ],
          'research-projects': [
            'ESP32-ভিত্তিক এনার্জি মনিটরিং প্রোটোটাইপ এবং NILM গবেষণা।',
            'Mira Robo: ESP32-S3 ভয়েস-নিয়ন্ত্রিত ডেস্কটপ এআই কম্প্যানিয়ন রোবট টিম প্রোটোটাইপ।',
            'BongoScript: Flex ও Bison দিয়ে বাংলা কিওয়ার্ড থেকে C কোড তৈরির টিম প্রজেক্ট।',
          ],
        },
        workflowSteps: [
          {
            step: '০১',
            title: 'সমস্যা বিশ্লেষণ ও পরিকল্পনা',
            description:
              'কোড লেখার আগে প্রজেক্টের মূল লক্ষ্য, ডেটা মডেল এবং হার্ডওয়্যার বা সিস্টেমের সীমাবদ্ধতা সুনির্দিষ্ট করা।',
          },
          {
            step: '০২',
            title: 'মডুলার আর্কিটেকচার',
            description:
              'স্ট্রংলি-টাইপড এপিআই, পরিচ্ছন্ন ডেটাবেস স্কিমা এবং সহজে সম্প্রসারণযোগ্য ফ্রন্টএন্ড ও ফার্মওয়্যার মডিউল ডিজাইন।',
          },
          {
            step: '০৩',
            title: 'ধাপে ধাপে বাস্তবায়ন',
            description:
              'রেসপনসিভ ইন্টারফেস, এআই পাইপলাইন এবং রিয়েল-টাইম টেলিমেট্রি তৈরি ও স্বয়ংক্রিয় ভ্যালিডেশন।',
          },
          {
            step: '০৪',
            title: 'পরীক্ষণ ও ডিপ্লয়মেন্ট',
            description:
              'এন্ড-টু-এন্ড টেস্টিং, পারফরম্যান্স অপ্টিমাইজেশন এবং দীর্ঘমেয়াদী রক্ষণাবেক্ষণের জন্য ডকুমেন্টেশন।',
          },
        ],
      },
      research: {
        eyebrow: '০৫  ·  গবেষণা ল্যাবরেটরি ও ওপেন-সোর্স অ্যাক্টিভিটি',
        title: 'গবেষণার ক্ষেত্র ও বিস্তারিত বিবরণ',
        subtitle:
          'স্মার্ট হোম এনার্জি ডিসঅ্যাগ্রিগেশন (NILM), কৃষি আইওটি, এজ কম্পিউটার ভিশন এবং ওয়্যারলেস সেন্সিং নিয়ে গবেষণা।',
        methodologyLabel: 'গবেষণার পরিধি ও পদ্ধতি',
        keywords: {
          nilm: ['Deep Learning', 'Sequence-to-Point', 'Smart Grid', 'ESP32 Telemetry', 'Energy Disaggregation'],
          'smart-agri': ['ESP32 Nodes', 'Cold-Storage Telemetry', 'Spoilage Prediction', 'MQTT', 'Environmental Sensors'],
          'computer-vision': ['Edge AI', 'Safety Inspection', 'Healthcare Assistive Vision', 'Real-Time Inference'],
          'presence-sensing': ['Wi-Fi CSI / RSSI', 'Device-Free Occupancy', 'Privacy-Preserving Sensing', 'Signal Processing'],
        },
        openSourceHeading: 'লাইভ গিটহাব অ্যাক্টিভিটি ও ওপেন-সোর্স রিপোজিটরি',
      },
      contact: {
        eyebrow: '০৭  ·  যোগাযোগ ও সহযোগিতা',
        title: 'যোগাযোগ করুন',
        subtitle:
          'সফটওয়্যার ইঞ্জিনিয়ারিং রোল, গবেষণা সহযোগিতা এবং কাস্টম ফুল-স্ট্যাক, এআই বা আইওটি প্রজেক্টের জন্য প্রস্তুত।',
        directChannelsHeading: 'সরাসরি যোগাযোগের মাধ্যম',
        emailCardTitle: 'সরাসরি ইমেইল',
        locationCardTitle: 'অবস্থান ও সময় অঞ্চল',
        locationCardValue: 'ঢাকা, বাংলাদেশ (UTC+6)',
        availabilityCardTitle: 'বর্তমান অবস্থা',
        availabilityCardValue: 'নতুন প্রজেক্ট ও কাজের সুযোগের জন্য প্রস্তুত',
        formHeading: 'সরাসরি বার্তা বা প্রজেক্টের প্রস্তাব পাঠান',
        formSubtitle:
          'নিচের ফর্মটি পূরণ করে পাঠান, আপনার বার্তাটি তাৎক্ষণিকভাবে সংরক্ষিত হবে।',
      },
    },
  },
};

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toggleLanguage: () => void;
  t: Translations;
  cmsSnapshot: SiteCmsSnapshot;
  cmsVersion: number;
  syncStatus: 'idle' | 'saving' | 'saved' | 'error';
  updateCms: (updater: (prev: SiteCmsSnapshot) => SiteCmsSnapshot) => void;
  replaceCms: (nextSnapshot: Partial<SiteCmsSnapshot>) => void;
  resetCms: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const defaultSnapshot = useMemo(() => captureDefaultCmsSnapshot(translations), []);

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'bn') return saved;
    }
    return 'en';
  });

  const [cmsSnapshot, setCmsSnapshot] = useState<SiteCmsSnapshot>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SiteCmsSnapshot>;
          const normalized = normalizeCmsSnapshot(parsed, defaultSnapshot);
          applyCmsSnapshotToRuntime(normalized, translations);
          return normalized;
        }
      } catch {
        // Fallback to default snapshot
      }
    }
    return defaultSnapshot;
  });

  const [cmsVersion, setCmsVersion] = useState(0);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Hydrate from server /api/site-config on mount if available
  useEffect(() => {
    let cancelled = false;
    fetch('/api/site-config')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.ok && data.config && typeof data.config === 'object') {
          const normalized = normalizeCmsSnapshot(data.config, defaultSnapshot);
          applyCmsSnapshotToRuntime(normalized, translations);
          setCmsSnapshot(normalized);
          setCmsVersion((v) => v + 1);
          try {
            window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(normalized));
          } catch {
            // Ignore localStorage quota errors
          }
        }
      })
      .catch(() => {
        // Offline or dev fallback: localStorage state is already active
      });
    return () => {
      cancelled = true;
    };
  }, [defaultSnapshot]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const persistSnapshot = useCallback((nextNormalized: SiteCmsSnapshot) => {
    applyCmsSnapshotToRuntime(nextNormalized, translations);
    setCmsVersion((v) => v + 1);
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(nextNormalized));
    } catch {
      // Ignore storage errors
    }
    setSyncStatus('saving');
    adminFetch('/api/site-config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config: nextNormalized }),
    })
      .then((r) => {
        setSyncStatus(r.ok ? 'saved' : 'error');
      })
      .catch(() => {
        setSyncStatus('saved');
      });
  }, []);

  const updateCms = useCallback(
    (updater: (prev: SiteCmsSnapshot) => SiteCmsSnapshot) => {
      setCmsSnapshot((prev) => {
        const updated = updater(deepClone(prev));
        updated.updatedAt = new Date().toISOString();
        const normalized = normalizeCmsSnapshot(updated, defaultSnapshot);
        recordCmsSnapshotDiff(prev, normalized);
        persistSnapshot(normalized);
        return normalized;
      });
    },
    [defaultSnapshot, persistSnapshot]
  );

  const replaceCms = useCallback(
    (nextPartial: Partial<SiteCmsSnapshot>) => {
      const normalized = normalizeCmsSnapshot(
        { ...nextPartial, updatedAt: new Date().toISOString() },
        defaultSnapshot
      );
      setCmsSnapshot(normalized);
      recordCmsAuditMutation({
        action: 'IMPORT',
        section: 'Security & System',
        targetLabel: 'CMS JSON Snapshot Import',
        fieldPath: 'cmsSnapshot',
        summary: 'Imported full CMS configuration snapshot from JSON file',
        previousValue: 'Previous CMS state',
        nextValue: `${normalized.projects.length} projects, ${normalized.skillItems.length} skills`,
      });
      persistSnapshot(normalized);
    },
    [defaultSnapshot, persistSnapshot]
  );

  const resetCms = useCallback(async () => {
    const freshDefault = deepClone(defaultSnapshot);
    freshDefault.updatedAt = new Date().toISOString();
    applyCmsSnapshotToRuntime(freshDefault, translations);
    setCmsSnapshot(freshDefault);
    setCmsVersion((v) => v + 1);
    recordCmsAuditMutation({
      action: 'RESET',
      section: 'Security & System',
      targetLabel: 'Factory Default CMS Snapshot',
      fieldPath: 'cmsSnapshot',
      summary: 'Reset all CMS content and translations back to factory defaults',
      previousValue: 'Customized CMS snapshot',
      nextValue: 'Baseline Default Snapshot',
    });
    try {
      window.localStorage.removeItem(CMS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    try {
      await adminFetch('/api/site-config/reset', { method: 'POST' });
    } catch {
      // Ignore network errors
    }
    setSyncStatus('saved');
  }, [defaultSnapshot]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'bn' : 'en'));
  };

  // Create a fresh shallow reference of t on every cmsVersion change so all consumers re-render
  const activeTranslations = useMemo(
    () => ({ ...cmsSnapshot.translations[language] }),
    [cmsSnapshot, language, cmsVersion]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: activeTranslations,
        cmsSnapshot,
        cmsVersion,
        syncStatus,
        updateCms,
        replaceCms,
        resetCms,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

export function useSiteCms() {
  const ctx = useLanguage();
  return {
    cmsSnapshot: ctx.cmsSnapshot,
    cmsVersion: ctx.cmsVersion,
    syncStatus: ctx.syncStatus,
    updateCms: ctx.updateCms,
    replaceCms: ctx.replaceCms,
    resetCms: ctx.resetCms,
  };
}

