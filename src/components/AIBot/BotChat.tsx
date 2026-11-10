import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  Compass,
  Filter,
  Globe,
  Mic,
  MicOff,
  Moon,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  AgentAction,
  AssistantModelMode,
  getDynamicQuickPrompts,
  GIKPIK_PROJECT_BRIEFS,
  SuggestedPageId,
} from '../../lib/assistant-guide';
import { PageId, ThemeMode } from '../../App';
import { BotCharacter } from './BotCharacter';
import { BotPointerState } from './useBotAnimation';

export interface BotChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestedPages?: SuggestedPageId[];
  executedActions?: AgentAction[];
  modelUsed?: string;
}

export interface BotChatProps {
  messages: BotChatMessage[];
  input: string;
  onInputChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSendMessage: (prompt: string) => void;
  onClose: () => void;
  onResetChat?: () => void;
  isLoading: boolean;
  modelMode: AssistantModelMode;
  onSelectModelMode: (mode: AssistantModelMode) => void;
  language: 'en' | 'bn';
  theme: ThemeMode;
  activePage: PageId;
  onStartTour: () => void;
  onQuickFilter: (category: string, tag: string | null, label: string) => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onNavigatePage: (page: SuggestedPageId) => void;
  onSelectGiKPiKBrief: (packageId: string) => void;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
  isSpeaking: boolean;
  isListening: boolean;
  onToggleListening: () => void;
  voiceSupported: boolean;
  pointer: BotPointerState;
  isBlinking: boolean;
  prefersReducedMotion: boolean;
}

const PAGE_LABELS: Record<SuggestedPageId, { en: string; bn: string }> = {
  home: { en: 'Home Overview', bn: 'হোম পেজ' },
  about: { en: 'About & Skills', bn: 'পরিচিতি ও দক্ষতা' },
  projects: { en: 'Projects Archive', bn: 'প্রজেক্টসমূহ' },
  experience: { en: 'Experience & Workflow', bn: 'অভিজ্ঞতা ও কর্মপদ্ধতি' },
  research: { en: 'Research Lab', bn: 'গবেষণা ল্যাব' },
  contact: { en: 'Contact & GiKPiK', bn: 'যোগাযোগ ও গিকপিক' },
};

function renderInlineFormatting(text: string): React.ReactNode {
  // Split by markdown links [label](url) and bold **text**
  const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong
          key={idx}
          className="font-extrabold text-[#171512] dark:text-[#F5EFE6]"
        >
          {token.slice(2, -2)}
        </strong>
      );
    }

    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = href.startsWith('http');
      return (
        <a
          key={idx}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="font-bold underline decoration-[#65A30D] dark:decoration-[#A3E635] text-[#3F6212] dark:text-[#BEF264] hover:opacity-80"
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-1.5" />;
    }

    const isBullet = /^([•\-*])\s+/.test(trimmed);
    const cleanLine = isBullet ? trimmed.replace(/^([•\-*])\s+/, '') : line;

    if (isBullet) {
      return (
        <div
          key={lineIdx}
          className="flex items-start gap-1.5 pl-0.5 leading-relaxed mb-1 last:mb-0"
        >
          <span className="text-[#65A30D] dark:text-[#A3E635] font-extrabold mt-0.5 shrink-0">
            •
          </span>
          <span>{renderInlineFormatting(cleanLine)}</span>
        </div>
      );
    }

    return (
      <p key={lineIdx} className="leading-relaxed mb-1.5 last:mb-0">
        {renderInlineFormatting(cleanLine)}
      </p>
    );
  });
}

