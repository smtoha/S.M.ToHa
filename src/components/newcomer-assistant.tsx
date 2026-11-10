import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  ArrowUpRight,
  Zap,
  Brain,
  User,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Languages,
  SlidersHorizontal,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../context/language-context';
import {
  AssistantModelMode,
  SuggestedPageId,
  AgentAction,
  INTERACTIVE_TOUR_STEPS,
  detectDeterministicAgentActions,
} from '../lib/assistant-guide';
import { AgentProjectFilterCommand } from '../pages/projects-page';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  executedActions?: AgentAction[];
  suggestedPages?: SuggestedPageId[];
  timestamp: string;
}

interface NewcomerAssistantProps {
  activePage: SuggestedPageId;
  theme: 'light' | 'dark';
  onNavigate: (pageId: string) => void;
  onOpenContact: () => void;
  onSetTheme: (theme: 'light' | 'dark' | 'toggle') => void;
  onProjectFilter: (cmd: AgentProjectFilterCommand) => void;
}

const PAGE_LABELS: Record<SuggestedPageId, { en: string; bn: string }> = {
  home: { en: 'Home Overview', bn: 'হোম পেজ' },
  about: { en: 'About & 18 Skills', bn: 'পরিচিতি ও দক্ষতা' },
  projects: { en: 'Projects Archive', bn: 'প্রজেক্টসমূহ' },
  experience: { en: 'Experience & Workflow', bn: 'অভিজ্ঞতা ও কর্মপদ্ধতি' },
  research: { en: 'Research & GitHub', bn: 'গবেষণা ও গিটহাব' },
  contact: { en: 'Contact & Inquiry', bn: 'যোগাযোগ করুন' },
};

const PAGE_BOT_REACTIONS: Record<
  SuggestedPageId,
  {
    en: { status: string; tip: string; ctaLabel: string; action: AgentAction };
    bn: { status: string; tip: string; ctaLabel: string; action: AgentAction };
  }
> = {
  home: {
    en: {
      status: 'Exploring Home Overview',
      tip: 'Hi! I’m TohaBot. Want me to walk you through all 6 sections automatically?',
      ctaLabel: 'Start Interactive Tour',
      action: { type: 'start_tour', label: 'Started 6-Step Interactive Tour' },
    },
    bn: {
      status: 'হোম ওভারভিউ দেখছেন',
      tip: 'হ্যালো! আমি TohaBot। আমি কি আপনাকে পুরো পোর্টফোলিওটি ঘুরিয়ে দেখাব?',
      ctaLabel: 'ইন্টারেক্টিভ ট্যুর শুরু করুন',
      action: { type: 'start_tour', label: 'ইন্টারেক্টিভ ট্যুর শুরু হয়েছে' },
    },
  },
  about: {
    en: {
      status: 'Reading About & 18 Skills',
      tip: 'Viewing S.M. Toha’s CSE background & 18 skills. Want to see these skills in real projects?',
      ctaLabel: 'Filter ESP32 & AI Projects',
      action: {
        type: 'filter_projects',
        category: 'All',
        tag: 'ESP32',
        searchQuery: '',
        label: 'Filtered Projects by ESP32',
      },
    },
    bn: {
      status: 'পরিচিতি ও দক্ষতা পেজ',
      tip: '১৮টি প্রযুক্তি দেখছেন! এগুলোর বাস্তব প্রয়োগ প্রজেক্ট পেজে দেখতে চান?',
      ctaLabel: 'ESP32 প্রজেক্ট দেখুন',
      action: {
        type: 'filter_projects',
        category: 'All',
        tag: 'ESP32',
        searchQuery: '',
        label: 'ESP32 প্রজেক্ট ফিল্টার করা হয়েছে',
      },
    },
  },
  projects: {
    en: {
      status: 'Browsing Projects Archive',
      tip: 'I can filter tags or highlight any project for you! Try highlighting TradingSpark:',
      ctaLabel: 'Highlight TradingSpark',
      action: {
        type: 'filter_projects',
        category: 'All',
        tag: null,
        searchQuery: 'TradingSpark',
        label: 'Highlighted "TradingSpark"',
      },
    },
    bn: {
      status: 'প্রজেক্ট আর্কাইভ দেখছেন',
      tip: 'আমি আপনার জন্য যেকোনো প্রজেক্ট বা ট্যাগ ফিল্টার করতে পারি! TradingSpark দেখুন:',
      ctaLabel: 'TradingSpark হাইলাইট করুন',
      action: {
        type: 'filter_projects',
        category: 'All',
        tag: null,
        searchQuery: 'TradingSpark',
        label: 'TradingSpark হাইলাইট করা হয়েছে',
      },
    },
  },
  experience: {
    en: {
      status: 'Viewing Experience & Workflow',
      tip: 'Reviewing his 4-step delivery workflow. Want to inspect his applied research next?',
      ctaLabel: 'Jump to Research Lab',
      action: { type: 'navigate', page: 'research', label: 'Navigated to Research Lab' },
    },
    bn: {
      status: 'অভিজ্ঞতা ও কর্মপদ্ধতি পেজ',
      tip: 'তাঁর ৪-ধাপের ইঞ্জিনিয়ারিং ওয়ার্কফ্লো দেখছেন। এরপর গবেষণা পেজ দেখতে চান?',
      ctaLabel: 'গবেষণা পেজে যান',
      action: { type: 'navigate', page: 'research', label: 'গবেষণা পেজে যাওয়া হয়েছে' },
    },
  },
  research: {
    en: {
      status: 'Inside Research & GitHub Lab',
      tip: 'Exploring NILM & Smart Agriculture IoT. Ready to collaborate or discuss a project?',
      ctaLabel: 'Open Contact Modal',
      action: { type: 'open_contact', label: 'Opened Direct Contact Modal' },
    },
    bn: {
      status: 'গবেষণা ও গিটহাব ল্যাব',
      tip: 'NILM ও স্মার্ট কৃষি গবেষণা দেখছেন। কোনো প্রজেক্ট বা গবেষণায় একসাথে কাজ করতে চান?',
      ctaLabel: 'কন্টাক্ট মডাল খুলুন',
      action: { type: 'open_contact', label: 'কন্টাক্ট মডাল খোলা হয়েছে' },
    },
  },
  contact: {
    en: {
      status: 'On Direct Contact Page',
      tip: 'You can send an inquiry right here or open the quick modal dialog.',
      ctaLabel: 'Open Quick Modal',
      action: { type: 'open_contact', label: 'Opened Direct Contact Modal' },
    },
    bn: {
      status: 'যোগাযোগ পেজে আছেন',
      tip: 'এখান থেকে সরাসরি মেসেজ পাঠাতে পারেন অথবা কুইক মডাল খুলতে পারেন।',
      ctaLabel: 'কুইক মডাল খুলুন',
      action: { type: 'open_contact', label: 'কন্টাক্ট মডাল খোলা হয়েছে' },
    },
  },
};

