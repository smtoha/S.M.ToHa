import { useState, useEffect, useRef, useCallback } from 'react';
import { useReducedMotion } from 'motion/react';

export interface BotPointerState {
  /** Normalized eye pupil offset in SVG user units (-4.5 to +4.5) */
  eyeX: number;
  eyeY: number;
  /** Subtle body lean/translation in px (-5 to +5) */
  leanX: number;
  leanY: number;
  /** Subtle head/body tilt in degrees (-7 to +7) */
  tiltDeg: number;
  /** Whether the pointer is actively inside the viewport */
  isPointerActive: boolean;
}

export interface HoveredOptionContext {
  /** Unique signature or label of the option the user pointed at */
  optionLabel: string;
  /** Short header displayed in the bot's cloud bubble */
  headline: string;
  /** 2-3 contextual questions related to the pointed option */
  questions: string[];
  /** Target fixed viewport coordinates (x, y) for the bot to travel to */
  botX: number;
  botY: number;
  /** Which direction the bot should point toward the option */
  pointDirection: 'left' | 'right';
  /** Which side the cloud bubble should align so it stays inside the viewport */
  bubbleAlign: 'left' | 'right';
  /** Timestamp of the target lock */
  timestamp: number;
}

export interface BotAnimationOptions {
  /** Speed multiplier for idle & blink animations (default: 1) */
  animationSpeed?: number;
  /** Duration in ms before the initial greeting bubble auto-dismisses (default: 6500) */
  greetingDurationMs?: number;
  /** Current UI language ('en' | 'bn') */
  language?: 'en' | 'bn';
  /** Current active page */
  activePage?: string;
  /** Whether the chat panel is currently open */
  isOpen?: boolean;
  /** Whether the guided tour is currently active */
  isTourActive?: boolean;
}

/**
 * Generates contextual headline + related questions for whatever option/element the user points at.
 */