export const BotChat: React.FC<BotChatProps> = ({
  messages,
  input,
  onInputChange,
  onSubmit,
  onSendMessage,
  onClose,
  onResetChat,
  isLoading,
  modelMode,
  onSelectModelMode,
  language,
  theme,
  activePage,
  onStartTour,
  onQuickFilter,
  onToggleTheme,
  onToggleLanguage,
  onNavigatePage,
  onSelectGiKPiKBrief,
  isVoiceEnabled,
  onToggleVoice,
  isSpeaking,
  isListening,
  onToggleListening,
  voiceSupported,
  pointer,
  isBlinking,
  prefersReducedMotion,
}) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  const prompts = getDynamicQuickPrompts(activePage, language);

  return (
    <motion.section
      role="dialog"
      aria-modal="false"
      aria-label={language === 'bn' ? 'এআই পোর্টফোলিও অ্যাসিস্ট্যান্ট' : 'AI Portfolio Assistant'}
      initial={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : 18,
        scale: prefersReducedMotion ? 1 : 0.95,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : 16,
        scale: prefersReducedMotion ? 1 : 0.95,
      }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.24,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] max-h-[80vh] flex flex-col rounded-2xl bg-[#FBF7F0] dark:bg-[#1B1815] text-[#171512] dark:text-[#F5EFE6] border border-[#DED4C6] dark:border-[#342C25] shadow-2xl overflow-hidden"
    >
      {/* Top Header */}
      <div className="px-4 py-3 bg-[#191614] text-[#FBF7F0] border-b border-[#2C251F] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#25201B] border border-[#84CC16]/40 flex items-center justify-center shrink-0 overflow-visible">
            <BotCharacter
              pointer={pointer}
              isBlinking={isBlinking}
              isHovered={false}
              isClicking={false}
              isThinking={isLoading}
              isSpeaking={isSpeaking}
              isListening={isListening}
              prefersReducedMotion={prefersReducedMotion}
              size="sm"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs sm:text-sm font-extrabold tracking-tight text-white truncate">
                {language === 'bn' ? 'TohaBot · এআই গাইড' : 'TohaBot · AI Guide'}
              </h2>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#84CC16]/20 text-[#BEF264] text-[9px] font-bold uppercase tracking-wider shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635] animate-pulse" />
                {isSpeaking
                  ? language === 'bn'
                    ? 'বলছে'
                    : 'Speaking'
                  : isListening
                    ? language === 'bn'
                      ? 'শুনছে'
                      : 'Listening'
                    : 'Live'}
              </span>
            </div>
            <p className="text-[10px] text-[#A8A096] truncate">
              {language === 'bn'
                ? 'ভয়েস, অটো-ট্যুর ও GiKPiK / BuildIoT কনসিয়ার্জ'
                : 'Dynamic Agent · GiKPiK & BuildIoT BD Concierge'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onResetChat && (
            <button
              type="button"
              onClick={onResetChat}
              aria-label="Reset conversation"
              title={language === 'bn' ? 'চ্যাট রিসেট করুন' : 'Reset conversation'}
              className="w-7 h-7 rounded-lg bg-[#2A241E] hover:bg-[#3A322A] text-[#9E9489] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={isVoiceEnabled ? 'Mute voice replies' : 'Enable spoken voice replies'}
            title={
              isVoiceEnabled
                ? language === 'bn'
                  ? 'ভয়েস ন্যারেশন চালু আছে (বন্ধ করতে ক্লিক করুন)'
                  : 'Voice narration ON (click to mute)'
                : language === 'bn'
                  ? 'ভয়েস ন্যারেশন চালু করুন'
                  : 'Enable spoken voice replies'
            }
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isVoiceEnabled
                ? 'bg-[#84CC16]/20 text-[#BEF264] border border-[#84CC16]/50'
                : 'bg-[#2A241E] text-[#9E9489] hover:text-white'
            }`}
          >
            {isVoiceEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#84CC16] hover:bg-[#A3E635] text-[#141A08] text-[10px] font-extrabold transition-colors cursor-pointer"
            title={language === 'bn' ? 'ইন্টারেক্টিভ ভয়েস ট্যুর শুরু করুন' : 'Start 6-Step Guided Voice Tour'}
          >
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>{language === 'bn' ? 'ট্যুর' : 'Tour'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI assistant"
            className="w-7 h-7 rounded-full bg-[#2A241E] hover:bg-[#3A322A] text-[#D8CFC4] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Agent Control Strip + Model Mode Selector */}
      <div className="px-3.5 py-2 bg-[#F3ECE1] dark:bg-[#221E1A] border-b border-[#E5DDD0] dark:border-[#2E2721] space-y-2">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E665E] dark:text-[#A89F94]">
            {language === 'bn' ? 'মডেল মোড:' : 'AI Engine:'}
          </span>

          <div className="inline-flex items-center rounded-lg bg-[#E6DDD0] dark:bg-[#161311] p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => onSelectModelMode('fast')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                modelMode === 'fast'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5C554E] dark:text-[#A89F94]'
              }`}
            >
              <Zap className="w-2.5 h-2.5" />
              <span>{language === 'bn' ? 'দ্রুত' : 'Fast'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectModelMode('general')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                modelMode === 'general'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5C554E] dark:text-[#A89F94]'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>{language === 'bn' ? 'ব্যালেন্সড' : 'Balanced'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectModelMode('complex')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                modelMode === 'complex'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#5C554E] dark:text-[#A89F94]'
              }`}
            >
              <Brain className="w-2.5 h-2.5" />
              <span>{language === 'bn' ? 'ডিপ' : 'Deep'}</span>
            </button>
          </div>
        </div>

        {/* One-Click Interactive Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => onQuickFilter('All', 'ESP32', 'Filtered ESP32 Projects')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FBF7F0] dark:bg-[#191614] border border-[#DCD2C2] dark:border-[#342C25] text-[10px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#84CC16] transition-colors shrink-0 cursor-pointer"
          >
            <Filter className="w-2.5 h-2.5 text-[#65A30D] dark:text-[#A3E635]" />
            <span>ESP32 IoT</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilter('AI', null, 'Filtered AI Projects')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FBF7F0] dark:bg-[#191614] border border-[#DCD2C2] dark:border-[#342C25] text-[10px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#84CC16] transition-colors shrink-0 cursor-pointer"
          >
            <Sparkles className="w-2.5 h-2.5 text-[#65A30D] dark:text-[#A3E635]" />
            <span>{language === 'bn' ? 'AI প্রজেক্ট' : 'AI Builds'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FBF7F0] dark:bg-[#191614] border border-[#DCD2C2] dark:border-[#342C25] text-[10px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#84CC16] transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-2.5 h-2.5 text-[#D89D70]" />
            ) : (
              <Moon className="w-2.5 h-2.5 text-[#6E452F]" />
            )}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FBF7F0] dark:bg-[#191614] border border-[#DCD2C2] dark:border-[#342C25] text-[10px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#84CC16] transition-colors shrink-0 cursor-pointer"
          >
            <Globe className="w-2.5 h-2.5 text-[#65A30D] dark:text-[#A3E635]" />
            <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>
        </div>

        {/* GiKPiK Agency Instant Project Brief Bar (Client Conversion Focus) */}
        <div className="pt-1 border-t border-[#E5DDD0] dark:border-[#2E2721]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#3F6212] dark:text-[#BEF264] shrink-0">
              <Building2 className="w-2.5 h-2.5" />
              <span>{language === 'bn' ? 'GiKPiK কোটেশন:' : 'GiKPiK Quote:'}</span>
            </span>
            {Object.entries(GIKPIK_PROJECT_BRIEFS).map(([pkgId, brief]) => (
              <button
                key={pkgId}
                type="button"
                onClick={() => onSelectGiKPiKBrief(pkgId)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#84CC16]/15 hover:bg-[#84CC16] text-[#2E480B] dark:text-[#D9F99D] hover:text-[#141A08] border border-[#84CC16]/40 text-[10px] font-extrabold transition-colors shrink-0 cursor-pointer"
              >
                <span>{brief.label[language]}</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conversation Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 max-h-[290px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs ${
                msg.role === 'user'
                  ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] font-medium rounded-br-xs'
                  : 'bg-[#F3ECE1] dark:bg-[#25201B] text-[#2B2621] dark:text-[#E6DDD2] border border-[#E5DDD0] dark:border-[#342C25] rounded-bl-xs'
              }`}
            >
              {renderFormattedText(msg.text)}
            </div>

            {/* Executed Live UI Actions */}
            {msg.role === 'model' &&
              msg.executedActions &&
              msg.executedActions.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {msg.executedActions.map((act, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#65A30D]/15 border border-[#65A30D]/35 text-[10px] font-bold text-[#3F6212] dark:text-[#BEF264]"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                      <span>{act.label}</span>
                    </span>
                  ))}
                </div>
              )}

            {/* Quick Page Navigation Pills */}
            {msg.role === 'model' &&
              msg.suggestedPages &&
              msg.suggestedPages.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {msg.suggestedPages.map((pageId) => (
                    <button
                      key={pageId}
                      type="button"
                      onClick={() => onNavigatePage(pageId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFE6D8] dark:bg-[#2C251E] hover:bg-[#191614] dark:hover:bg-[#D89D70] text-[#6E452F] dark:text-[#D89D70] hover:text-[#FBF7F0] dark:hover:text-[#171512] text-[10.5px] font-bold transition-colors cursor-pointer"
                    >
                      <Compass className="w-2.5 h-2.5" />
                      <span>{PAGE_LABELS[pageId]?.[language] || pageId}</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  ))}
                </div>
              )}
          </div>
        ))}

        {/* Thinking State Indicator */}
        {isLoading && (
          <div className="flex items-start gap-2">
            <div className="rounded-2xl rounded-bl-xs px-3.5 py-2.5 bg-[#F3ECE1] dark:bg-[#25201B] border border-[#84CC16]/40 text-xs text-[#5C554E] dark:text-[#B5ABA0] flex items-center gap-2">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce [animation-delay:300ms]" />
              </span>
              <span className="font-semibold">
                {language === 'bn' ? 'TohaBot চিন্তা করছে...' : 'TohaBot is thinking...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Starter Prompt Chips */}
      <div className="px-3.5 py-2 bg-[#F6F0E6] dark:bg-[#201C18] border-t border-[#E6DEC8] dark:border-[#2C2621]">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {prompts.map((promptText, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => onSendMessage(promptText)}
              className="text-left text-[10.5px] font-semibold px-2.5 py-1 rounded-lg bg-[#FBF7F0] dark:bg-[#2A241E] hover:bg-[#EFE6D8] dark:hover:bg-[#352D26] text-[#3E3933] dark:text-[#D6CCC0] border border-[#DFD5C7] dark:border-[#3A312A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {promptText}
            </button>
          ))}
        </div>
      </div>

      {/* Message Input Form with Voice Microphone */}
      <form
        onSubmit={onSubmit}
        className="p-2.5 bg-[#FBF7F0] dark:bg-[#1B1815] border-t border-[#E5DDD0] dark:border-[#2E2721] flex items-center gap-1.5"
      >
        {voiceSupported && (
          <button
            type="button"
            onClick={onToggleListening}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            title={
              isListening
                ? language === 'bn'
                  ? 'ভয়েস ইনপুট বন্ধ করুন'
                  : 'Listening... Click to stop'
                : language === 'bn'
                  ? 'মাইক্রোফোনে কথা বলুন'
                  : 'Speak to TohaBot with your voice'
            }
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              isListening
                ? 'bg-[#0284C7] text-white animate-pulse shadow-[0_0_12px_rgba(2,132,199,0.6)]'
                : 'bg-[#EFE6D8] dark:bg-[#2A241E] text-[#4A433C] dark:text-[#D6CCC0] hover:bg-[#E2D6C3] dark:hover:bg-[#383028]'
            }`}
          >
            {isListening ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        <input
          ref={inputRef}
          id="ai-bot-chat-input"
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={
            isListening
              ? language === 'bn'
                ? 'শুনছি... এখন কথা বলুন...'
                : 'Listening... Speak now...'
              : language === 'bn'
                ? 'প্রজেক্ট, GiKPiK বা ট্যুর সম্পর্কে জিজ্ঞাসা করুন...'
                : 'Ask TohaBot or tap mic to speak...'
          }
          className={`flex-1 px-3 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border text-xs text-[#171512] dark:text-[#F5EFE6] placeholder:text-[#8C847B] focus:outline-none transition-colors ${
            isListening
              ? 'border-[#0284C7] ring-1 ring-[#0284C7]/40'
              : 'border-[#DCD2C2] dark:border-[#3A312A] focus:border-[#84CC16]'
          }`}
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          aria-label="Send message to AI assistant"
          className="w-8 h-8 rounded-xl bg-[#191614] dark:bg-[#84CC16] text-[#FBF7F0] dark:text-[#141A08] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </motion.section>
  );
};