const QUICK_PROMPTS: Record<'en' | 'bn', Array<{ label: string; prompt: string }>> = {
  en: [
    {
      label: 'Start interactive tour',
      prompt: 'Start an interactive tour and guide me through everything.',
    },
    {
      label: 'Filter ESP32 IoT projects',
      prompt: 'Show me S.M. Toha’s ESP32 IoT projects and filter them on the page.',
    },
    {
      label: 'Highlight TradingSpark',
      prompt: 'Search and highlight TradingSpark on the projects page and explain how it works.',
    },
    {
      label: "I'm hiring a developer",
      prompt: 'I am looking to hire S.M. Toha. What are his core skills and how can we work together?',
    },
  ],
  bn: [
    {
      label: 'ইন্টারেক্টিভ ট্যুর শুরু করুন',
      prompt: 'আমাকে পুরো পোর্টফোলিওর ইন্টারেক্টিভ ট্যুর শুরু করে দেখান।',
    },
    {
      label: 'ESP32 প্রজেক্ট ফিল্টার করুন',
      prompt: 'আমাকে ESP32 IoT প্রজেক্টগুলো পেজে ফিল্টার করে দেখান।',
    },
    {
      label: 'TradingSpark হাইলাইট করুন',
      prompt: 'TradingSpark প্রজেক্টটি খুঁজে হাইলাইট করুন এবং বিস্তারিত বলুন।',
    },
    {
      label: 'ডেভেলপার নিয়োগ / কাজ',
      prompt: 'আমি একটি প্রজেক্ট বা চাকরির জন্য এস.এম. তোহাকে নিয়োগ দিতে চাই। তাঁর মূল দক্ষতা কী?',
    },
  ],
};

type BotMood = 'idle' | 'thinking' | 'acting' | 'touring';