export function buildContextualQuestionsForOption(
  rawLabel: string,
  activePage: string,
  language: 'en' | 'bn'
): { headline: string; questions: string[] } {
  const cleanLabel = rawLabel.replace(/\s+/g, ' ').trim().slice(0, 42);
  const q = cleanLabel.toLowerCase();

  // 1. Specific Projects
  if (q.includes('shopixxo')) {
    return language === 'bn'
      ? {
          headline: 'ShopixxoBD সম্পর্কে জানতে চান?',
          questions: [
            'ShopixxoBD স্টোরফ্রন্টে কী কী পেজ ও ফিচার আছে?',
            'ShopixxoBD তৈরি করতে কী কী প্রযুক্তি ব্যবহার করা হয়েছে?',
            'GiKPiK কি আমাদের জন্য এমন ই-কমার্স সাইট তৈরি করতে পারবে?',
          ],
        }
      : {
          headline: 'Exploring ShopixxoBD?',
          questions: [
            'What pages and features does the ShopixxoBD storefront have?',
            'What stack is ShopixxoBD built with?',
            'Can GiKPiK build a custom e-commerce platform like this?',
          ],
        };
  }

  if (q.includes('orderflow') || q.includes('order flow')) {
    return language === 'bn'
      ? {
          headline: 'OrderFlow AI দেখছেন?',
          questions: [
            'OrderFlow AI কীভাবে Messenger ও WhatsApp-এর অর্ডার সামলায়?',
            'এতে FastAPI, MongoDB ও Gemini কীভাবে কাজ করে?',
          ],
        }
      : {
          headline: 'Exploring OrderFlow AI?',
          questions: [
            'How does OrderFlow AI handle orders from Messenger and WhatsApp?',
            'How do FastAPI, MongoDB and Gemini fit together in OrderFlow AI?',
          ],
        };
  }

  if (q.includes('homemeal') || q.includes('meal')) {
    return language === 'bn'
      ? {
          headline: 'HomeMeal Manager দেখছেন?',
          questions: [
            'HomeMeal Manager কীভাবে মিলের খরচ ভাগ করে?',
            'এটি কোন প্রযুক্তিতে তৈরি?',
          ],
        }
      : {
          headline: 'Checking HomeMeal Manager?',
          questions: [
            'How does HomeMeal Manager split meal costs between members?',
            'What is HomeMeal Manager built with?',
          ],
        };
  }

  if (q.includes('energy monitor') || q.includes('esp32') || q.includes('iot')) {
    return language === 'bn'
      ? {
          headline: `IoT ও ESP32 (${cleanLabel}) নিয়ে প্রশ্ন আছে?`,
          questions: [
            'ESP32 কীভাবে রিয়েল-টাইম বিদ্যুৎ খরচের ডেটা পাঠায়?',
            'এই প্রজেক্টটি কীভাবে NILM ডিপ লার্নিং গবেষণার সাথে যুক্ত?',
            'সবগুলো IoT ও ESP32 প্রজেক্ট ফিল্টার করে দেখাও',
          ],
        }
      : {
          headline: `Curious about ${cleanLabel || 'ESP32 & IoT'}?`,
          questions: [
            'How does the ESP32 stream real-time sensor telemetry?',
            'How does this connect to S.M. Toha’s NILM research?',
            'Filter all ESP32 & IoT projects for me',
          ],
        };
  }

  if (q.includes('bongoscript') || q.includes('compiler') || q.includes('lexer') || q.includes('parser')) {
    return language === 'bn'
      ? {
          headline: 'BongoScript নিয়ে জানতে চান?',
          questions: [
            'BongoScript-এর লেক্সার ও পার্সার কীভাবে কাজ করে?',
            'BongoScript-এ কোন কোন বাংলা কিওয়ার্ড আছে?',
          ],
        }
      : {
          headline: 'Exploring BongoScript?',
          questions: [
            'How do the BongoScript lexer and parser turn code into C?',
            'Which Bangla keywords does BongoScript support?',
          ],
        };
  }

  if (q.includes('synapse')) {
    return language === 'bn'
      ? {
          headline: 'Synapse প্রজেক্টটি দেখছেন?',
          questions: [
            'Synapse-এর মূল ফিচার এবং টেক স্ট্যাক কী?',
            'এস.এম. তোহার অন্যান্য ওয়েব প্রজেক্টগুলো দেখাও',
          ],
        }
      : {
          headline: 'Checking out Synapse?',
          questions: [
            'What does Synapse offer students and how is it built?',
            'Show me other web projects by S.M. Toha',
          ],
        };
  }

  if (q.includes('mira')) {
    return language === 'bn'
      ? {
          headline: 'Mira Robo দেখছেন?',
          questions: [
            'Mira Robo কীভাবে কথা শুনে উত্তর দেয়?',
            'এই রোবটে কোন হার্ডওয়্যার ব্যবহার করা হয়েছে?',
          ],
        }
      : {
          headline: 'Curious about Mira Robo?',
          questions: [
            'How does Mira Robo listen and answer out loud?',
            'What hardware does the Mira Robo desk robot use?',
          ],
        };
  }

  // 2. GiKPiK.tech & BuildIoT BD Company / Venture Tabs
  if (
    q.includes('gikpik') ||
    q.includes('গিকপিক') ||
    q.includes('buildiot') ||
    q.includes('বিল্ডআইওটি') ||
    q.includes('automation') ||
    q.includes('অটোমেশন') ||
    q.includes('e-commerce') ||
    q.includes('ই-কমার্স') ||
    q.includes('web & mobile') ||
    q.includes('ওয়েব ও মোবাইল') ||
    q.includes('custom software') ||
    q.includes('কাস্টম সফটওয়্যার') ||
    q.includes('dev boards') ||
    q.includes('sensors & modules') ||
    q.includes('maker kits') ||
    q.includes('bulk supply')
  ) {
    return language === 'bn'
      ? {
          headline: `GiKPiK ও BuildIoT BD · "${cleanLabel}"`,
          questions: [
            `GiKPiK ও BuildIoT BD-এর "${cleanLabel}" সেবায় কী কী সুবিধা থাকে?`,
            'BuildIoT BD (buildiotbd.com) থেকে কীভাবে ESP32 ও সেন্সর অর্ডার করা যায়?',
            'GiKPiK টিমের সাথে সফটওয়্যার প্রজেক্ট শুরু করার প্রক্রিয়া কী?',
          ],
        }
      : {
          headline: `Exploring "${cleanLabel}" (GiKPiK & BuildIoT BD)?`,
          questions: [
            `What does "${cleanLabel}" include across GiKPiK.tech & BuildIoT BD?`,
            'What IoT boards, sensors & lab kits are available on buildiotbd.com?',
            'How do we start a software or IoT build with S.M. Toha’s team?',
          ],
        };
  }

  // 3. Research Topics
  if (
    q.includes('nilm') ||
    q.includes('agricultural') ||
    q.includes('কৃষি') ||
    q.includes('vision') ||
    q.includes('ভিশন') ||
    q.includes('presence') ||
    q.includes('research') ||
    q.includes('গবেষণা')
  ) {
    return language === 'bn'
      ? {
          headline: `গবেষণা: "${cleanLabel}"`,
          questions: [
            'NILM গবেষণায় ডিপ লার্নিং কীভাবে যন্ত্রপাতি শনাক্ত করে?',
            'স্মার্ট কৃষি ও কোল্ড-স্টোরেজ মনিটরিং কীভাবে কাজ করে?',
            'গবেষণা সহযোগিতার জন্য কীভাবে যোগাযোগ করব?',
          ],
        }
      : {
          headline: `Exploring "${cleanLabel}" Research?`,
          questions: [
            'How does sequence-to-point neural disaggregation work in NILM?',
            'How are ESP32 nodes used in Smart Agricultural monitoring?',
            'Is S.M. Toha open to AI & IoT research collaborations?',
          ],
        };
  }

  // 4. Navigation / Section Tabs (About, Experience, Projects, Contact)
  if (q === 'about' || q.includes('পরিচিতি') || q.includes('skill') || q.includes('দক্ষতা') || q.includes('principles')) {
    return language === 'bn'
      ? {
          headline: 'পরিচিতি ও দক্ষতা দেখছেন?',
          questions: [
            'এস.এম. তোহার মূল ১৮টি প্রযুক্তি ও দক্ষতা কী কী?',
            'তাঁর ৪টি প্রকৌশল নীতিমালা সম্পর্কে সংক্ষেপে বলুন',
          ],
        }
      : {
          headline: 'Exploring About & Skills?',
          questions: [
            'What are S.M. Toha’s top full-stack, AI, and IoT skills?',
            'Tell me about his CSE background at Daffodil International University',
          ],
        };
  }

  if (q === 'experience' || q.includes('অভিজ্ঞতা') || q.includes('workflow') || q.includes('freelance')) {
    return language === 'bn'
      ? {
          headline: 'অভিজ্ঞতা ও কর্মপদ্ধতি দেখছেন?',
          questions: [
            'এস.এম. তোহার ৪-ধাপের সফটওয়্যার ডেলিভারি ওয়ার্কফ্লো কীভাবে কাজ করে?',
            '২০২২ থেকে তাঁর ফ্রিল্যান্স প্রজেক্টগুলোর অভিজ্ঞতা কেমন?',
          ],
        }
      : {
          headline: 'Checking Experience & Workflow?',
          questions: [
            'How does S.M. Toha’s 4-step engineering workflow operate?',
            'Tell me about his freelance software delivery since 2022',
          ],
        };
  }

  if (
    q.includes('contact') ||
    q.includes('যোগাযোগ') ||
    q.includes('email') ||
    q.includes('ইমেইল') ||
    q.includes('cv') ||
    q.includes('resume') ||
    q.includes('available for opportunities')
  ) {
    return language === 'bn'
      ? {
          headline: 'যোগাযোগ বা প্রজেক্ট শুরু করতে চান?',
          questions: [
            'এস.এম. তোহাকে হায়ার করার বা মেসেজ পাঠানোর দ্রুততম উপায় কী?',
            'কোম্পানি প্রজেক্টের জন্য GiKPiK.tech-এ কীভাবে যোগাযোগ করব?',
          ],
        }
      : {
          headline: 'Ready to Connect or Hire?',
          questions: [
            'Is S.M. Toha available for software engineering roles or freelance builds?',
            'Should I contact S.M. Toha directly or through GiKPiK.tech?',
          ],
        };
  }

  // 5. Technology Tags / Filter Buttons / Cards (React, Next.js, Python, FastAPI, AI, Web, Systems, View My Work, etc.)
  if (cleanLabel.length > 0 && cleanLabel.length <= 34) {
    return language === 'bn'
      ? {
          headline: `"${cleanLabel}" নিয়ে প্রশ্ন আছে?`,
          questions: [
            `"${cleanLabel}" ব্যবহার করে এস.এম. তোহা কোন কোন প্রজেক্ট তৈরি করেছেন?`,
            `"${cleanLabel}" সম্পর্কিত বিস্তারিত তথ্য দাও`,
          ],
        }
      : {
          headline: `Pointing at "${cleanLabel}" — Ask me!`,
          questions: [
            `Which of S.M. Toha's projects involve ${cleanLabel}?`,
            `Tell me more about ${cleanLabel} in S.M. Toha's portfolio`,
          ],
        };
  }

  // 6. General fallback based on activePage
  return language === 'bn'
    ? {
        headline: 'এই অংশটি নিয়ে কোনো প্রশ্ন আছে?',
        questions: [
          'এই পেজের মূল বিষয়গুলো সংক্ষেপে বুঝিয়ে বলো',
          'আমাকে ৩০ সেকেন্ডের ইন্টারেক্টিভ ট্যুর দাও',
        ],
      }
    : {
        headline: `Exploring ${activePage}? Ask me anything!`,
        questions: [
          `Summarize the highlights on this ${activePage} section`,
          'Give me a 30-second interactive tour of the portfolio',
        ],
      };
}