const InteractiveBotAvatar: React.FC<{ mood: BotMood; size?: 'sm' | 'md' | 'lg' }> = ({
  mood,
  size = 'md',
}) => {
  const dimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  return (
    <div
      className={`relative ${dimensions} rounded-xl bg-gradient-to-br from-[#2B241E] to-[#171412] dark:from-[#332A22] dark:to-[#191512] border border-[#BD875D]/60 flex items-center justify-center shadow-inner shrink-0 overflow-hidden`}
    >
      {/* Subtle animated glow ring when acting or touring */}
      {(mood === 'acting' || mood === 'touring' || mood === 'thinking') && (
        <span className="absolute inset-0 rounded-xl border border-[#D89D70] animate-ping opacity-30 pointer-events-none" />
      )}

      <svg
        viewBox="0 0 36 36"
        className="w-4/5 h-4/5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Antenna */}
        <line
          x1="18"
          y1="3"
          x2="18"
          y2="8"
          stroke="#D89D70"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="18"
          cy="3"
          r="2"
          fill={mood === 'thinking' ? '#F59E0B' : mood === 'touring' ? '#2E9B68' : '#D89D70'}
        />

        {/* Bot Head Chassis */}
        <rect
          x="6"
          y="8"
          width="24"
          height="20"
          rx="6"
          fill="#1F1B18"
          stroke="#BD875D"
          strokeWidth="1.6"
        />

        {/* Side Ear Nodes */}
        <rect x="3.5" y="14" width="2.5" height="8" rx="1.2" fill="#BD875D" />
        <rect x="30" y="14" width="2.5" height="8" rx="1.2" fill="#BD875D" />

        {/* Visor Screen */}
        <rect
          x="9"
          y="12"
          width="18"
          height="9"
          rx="3.5"
          fill="#120F0D"
          stroke="#D89D70"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        />

        {/* Animated Eyes inside Visor */}
        {mood === 'thinking' ? (
          <>
            <circle cx="13.5" cy="16.5" r="1.6" fill="#F59E0B" />
            <circle cx="18" cy="16.5" r="1.6" fill="#F59E0B" opacity="0.6" />
            <circle cx="22.5" cy="16.5" r="1.6" fill="#F59E0B" opacity="0.3" />
          </>
        ) : (
          <>
            <rect
              x="12"
              y="14.5"
              width="3.2"
              height="4"
              rx="1.5"
              fill={mood === 'touring' ? '#34D399' : '#E5B087'}
            />
            <rect
              x="20.8"
              y="14.5"
              width="3.2"
              height="4"
              rx="1.5"
              fill={mood === 'touring' ? '#34D399' : '#E5B087'}
            />
          </>
        )}

        {/* Friendly Smile / Audio Wave Bar */}
        <path
          d={
            mood === 'acting' || mood === 'touring'
              ? 'M13.5 24C15 25.6 21 25.6 22.5 24'
              : 'M14.5 24.2H21.5'
          }
          stroke="#D89D70"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-2" />;
    }

    const isBullet = /^([•\-*])\s+/.test(trimmed);
    const cleanLine = isBullet ? trimmed.replace(/^([•\-*])\s+/, '') : line;

    const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
    const renderedParts = parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={partIdx} className="font-bold text-[#171512] dark:text-[#F5EFE6]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={partIdx}>{part}</React.Fragment>;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-1 my-1">
          <span className="text-[#BD875D] dark:text-[#D89D70] font-bold mt-0.5 shrink-0">•</span>
          <span>{renderedParts}</span>
        </div>
      );
    }

    return (
      <p key={lineIdx} className="my-1 leading-relaxed">
        {renderedParts}
      </p>
    );
  });
}

export const NewcomerAssistant: React.FC<NewcomerAssistantProps> = ({
  activePage,
  theme,
  onNavigate,
  onOpenContact,
  onSetTheme,
  onProjectFilter,
}) => {
  const { language, setLanguage } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [showCompanionBubble, setShowCompanionBubble] = useState(true);
  const [mode, setMode] = useState<AssistantModelMode>('general');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [botMood, setBotMood] = useState<BotMood>('idle');

  // Interactive 6-step Auto-Pilot Tour state
  const [tourActive, setTourActive] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const [tourAutoPlay, setTourAutoPlay] = useState(false);

  const getInitialMessage = useCallback(
    (lang: 'en' | 'bn'): AssistantMessage => ({
      id: 'welcome-msg',
      role: 'model',
      text:
        lang === 'bn'
          ? 'স্বাগতম! আমি **TohaBot**—এস.এম. তোহার ইন্টারেক্টিভ এআই এজেন্ট। আমি শুধু প্রশ্নের উত্তরই দিই না, বরং আপনার নির্দেশে **পেজ পরিবর্তন**, **প্রজেক্ট ট্যাগ ফিল্টার**, **ডার্ক/লাইট মোড**, **ভাষা পরিবর্তন** এবং **অটো-পাইলট ট্যুর** পরিচালনা করতে পারি!'
          : "Hi! I'm **TohaBot**, S.M. Toha's interactive AI Agent. I can actively control this portfolio for you—**navigate pages**, **filter & highlight projects**, **switch Light/Dark theme**, **toggle English/Bangla**, or take you on a **6-Step Interactive Tour**!",
      modelUsed: 'gemini-3.8-flash',
      suggestedPages: ['projects', 'about', 'research', 'contact'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }),
    []
  );

  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    getInitialMessage(language),
  ]);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Sync welcome message language if user hasn't chatted yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [getInitialMessage(language)];
      }
      return prev;
    });
  }, [language, getInitialMessage]);

  // Execute a single AgentAction on the live portfolio
  const executeAgentAction = useCallback(
    (action: AgentAction) => {
      setBotMood('acting');
      setTimeout(() => {
        setBotMood((prev) => (prev === 'acting' ? 'idle' : prev));
      }, 1400);

      if (action.type === 'navigate') {
        onNavigate(action.page);
      } else if (action.type === 'filter_projects') {
        onNavigate('projects');
        onProjectFilter({
          category: action.category ?? 'All',
          tag: action.tag !== undefined ? action.tag : null,
          searchQuery: action.searchQuery ?? '',
          timestamp: Date.now(),
        });
      } else if (action.type === 'set_theme') {
        onSetTheme(action.theme);
      } else if (action.type === 'set_language') {
        if (action.language === 'toggle') {
          setLanguage(language === 'en' ? 'bn' : 'en');
        } else {
          setLanguage(action.language);
        }
      } else if (action.type === 'open_contact') {
        onOpenContact();
      } else if (action.type === 'start_tour') {
        setTourActive(true);
        setTourStepIndex(0);
        setTourAutoPlay(true);
        setBotMood('touring');
        onNavigate(INTERACTIVE_TOUR_STEPS[0].page);
      }
    },
    [language, onNavigate, onOpenContact, onProjectFilter, onSetTheme, setLanguage]
  );

  // Auto-play timer for Interactive Tour
  useEffect(() => {
    if (!tourActive || !tourAutoPlay) return;
    const timer = setInterval(() => {
      setTourStepIndex((prev) => {
        const next = prev + 1;
        if (next >= INTERACTIVE_TOUR_STEPS.length) {
          setTourAutoPlay(false);
          return prev;
        }
        onNavigate(INTERACTIVE_TOUR_STEPS[next].page);
        return next;
      });
    }, 5200);
    return () => clearInterval(timer);
  }, [tourActive, tourAutoPlay, onNavigate]);

  useEffect(() => {
    if (isOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen, messages.length, isLoading]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleReset = () => {
    setMessages([getInitialMessage(language)]);
    setInputValue('');
  };

  const handleTourStep = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(INTERACTIVE_TOUR_STEPS.length - 1, nextIndex));
    setTourStepIndex(clamped);
    onNavigate(INTERACTIVE_TOUR_STEPS[clamped].page);
  };

  const handleStopTour = () => {
    setTourActive(false);
    setTourAutoPlay(false);
    setBotMood('idle');
  };

  const sendMessage = async (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || isLoading) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyForApi = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const immediateActions = detectDeterministicAgentActions(trimmed);
    for (const act of immediateActions) {
      executeAgentAction(act);
    }

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);
    setBotMood('thinking');

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode,
          language,
          currentPage: activePage,
          currentTheme: theme,
          history: historyForApi,
        }),
      });

      const data = await response.json();
      const serverActions: AgentAction[] = Array.isArray(data?.actions) ? data.actions : [];
      const immediateTypes = new Set(immediateActions.map((a) => a.type));

      for (const act of serverActions) {
        if (!immediateTypes.has(act.type)) {
          executeAgentAction(act);
        }
      }

      const finalActions = serverActions.length > 0 ? serverActions : immediateActions;

      const replyMsg: AssistantMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text:
          data?.reply ||
          (language === 'bn'
            ? 'দুঃখিত, এই মুহূর্তে উত্তর দেওয়া সম্ভব হচ্ছে না।'
            : 'Sorry, I could not generate a response right now.'),
        modelUsed: data?.model || 'gemini-3.8-flash',
        executedActions: finalActions,
        suggestedPages: Array.isArray(data?.suggestedPages)
          ? data.suggestedPages
          : ['projects', 'contact'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, replyMsg]);
      if (finalActions.length === 0) {
        setBotMood('idle');
      }
    } catch {
      setBotMood('idle');
      const errorMsg: AssistantMessage = {
        id: `model-err-${Date.now()}`,
        role: 'model',
        text:
          language === 'bn'
            ? 'সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে নিচের কমান্ড বাটনগুলো ব্যবহার করুন।'
            : 'Unable to reach the agent server right now. You can still use the instant bot controls below!',
        suggestedPages: ['projects', 'about', 'contact'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const pageReaction = PAGE_BOT_REACTIONS[activePage]?.[language] || PAGE_BOT_REACTIONS.home[language];
  const currentTourStep = INTERACTIVE_TOUR_STEPS[tourStepIndex] || INTERACTIVE_TOUR_STEPS[0];

  return (
    <>
      {/* 6-Step Interactive Auto-Pilot Tour Controller Bar */}
      <AnimatePresence>
        {tourActive && (
          <motion.div
            role="region"
            aria-label="Interactive Portfolio Tour Controller"
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-[580px] rounded-2xl bg-[#191614] text-[#FBF7F0] border border-[#BD875D]/60 shadow-2xl p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <InteractiveBotAvatar mood="touring" size="lg" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#2E9B68]/25 text-[#6EE7B7] border border-[#2E9B68]/50">
                      {language === 'bn' ? 'লাইভ এআই ট্যুর' : 'TohaBot Interactive Tour'}
                    </span>
                    <span className="text-xs font-extrabold text-[#E5B087]">
                      {currentTourStep.title[language]}
                    </span>
                  </div>
                  <p className="text-xs text-[#E5DEC9] mt-1 leading-relaxed">
                    {currentTourStep.narration[language]}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleStopTour}
                aria-label="Exit interactive tour"
                className="p-1.5 rounded-lg text-[#B8AEA2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tour Progress Bar & Controls */}
            <div className="mt-3 pt-2.5 border-t border-[#2E2823] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {INTERACTIVE_TOUR_STEPS.map((step, idx) => (
                  <button
                    key={step.page}
                    type="button"
                    onClick={() => {
                      setTourAutoPlay(false);
                      handleTourStep(idx);
                    }}
                    aria-label={`Tour step ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === tourStepIndex
                        ? 'w-6 bg-[#D89D70]'
                        : idx < tourStepIndex
                          ? 'w-2 bg-[#BD875D]/60'
                          : 'w-2 bg-[#3A322C]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {currentTourStep.highlightAction && (
                  <button
                    type="button"
                    onClick={() => executeAgentAction(currentTourStep.highlightAction!.action)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#BD875D]/25 text-[#E5B087] border border-[#BD875D]/50 hover:bg-[#BD875D] hover:text-white transition-colors cursor-pointer"
                  >
                    <Zap className="w-3 h-3" />
                    <span>{currentTourStep.highlightAction.label[language]}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setTourAutoPlay((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#2A241F] text-[#E5DEC9] border border-[#3E352E] hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  {tourAutoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>
                    {tourAutoPlay
                      ? language === 'bn'
                        ? 'পজ'
                        : 'Pause'
                      : language === 'bn'
                        ? 'অটো-প্লে'
                        : 'Auto-Play'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={tourStepIndex === 0}
                  onClick={() => {
                    setTourAutoPlay(false);
                    handleTourStep(tourStepIndex - 1);
                  }}
                  aria-label="Previous tour step"
                  className="p-1.5 rounded-lg bg-[#2A241F] text-[#E5DEC9] border border-[#3E352E] disabled:opacity-40 hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={tourStepIndex === INTERACTIVE_TOUR_STEPS.length - 1}
                  onClick={() => {
                    setTourAutoPlay(false);
                    handleTourStep(tourStepIndex + 1);
                  }}
                  aria-label="Next tour step"
                  className="p-1.5 rounded-lg bg-[#D89D70] text-[#171512] font-bold disabled:opacity-40 hover:bg-[#E5B087] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bot Companion & Context-Aware Reaction Bubble in bottom-left */}
      <div className="fixed bottom-5 left-5 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start gap-2">
        <AnimatePresence>
          {showCompanionBubble && !isOpen && !tourActive && (
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className="p-3 rounded-2xl bg-[#FBF7F0] dark:bg-[#1E1A17] border border-[#BD875D]/45 dark:border-[#D89D70]/40 shadow-xl max-w-[285px]"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#B86B35] dark:text-[#D89D70]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E9B68] animate-pulse" />
                  {pageReaction.status}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCompanionBubble(false)}
                  aria-label="Dismiss companion bubble"
                  className="p-0.5 rounded text-[#6E675F] dark:text-[#B5ADA4] hover:text-[#171512] dark:hover:text-[#F5EFE6] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] leading-snug text-[#2B2622] dark:text-[#E5DEC9] mb-2">
                {pageReaction.tip}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => executeAgentAction(pageReaction.action)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Zap className="w-2.5 h-2.5" />
                  <span>{pageReaction.ctaLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpen}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#EFE7DA] dark:bg-[#2A241F] text-[#5C554E] dark:text-[#D5CCC2] hover:text-[#171512] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span>{language === 'bn' ? 'চ্যাট করুন' : 'Ask Bot'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (isOpen) {
                setIsOpen(false);
              } else {
                handleOpen();
              }
            }}
            aria-label={language === 'bn' ? 'এআই পোর্টফোলিও গাইড খুলুন' : 'Open AI Portfolio Guide'}
            aria-expanded={isOpen}
            className="group inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-[#191614] dark:bg-[#25201B] text-[#FBF7F0] border border-[#BD875D]/55 text-xs font-bold shadow-lg hover:bg-[#2E251F] dark:hover:bg-[#302923] transition-all cursor-pointer"
          >
            <InteractiveBotAvatar mood={tourActive ? 'touring' : botMood} size="sm" />
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="tracking-tight">
                  {language === 'bn' ? 'TohaBot এজেন্ট' : 'TohaBot Agent'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E9B68] animate-pulse" />
              </div>
              <span className="block text-[9px] font-medium text-[#B8AEA2] leading-none">
                {language === 'bn' ? 'ইন্টারেক্টিভ গাইড' : 'Interactive AI Companion'}
              </span>
            </div>
          </button>

          {!tourActive && (
            <button
              type="button"
              onClick={() =>
                executeAgentAction({
                  type: 'start_tour',
                  label: 'Started 6-Step Interactive Tour',
                })
              }
              title={language === 'bn' ? 'অটো-ট্যুর শুরু করুন' : 'Start 6-Step Interactive Tour'}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FBF7F0] dark:bg-[#1E1A17] text-[#171512] dark:text-[#F5EFE6] border border-[#D8CBB8] dark:border-[#332C26] text-[11px] font-bold shadow-md hover:border-[#BD875D] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 text-[#BD875D] dark:text-[#D89D70] fill-current" />
              <span>{language === 'bn' ? 'অটো-ট্যুর' : 'Auto-Tour'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Interactive Bot Agent Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label={
              language === 'bn' ? 'এআই পোর্টফোলিও গাইড' : 'AI Portfolio Guide for Newcomers'
            }
            initial={{
              opacity: 0,
              y: prefersReducedMotion ? 0 : 18,
              scale: prefersReducedMotion ? 1 : 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: prefersReducedMotion ? 0 : 16,
              scale: prefersReducedMotion ? 1 : 0.96,
            }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed bottom-20 left-4 sm:left-6 z-50 w-[calc(100vw-2rem)] sm:w-[430px] max-h-[calc(100vh-7rem)] flex flex-col rounded-2xl bg-[#FBF7F0] dark:bg-[#1A1614] border border-[#D8CBB8] dark:border-[#302923] shadow-2xl overflow-hidden"
          >
            {/* Bot Header */}
            <div className="px-4 py-3 bg-[#191614] text-[#FBF7F0] border-b border-[#2E2823] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <InteractiveBotAvatar mood={isLoading ? 'thinking' : botMood} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-xs font-extrabold tracking-tight truncate">
                      {language === 'bn'
                        ? 'TohaBot · ইন্টারেক্টিভ এআই এজেন্ট'
                        : 'TohaBot · Interactive Portfolio Agent'}
                    </h2>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#BD875D]/25 text-[#E5B087] border border-[#BD875D]/40">
                      Agent
                    </span>
                  </div>
                  <p className="text-[10px] text-[#B8AEA2] truncate flex items-center gap-1">
                    <Compass className="w-2.5 h-2.5 text-[#D89D70] shrink-0" />
                    <span>{pageReaction.status}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  title={language === 'bn' ? 'চ্যাট রিসেট করুন' : 'Reset conversation'}
                  aria-label="Reset conversation"
                  className="p-1.5 rounded-lg text-[#B8AEA2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI Guide"
                  className="p-1.5 rounded-lg text-[#B8AEA2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Agent Command Deck (Controls Everything) */}
            <div className="px-3.5 py-2 bg-[#F3ECE0] dark:bg-[#211C18] border-b border-[#E3D9CA] dark:border-[#2E2823] space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className="font-bold uppercase tracking-wider text-[#6E675F] dark:text-[#B5ADA4] inline-flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3 text-[#BD875D]" />
                  {language === 'bn' ? 'লাইভ এজেন্ট কন্ট্রোল:' : 'Live Agent Actions:'}
                </span>

                {/* Model Mode Selector */}
                <div className="inline-flex items-center gap-0.5 bg-[#E8DFD1] dark:bg-[#161310] p-0.5 rounded-lg border border-[#D8CBB8] dark:border-[#2E2823]">
                  <button
                    type="button"
                    onClick={() => setMode('fast')}
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors cursor-pointer ${
                      mode === 'fast'
                        ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                        : 'text-[#6E675F] dark:text-[#B5ADA4]'
                    }`}
                    title="gemini-3.1-flash-lite (Fast)"
                  >
                    <Zap className="w-2.5 h-2.5" />
                    <span>{language === 'bn' ? 'দ্রুত' : 'Fast'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('general')}
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors cursor-pointer ${
                      mode === 'general'
                        ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                        : 'text-[#6E675F] dark:text-[#B5ADA4]'
                    }`}
                    title="gemini-3.8-flash (Balanced)"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{language === 'bn' ? 'স্ট্যান্ডার্ড' : 'Balanced'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('complex')}
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors cursor-pointer ${
                      mode === 'complex'
                        ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                        : 'text-[#6E675F] dark:text-[#B5ADA4]'
                    }`}
                    title="gemini-4-argon (Deep)"
                  >
                    <Brain className="w-2.5 h-2.5" />
                    <span>{language === 'bn' ? 'গভীর' : 'Deep'}</span>
                  </button>
                </div>
              </div>

              {/* Instant Action Buttons that control site state */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    executeAgentAction({
                      type: 'start_tour',
                      label: 'Started 6-Step Interactive Tour',
                    });
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>{language === 'bn' ? '৬-ধাপের অটো-ট্যুর' : '6-Step Auto-Tour'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    executeAgentAction({
                      type: 'filter_projects',
                      category: 'All',
                      tag: 'ESP32',
                      searchQuery: '',
                      label: 'Filtered Projects by Tag "ESP32"',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-[#FBF7F0] dark:bg-[#2A241F] text-[#3A342E] dark:text-[#E5DEC9] border border-[#D8CBB8] dark:border-[#3A322B] hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  <span>⚡ ESP32 IoT</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    executeAgentAction({
                      type: 'filter_projects',
                      category: 'AI',
                      tag: null,
                      searchQuery: '',
                      label: 'Filtered Projects by Category "AI"',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-[#FBF7F0] dark:bg-[#2A241F] text-[#3A342E] dark:text-[#E5DEC9] border border-[#D8CBB8] dark:border-[#3A322B] hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  <span>🤖 {language === 'bn' ? 'AI প্রজেক্ট' : 'AI Projects'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    executeAgentAction({
                      type: 'set_theme',
                      theme: 'toggle',
                      label: 'Toggled Theme Mode',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-[#FBF7F0] dark:bg-[#2A241F] text-[#3A342E] dark:text-[#E5DEC9] border border-[#D8CBB8] dark:border-[#3A322B] hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-2.5 h-2.5 text-[#D89D70]" />
                  ) : (
                    <Moon className="w-2.5 h-2.5 text-[#8E5B34]" />
                  )}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    executeAgentAction({
                      type: 'set_language',
                      language: 'toggle',
                      label: 'Switched Language',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-[#FBF7F0] dark:bg-[#2A241F] text-[#3A342E] dark:text-[#E5DEC9] border border-[#D8CBB8] dark:border-[#3A322B] hover:border-[#BD875D] transition-colors cursor-pointer"
                >
                  <Languages className="w-2.5 h-2.5 text-[#BD875D]" />
                  <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
                </button>
              </div>
            </div>

            {/* Scrollable Conversation Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 max-h-[310px]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-start gap-2 max-w-[93%]">
                    {msg.role === 'model' && (
                      <div className="mt-0.5">
                        <InteractiveBotAvatar mood="idle" size="sm" />
                      </div>
                    )}

                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] rounded-br-sm font-medium'
                          : 'bg-[#F3ECE0] dark:bg-[#241F1B] text-[#2B2622] dark:text-[#E5DEC9] border border-[#E3D9CA] dark:border-[#332C26] rounded-bl-sm'
                      }`}
                    >
                      {/* Executed Live Agent Action Badges */}
                      {msg.role === 'model' &&
                        msg.executedActions &&
                        msg.executedActions.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-1">
                            {msg.executedActions.map((act, idx) => (
                              <span
                                key={`${act.type}-${idx}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#2E9B68]/15 text-[#1F7A4F] dark:text-[#6EE7B7] border border-[#2E9B68]/35"
                              >
                                <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                                <span>{act.label}</span>
                              </span>
                            ))}
                          </div>
                        )}

                      {msg.role === 'model' ? renderFormattedText(msg.text) : msg.text}

                      {/* Suggested Page Navigation Chips */}
                      {msg.role === 'model' &&
                        msg.suggestedPages &&
                        msg.suggestedPages.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-[#DFD4C3] dark:border-[#362E28] flex flex-wrap items-center gap-1.5">
                            {msg.suggestedPages.map((pageId) => (
                              <button
                                key={pageId}
                                type="button"
                                onClick={() =>
                                  executeAgentAction({
                                    type: 'navigate',
                                    page: pageId,
                                    label: `Navigated to ${pageId}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FBF7F0] dark:bg-[#1A1614] text-[#8E5B34] dark:text-[#D89D70] border border-[#BD875D]/35 hover:bg-[#191614] hover:text-[#FBF7F0] dark:hover:bg-[#D89D70] dark:hover:text-[#171512] transition-colors cursor-pointer"
                              >
                                <span>{PAGE_LABELS[pageId]?.[language] || pageId}</span>
                                <ArrowUpRight className="w-2.5 h-2.5" />
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                executeAgentAction({
                                  type: 'open_contact',
                                  label: 'Opened Contact Modal',
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#BD875D]/15 text-[#7D4E2A] dark:text-[#E5B087] border border-[#BD875D]/35 hover:bg-[#BD875D] hover:text-white transition-colors cursor-pointer"
                            >
                              <span>{language === 'bn' ? 'সরাসরি মেসেজ' : 'Quick Message'}</span>
                              <ArrowUpRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        )}
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-6 h-6 rounded-lg bg-[#E6DDD0] dark:bg-[#2C2621] flex items-center justify-center text-[#5A534B] dark:text-[#C5BDB4] shrink-0 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-[#6E675F] dark:text-[#B5ADA4] pl-1">
                  <InteractiveBotAvatar mood="thinking" size="sm" />
                  <span className="italic">
                    {language === 'bn'
                      ? 'TohaBot নির্দেশনা কার্যকর করছে...'
                      : 'TohaBot is thinking & interacting...'}
                  </span>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Newcomer Quick Starter Prompts */}
            <div className="px-4 py-2 bg-[#F5EFE6] dark:bg-[#1E1A17] border-t border-[#E3D9CA] dark:border-[#2E2823]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7269] dark:text-[#9E958B] mb-1.5">
                {language === 'bn'
                  ? 'ইন্টারেক্টিভ কমান্ড প্রম্পট:'
                  : 'Try Interactive Agent Commands:'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS[language].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(item.prompt)}
                    className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#FBF7F0] dark:bg-[#27221E] text-[#3A342E] dark:text-[#DDD5CA] border border-[#D8CBB8] dark:border-[#38302A] hover:border-[#BD875D] hover:text-[#8E5B34] dark:hover:text-[#D89D70] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 bg-[#FBF7F0] dark:bg-[#1A1614] border-t border-[#E3D9CA] dark:border-[#2E2823] flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'বলুন: "ESP32 প্রজেক্ট দেখাও" বা "ডার্ক মোড চালু করো"...'
                    : 'Try: "Filter ESP32 projects", "Dark mode", or "Start tour"...'
                }
                disabled={isLoading}
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#F3ECE0] dark:bg-[#241F1B] text-[#171512] dark:text-[#F5EFE6] placeholder:text-[#8C8379] border border-[#D8CBB8] dark:border-[#362E28] focus:outline-none focus:border-[#BD875D]"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                aria-label={language === 'bn' ? 'বার্তা পাঠান' : 'Send message'}
                className="px-3 py-2 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors disabled:opacity-40 cursor-pointer flex items-center gap-1 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