export function useBotAnimation({
  animationSpeed = 1,
  greetingDurationMs = 6500,
  language = 'en',
  activePage = 'home',
  isOpen = false,
  isTourActive = false,
}: BotAnimationOptions = {}) {
  const prefersReducedMotion = useReducedMotion();
  const botRef = useRef<HTMLButtonElement | null>(null);

  const [pointer, setPointer] = useState<BotPointerState>({
    eyeX: 0,
    eyeY: 0,
    leanX: 0,
    leanY: 0,
    tiltDeg: 0,
    isPointerActive: false,
  });

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return window.sessionStorage.getItem('tohabot-dismissed') === 'true';
      } catch {
        return false;
      }
    }
    return false;
  });
  const [showGreeting, setShowGreeting] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return window.sessionStorage.getItem('tohabot-dismissed') !== 'true';
      } catch {
        return true;
      }
    }
    return true;
  });
  const [contextualPrompt, setContextualPrompt] = useState<string | null>(null);
  const [isPointingLeft, setIsPointingLeft] = useState(false);
  const [isPointingRight, setIsPointingRight] = useState(false);

  // State for dynamically traveling to whichever option the user points their mouse at!
  const [clickedOption, setClickedOption] = useState<HoveredOptionContext | null>(null);

  // Track home dock coordinates in bottom-right so transitions between dock and hovered options are 100% smooth
  const [dockPos, setDockPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth - 94 : 1200,
    y: typeof window !== 'undefined' ? window.innerHeight - 94 : 760,
  }));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateDock = () => {
      setDockPos({
        x: window.innerWidth - 94,
        y: window.innerHeight - 94,
      });
    };
    updateDock();
    window.addEventListener('resize', updateDock, { passive: true });
    return () => window.removeEventListener('resize', updateDock);
  }, []);

  const clickLockRef = useRef(false);
  const lastHoveredElRef = useRef<HTMLElement | null>(null);
  const hoverIntentTimerRef = useRef<number | null>(null);

  const dockToCorner = useCallback(() => {
    if (hoverIntentTimerRef.current) {
      window.clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    lastHoveredElRef.current = null;
    setClickedOption(null);
    setIsPointingLeft(false);
    setIsPointingRight(false);
  }, []);

  // Dismiss / Cross out the bot: stops all automatic popups, greetings, and hover-flying until the user clicks the bot itself
  const dismissBot = useCallback(() => {
    setIsDismissed(true);
    setShowGreeting(false);
    setContextualPrompt(null);
    dockToCorner();
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem('tohabot-dismissed', 'true');
      } catch {
        // ignore storage errors
      }
    }
  }, [dockToCorner]);

  // Turn the bot back on when the user explicitly clicks the bot character itself
  const wakeUpBot = useCallback(() => {
    setIsDismissed(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem('tohabot-dismissed');
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  // 1. Initial Greeting Auto-Dismiss
  useEffect(() => {
    if (isOpen || clickedOption || isDismissed) {
      setShowGreeting(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowGreeting(false);
    }, greetingDurationMs);

    return () => window.clearTimeout(timer);
  }, [greetingDurationMs, isOpen, clickedOption, isDismissed]);

  // 2. Natural Random-Interval Blinking
  useEffect(() => {
    if (prefersReducedMotion) return;

    let blinkTimeout: number;
    let openTimeout: number;
    let cancelled = false;

    const scheduleNextBlink = () => {
      const baseDelay = (2600 + Math.random() * 2800) / Math.max(0.4, animationSpeed);
      blinkTimeout = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        openTimeout = window.setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);
          scheduleNextBlink();
        }, 145);
      }, baseDelay);
    };

    scheduleNextBlink();

    return () => {
      cancelled = true;
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(openTimeout);
    };
  }, [prefersReducedMotion, animationSpeed]);

  // 3. Lightweight Pointer Tracking with requestAnimationFrame
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    let rafId: number | null = null;
    let latestClientX = window.innerWidth - 80;
    let latestClientY = window.innerHeight - 80;

    const updateFromPointer = () => {
      rafId = null;
      const el = botRef.current;
      const rect = el?.getBoundingClientRect();
      const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth - 64;
      const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight - 64;

      const dx = latestClientX - centerX;
      const dy = latestClientY - centerY;
      const distance = Math.hypot(dx, dy);
      const maxRadius = Math.max(window.innerWidth, window.innerHeight) * 0.65;
      const factor = Math.min(1, distance / Math.max(180, maxRadius));

      const angle = Math.atan2(dy, dx);
      const eyeX = Number((Math.cos(angle) * factor * 4.2).toFixed(2));
      const eyeY = Number((Math.sin(angle) * factor * 3.4).toFixed(2));
      const leanX = Number((Math.cos(angle) * factor * 4.5).toFixed(2));
      const leanY = Number((Math.sin(angle) * factor * 3.5).toFixed(2));
      const tiltDeg = Number(((dx / Math.max(300, window.innerWidth)) * 8).toFixed(2));

      setPointer({
        eyeX,
        eyeY,
        leanX,
        leanY,
        tiltDeg,
        isPointerActive: true,
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      latestClientX = e.clientX;
      latestClientY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFromPointer);
      }
    };

    const handlePointerLeave = () => {
      setPointer({
        eyeX: 0,
        eyeY: 0,
        leanX: 0,
        leanY: 0,
        tiltDeg: 0,
        isPointerActive: false,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [prefersReducedMotion]);

  // 4. Contextual Input Awareness (disabled once user crosses/dismisses the bot)
  useEffect(() => {
    if (isDismissed) {
      setIsPointingLeft(false);
      setContextualPrompt(null);
      return;
    }

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tagName = target.tagName.toLowerCase();
      if (tagName !== 'input' && tagName !== 'textarea') return;
      if (target.id === 'ai-bot-chat-input') return;

      const inputType = (target as HTMLInputElement).type || '';
      const idOrPlaceholder = `${target.id} ${(target as HTMLInputElement).placeholder || ''}`.toLowerCase();

      setIsPointingLeft(true);
      if (inputType === 'email' || idOrPlaceholder.includes('email') || idOrPlaceholder.includes('ইমেইল')) {
        setContextualPrompt(
          language === 'bn' ? 'আপনার ইমেইল লিখুন...' : 'Just type your email...'
        );
      } else if (idOrPlaceholder.includes('search') || idOrPlaceholder.includes('খুঁজুন')) {
        setContextualPrompt(
          language === 'bn' ? 'প্রজেক্ট বা ট্যাগ খুঁজুন...' : 'Just type to filter...'
        );
      } else {
        setContextualPrompt(
          language === 'bn' ? 'এখানে আপনার তথ্য লিখুন...' : 'Just type your message...'
        );
      }
    };

    const handleFocusOut = () => {
      setIsPointingLeft(false);
      setContextualPrompt(null);
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, [language, isDismissed]);

  // 4b. Dynamic Page-Change Awareness (when awake and not in tour/chat)
  useEffect(() => {
    if (isDismissed || isOpen || isTourActive) return;
    dockToCorner();

    const pageNotices: Record<string, { en: string; bn: string }> = {
      home: {
        en: 'Hi! Hover any card or click me for a tour & GiKPiK quote!',
        bn: 'হ্যালো! যেকোনো কার্ডে মাউস নিন অথবা ট্যুর ও কোটেশনের জন্য ক্লিক করুন!',
      },
      about: {
        en: 'Exploring 18 Skills & DIU CSE — ask me anything!',
        bn: '১৮টি প্রযুক্তি ও সিএসই প্রোফাইল দেখছেন — যেকোনো প্রশ্ন করুন!',
      },
      projects: {
        en: 'Browsing Projects — ask me to filter or open any Case Study!',
        bn: 'প্রজেক্ট দেখছেন — যেকোনো প্রজেক্ট ফিল্টার বা কেস স্টাডি খুলতে বলুন!',
      },
      experience: {
        en: 'Viewing 4-Step Delivery Workflow — ask how we ship in 2–5 weeks!',
        bn: '৪-ধাপের ডেলিভারি ওয়ার্কফ্লো দেখছেন — বিস্তারিত জানতে ক্লিক করুন!',
      },
      research: {
        en: 'Inside R&D Lab — ask about NILM or Smart Agriculture IoT!',
        bn: 'গবেষণা ল্যাবে আছেন — NILM বা স্মার্ট কৃষি IoT নিয়ে প্রশ্ন করুন!',
      },
      contact: {
        en: 'Ready to build? Click a GiKPiK or BuildIoT BD quote pill!',
        bn: 'প্রজেক্ট শুরু করতে প্রস্তুত? GiKPiK বা BuildIoT কোটেশন নিন!',
      },
    };

    const msg = pageNotices[activePage]?.[language] || pageNotices.home[language];
    setContextualPrompt(msg);
    const timer = window.setTimeout(() => {
      setContextualPrompt((prev) => (prev === msg ? null : prev));
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [activePage, language, isDismissed, isOpen, isTourActive, dockToCorner]);

  // 4c. Dynamic Hover-Intent Option Inspection (flies to cards/sections when awake, disabled if crossed/dismissed)
  useEffect(() => {
    if (isDismissed || isOpen || isTourActive || typeof window === 'undefined') {
      if (hoverIntentTimerRef.current) {
        window.clearTimeout(hoverIntentTimerRef.current);
        hoverIntentTimerRef.current = null;
      }
      return;
    }

    const IGNORED_WORDS = new Set([
      'close',
      'dismiss',
      'dock',
      'prev',
      'next',
      'tour',
      'voice',
      'auto',
      'paused',
      'send',
      'skip',
      'copy',
      'reset',
    ]);

    const extractTopicFromElement = (el: HTMLElement): { label: string; anchorEl: HTMLElement } | null => {
      if (
        el.closest('[data-ai-bot-root="true"]') ||
        el.closest('header') ||
        el.closest('footer') ||
        el.closest('#conversion-studio') ||
        document.querySelector('[role="dialog"]')
      ) {
        return null;
      }

      const cardOrControl = el.closest(
        '[data-bot-topic], .paper-card, [role="dialog"]'
      ) as HTMLElement | null;

      if (cardOrControl && cardOrControl.getAttribute('role') === 'dialog') {
        return null;
      }

      if (cardOrControl) {
        const explicitTopic = cardOrControl.getAttribute('data-bot-topic');
        if (explicitTopic && explicitTopic.trim().length >= 3) {
          return { label: explicitTopic.trim(), anchorEl: cardOrControl };
        }

        const heading = cardOrControl.querySelector('h2, h3, h4') as HTMLElement | null;
        const headingText = heading?.textContent?.replace(/\s+/g, ' ').trim() || '';
        if (headingText.length >= 3 && headingText.length <= 52) {
          return { label: headingText, anchorEl: cardOrControl };
        }
      }

      const btn = el.closest('button, a[href]') as HTMLElement | null;
      if (btn) {
        const text = (btn.getAttribute('data-bot-topic') || btn.textContent || '')
          .replace(/\s+/g, ' ')
          .trim();
        if (
          text.length >= 4 &&
          text.length <= 36 &&
          !IGNORED_WORDS.has(text.toLowerCase())
        ) {
          return { label: text, anchorEl: btn };
        }
      }

      return null;
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (window.innerWidth < 768) return; // Keep mobile viewport clean from hover flying
      if (document.querySelector('[role="dialog"]')) {
        setClickedOption(null);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const extracted = extractTopicFromElement(target);
      if (!extracted) return;

      if (lastHoveredElRef.current === extracted.anchorEl) return;

      if (hoverIntentTimerRef.current) {
        window.clearTimeout(hoverIntentTimerRef.current);
      }

      hoverIntentTimerRef.current = window.setTimeout(() => {
        if (document.querySelector('[role="dialog"]')) return;
        const rect = extracted.anchorEl.getBoundingClientRect();
        if (rect.width < 24 || rect.height < 20) return;
        if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return;

        lastHoveredElRef.current = extracted.anchorEl;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const botSize = 72;

        let botX = rect.right + 14;
        let pointDirection: 'left' | 'right' = 'left';

        if (botX + botSize + 20 > vw) {
          if (rect.left - botSize - 14 >= 16) {
            botX = rect.left - botSize - 14;
            pointDirection = 'right';
          } else {
            botX = vw - botSize - 24;
            pointDirection = 'left';
          }
        }

        let botY = rect.top + Math.min(rect.height / 2, 130) - botSize / 2;
        botY = Math.max(250, Math.min(vh - botSize - 24, botY));
        botX = Math.max(16, Math.min(vw - botSize - 16, botX));

        const bubbleAlign: 'left' | 'right' = botX > vw * 0.46 ? 'right' : 'left';
        const { headline, questions } = buildContextualQuestionsForOption(
          extracted.label,
          activePage,
          language
        );

        setShowGreeting(false);
        setIsPointingLeft(pointDirection === 'left');
        setIsPointingRight(pointDirection === 'right');
        setClickedOption({
          optionLabel: extracted.label,
          headline,
          questions,
          botX: Math.round(botX),
          botY: Math.round(botY),
          pointDirection,
          bubbleAlign,
          timestamp: Date.now(),
        });
      }, 420);
    };

    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      if (hoverIntentTimerRef.current) {
        window.clearTimeout(hoverIntentTimerRef.current);
        hoverIntentTimerRef.current = null;
      }
    };
  }, [isDismissed, isOpen, isTourActive, activePage, language]);

  // 5. Update contextual questions language if user toggles EN/BN while in a tour stop
  useEffect(() => {
    setClickedOption((prev) => {
      if (!prev) return null;
      const { headline, questions } = buildContextualQuestionsForOption(
        prev.optionLabel,
        activePage,
        language
      );
      return {
        ...prev,
        headline,
        questions,
      };
    });
  }, [language, activePage]);

  // Automatically dock back to bottom-right if the user manually scrolls far away (unless in Guided Tour)
  useEffect(() => {
    if (!clickedOption || isTourActive || typeof window === 'undefined') return;
    const startScrollY = window.scrollY;

    const handleScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) > 260) {
        lastHoveredElRef.current = null;
        setClickedOption(null);
        setIsPointingLeft(false);
        setIsPointingRight(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [clickedOption, isTourActive]);

  // Fly TohaBot physically to a Guided Tour waypoint selector on the current page
  const flyToTourWaypoint = useCallback(
    (selector: string | undefined, headline: string, questions: string[]) => {
      if (typeof window === 'undefined' || !selector) return;

      window.setTimeout(() => {
        const el = document.querySelector(selector) as HTMLElement | null;
        if (!el) return;

        el.scrollIntoView({ behavior: 'smooth', block: 'center' });

        window.setTimeout(() => {
          const rect = el.getBoundingClientRect();
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const botSize = 72;

          let botX = rect.right + 16;
          let pointDirection: 'left' | 'right' = 'left';

          if (botX + botSize + 20 > vw) {
            if (rect.left - botSize - 16 >= 16) {
              botX = rect.left - botSize - 16;
              pointDirection = 'right';
            } else {
              botX = vw - botSize - 24;
              pointDirection = 'left';
            }
          }

          let botY = rect.top + Math.min(rect.height / 2, 160) - botSize / 2;
          botY = Math.max(270, Math.min(vh - botSize - 24, botY));
          botX = Math.max(16, Math.min(vw - botSize - 16, botX));

          const bubbleAlign: 'left' | 'right' = botX > vw * 0.46 ? 'right' : 'left';

          setShowGreeting(false);
          setIsPointingLeft(pointDirection === 'left');
          setIsPointingRight(pointDirection === 'right');
          setClickedOption({
            optionLabel: headline,
            headline,
            questions,
            botX: Math.round(botX),
            botY: Math.round(botY),
            pointDirection,
            bubbleAlign,
            timestamp: Date.now(),
          });
        }, 320);
      }, 120);
    },
    []
  );

  // 6. Click Bounce Handler with Anti-Conflict Lock
  const triggerClickReaction = useCallback((onComplete?: () => void) => {
    if (clickLockRef.current) return;
    clickLockRef.current = true;
    setIsClicking(true);
    setShowGreeting(false);

    window.setTimeout(() => {
      setIsClicking(false);
      clickLockRef.current = false;
    }, 320);

    if (onComplete) {
      onComplete();
    }
  }, []);

  return {
    botRef,
    pointer,
    isBlinking,
    isHovered,
    setIsHovered,
    isClicking,
    isDismissed,
    dismissBot,
    wakeUpBot,
    showGreeting,
    setShowGreeting,
    contextualPrompt,
    isPointingLeft,
    isPointingRight,
    clickedOption,
    dockPos,
    dockToCorner,
    flyToTourWaypoint,
    prefersReducedMotion: Boolean(prefersReducedMotion),
    triggerClickReaction,
  };
}
