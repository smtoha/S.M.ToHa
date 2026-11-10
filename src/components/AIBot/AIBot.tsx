import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  CornerRightDown,
  MessageSquarePlus,
  Mic,
  MicOff,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/language-context';
import {
  AgentAction,
  AssistantModelMode,
  buildCuratedGuideFallback,
  ChatTurn,
  detectDeterministicAgentActions,
  detectSuggestedPages,
  GIKPIK_PROJECT_BRIEFS,
  INTERACTIVE_TOUR_STEPS,
  SuggestedPageId,
} from '../../lib/assistant-guide';
import { PageId, ThemeMode } from '../../App';
import { AgentProjectFilterCommand } from '../../pages/projects-page';
import { useBotAnimation } from './useBotAnimation';
import { BotCharacter } from './BotCharacter';
import { BotChat, BotChatMessage } from './BotChat';

export interface AIBotProps {
  activePage: PageId;
  theme: ThemeMode;
  onNavigate: (pageId: string) => void;
  onOpenContact: () => void;
  onSetTheme: (target: 'light' | 'dark' | 'toggle') => void;
  onProjectFilter: (cmd: AgentProjectFilterCommand) => void;
  /** Optional customization props */
  animationSpeed?: number;
  primaryColor?: string;
}

export const AIBot: React.FC<AIBotProps> = ({
  activePage,
  theme,
  onNavigate,
  onOpenContact,
  onSetTheme,
  onProjectFilter,
  animationSpeed = 1,
  primaryColor = '#84CC16',
}) => {
  const { language, setLanguage, toggleLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [modelMode, setModelMode] = useState<AssistantModelMode>('general');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Interactive 6-Step Guided Tour State + Auto-Play
  const [tourStepIndex, setTourStepIndex] = useState<number | null>(null);
  const [isTourAutoPlay, setIsTourAutoPlay] = useState<boolean>(true);

  // Voice Interaction State (TTS + STT)
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceSupported, setVoiceSupported] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const tourAutoTimerRef = useRef<number | null>(null);

  const isTourActive = tourStepIndex !== null;

  const {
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
    contextualPrompt,
    isPointingLeft,
    isPointingRight,
    clickedOption,
    dockPos,
    dockToCorner,
    flyToTourWaypoint,
    prefersReducedMotion,
    triggerClickReaction,
  } = useBotAnimation({
    animationSpeed,
    greetingDurationMs: 8500,
    language,
    activePage,
    isOpen,
    isTourActive,
  });

  // Check browser support for SpeechRecognition
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setVoiceSupported(Boolean(SpeechRec));
  }, []);

  // Clean up speech synthesis & recognition on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (tourAutoTimerRef.current) {
        window.clearTimeout(tourAutoTimerRef.current);
      }
    };
  }, []);

  // Text-to-Speech Narration Helper
  const speakText = useCallback(
    (rawText: string, lang: 'en' | 'bn') => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      if (!isVoiceEnabled) {
        setIsSpeaking(false);
        return;
      }

      const cleanText = rawText
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*/g, '')
        .replace(/•/g, '')
        .replace(/https?:\/\/buildiotbd\.com\/?/gi, 'Build IoT BD dot com')
        .replace(/https?:\/\/\S+/g, 'GiKPiK dot tech')
        .trim();

      if (!cleanText) {
        setIsSpeaking(false);
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utteranceRef.current = utterance;
        utterance.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
        utterance.rate = 1.03;
        utterance.pitch = 1.05;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [isVoiceEnabled]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  const handleToggleVoice = useCallback(() => {
    setIsVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
      }
      return next;
    });
  }, [stopSpeaking]);

  // Dispatch GiKPiK Project Brief to pre-fill Contact Form / Modal (Client Conversion)
  const triggerGiKPiKProjectBrief = useCallback(
    (packageId: string) => {
      const brief =
        GIKPIK_PROJECT_BRIEFS[packageId] || GIKPIK_PROJECT_BRIEFS['web-app'];
      const subjectText = brief.subject[language];
      const messageText = brief.message[language];

      window.dispatchEvent(
        new CustomEvent('gikpik-prefill-contact', {
          detail: {
            packageId,
            subject: subjectText,
            message: messageText,
          },
        })
      );

      if (activePage !== 'contact') {
        onOpenContact();
      } else {
        const formEl = document.getElementById('page-contact-name');
        formEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        formEl?.focus();
      }
    },
    [language, activePage, onOpenContact]
  );

  const getInitialWelcomeMessage = useCallback(
    (lang: 'en' | 'bn'): BotChatMessage => ({
      id: 'welcome-0',
      role: 'model',
      text:
        lang === 'bn'
          ? 'হ্যালো! আমি **TohaBot**—এস.এম. তোহা, **GiKPiK.tech** ও **BuildIoT BD**-এর ডায়নামিক ভয়েস এআই এজেন্ট। যেকোনো কার্ডে মাউস নিলে আমি সেখানে ভ্রমণ করব, অথবা প্রজেক্ট ফিল্টার, কেস স্টাডি ওপেন বা ট্যুরের জন্য আমাকে বলুন!'
          : "Hi there! I'm **TohaBot**, S.M. Toha, **GiKPiK.tech** & **BuildIoT BD**'s dynamic AI agent. Hover any card and I'll fly there, or ask me to **open any project case study**, **filter tags**, or **start a Guided Voice Tour**!",
      suggestedPages: ['projects', 'about', 'contact'],
    }),
    []
  );

  const [messages, setMessages] = useState<BotChatMessage[]>(() => [
    getInitialWelcomeMessage(language),
  ]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-0') {
        return [getInitialWelcomeMessage(language)];
      }
      return prev;
    });
  }, [language, getInitialWelcomeMessage]);

  // Execute live website actions triggered by the bot
  const executeAgentActions = useCallback(
    (actions: AgentAction[]) => {
      actions.forEach((act) => {
        if (act.type === 'navigate') {
          onNavigate(act.page);
        } else if (act.type === 'filter_projects') {
          onNavigate('projects');
          onProjectFilter({
            category: act.category,
            tag: act.tag,
            searchQuery: act.searchQuery,
            openCaseStudyId: null,
            timestamp: Date.now(),
          });
        } else if (act.type === 'open_case_study') {
          onNavigate('projects');
          onProjectFilter({
            category: 'All',
            tag: null,
            searchQuery: act.projectName,
            openCaseStudyId: act.projectId,
            timestamp: Date.now(),
          });
        } else if (act.type === 'set_theme') {
          onSetTheme(act.theme);
        } else if (act.type === 'set_language') {
          if (act.language === 'toggle') {
            toggleLanguage();
          } else {
            setLanguage(act.language);
          }
        } else if (act.type === 'open_contact') {
          onOpenContact();
        } else if (act.type === 'start_tour') {
          setIsOpen(false);
          setIsTourAutoPlay(true);
          setTourStepIndex(0);
          onNavigate(INTERACTIVE_TOUR_STEPS[0].page);
        } else if (act.type === 'prefill_gikpik_brief') {
          triggerGiKPiKProjectBrief(act.packageId);
        }
      });
    },
    [
      onNavigate,
      onProjectFilter,
      onSetTheme,
      toggleLanguage,
      setLanguage,
      onOpenContact,
      triggerGiKPiKProjectBrief,
    ]
  );

  // Synchronize TohaBot physical position, page navigation, voice narration, and auto-advance when tourStepIndex changes
  useEffect(() => {
    if (tourAutoTimerRef.current) {
      window.clearTimeout(tourAutoTimerRef.current);
      tourAutoTimerRef.current = null;
    }

    if (tourStepIndex === null) {
      stopSpeaking();
      return;
    }

    const step = INTERACTIVE_TOUR_STEPS[tourStepIndex];
    if (!step) return;

    // 1. Navigate to the step's page
    onNavigate(step.page);

    // 2. Physically fly TohaBot to the target section on the page with client-conversion questions
    const stepQuestions =
      language === 'bn'
        ? [
            'আমাদের প্রজেক্টের জন্য GiKPiK কোটেশন নিন',
            `${step.title.bn} সম্পর্কে আরও বিস্তারিত বলুন`,
          ]
        : [
            'Get an instant GiKPiK project quote',
            `Tell me more about ${step.title.en}`,
          ];

    flyToTourWaypoint(
      step.targetSelector || '.paper-card',
      step.clientValueBadge[language],
      stepQuestions
    );

    // 3. Narrate step aloud (if voice enabled)
    if (isVoiceEnabled) {
      speakText(step.narration[language], language);
    }

    // 4. Schedule reliable auto-advance if Auto-Play is active
    if (isTourAutoPlay) {
      tourAutoTimerRef.current = window.setTimeout(() => {
        setTourStepIndex((prev) => {
          if (prev === null) return null;
          if (prev + 1 >= INTERACTIVE_TOUR_STEPS.length) {
            dockToCorner();
            return null;
          }
          return prev + 1;
        });
      }, 7500);
    }

    return () => {
      if (tourAutoTimerRef.current) {
        window.clearTimeout(tourAutoTimerRef.current);
        tourAutoTimerRef.current = null;
      }
    };
  }, [
    tourStepIndex,
    language,
    isTourAutoPlay,
    isVoiceEnabled,
    onNavigate,
    flyToTourWaypoint,
    dockToCorner,
    speakText,
    stopSpeaking,
  ]);

  const startGuidedTour = () => {
    setIsOpen(false);
    setIsTourAutoPlay(true);
    setTourStepIndex(0);
  };

  const goToTourStep = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= INTERACTIVE_TOUR_STEPS.length) {
      setTourStepIndex(null);
      dockToCorner();
      return;
    }
    setTourStepIndex(nextIdx);
  };

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      stopSpeaking();

      const userMsg: BotChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };

      const historyPayload: ChatTurn[] = messages
        .filter((m) => m.id !== 'welcome-0')
        .map((m) => ({ role: m.role, text: m.text }));

      // Optimistically run deterministic UI actions immediately so navigation/filtering feels instant
      const immediateActions = detectDeterministicAgentActions(trimmed);
      if (immediateActions.length > 0) {
        executeAgentActions(immediateActions);
      }

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setIsLoading(true);

      try {
        const response = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: historyPayload,
            mode: modelMode,
            language,
            currentPage: activePage,
            currentTheme: theme,
          }),
        });

        const data = await response.json();
        const replyText =
          data?.reply || buildCuratedGuideFallback(trimmed, language, { currentPage: activePage, currentTheme: theme });
        const suggestedPages: SuggestedPageId[] =
          Array.isArray(data?.suggestedPages) && data.suggestedPages.length > 0
            ? data.suggestedPages
            : detectSuggestedPages(trimmed, replyText);
        const rawServerActions = data?.agentActions || data?.actions;
        const serverActions: AgentAction[] =
          Array.isArray(rawServerActions) && rawServerActions.length > 0
            ? rawServerActions
            : [];

        const immediateLabels = new Set(immediateActions.map((a) => `${a.type}:${a.label}`));
        const newServerActions = serverActions.filter(
          (a) => !immediateLabels.has(`${a.type}:${a.label}`) && !immediateActions.some((ia) => ia.type === a.type)
        );

        if (newServerActions.length > 0) {
          executeAgentActions(newServerActions);
        }

        const finalActions = serverActions.length > 0 ? serverActions : immediateActions;

        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: replyText,
            suggestedPages,
            executedActions: finalActions,
            modelUsed: data?.modelUsed || data?.model,
          },
        ]);

        // Speak AI response if voice narration is enabled and tour isn't overriding
        if (isVoiceEnabled && !finalActions.some((a) => a.type === 'start_tour')) {
          speakText(replyText, language);
        }
      } catch {
        const fallbackText = buildCuratedGuideFallback(trimmed, language, {
          currentPage: activePage,
          currentTheme: theme,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: fallbackText,
            suggestedPages: detectSuggestedPages(trimmed, fallbackText),
            executedActions: immediateActions,
          },
        ]);

        if (isVoiceEnabled && !immediateActions.some((a) => a.type === 'start_tour')) {
          speakText(fallbackText, language);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      isLoading,
      stopSpeaking,
      messages,
      modelMode,
      language,
      activePage,
      theme,
      executeAgentActions,
      isVoiceEnabled,
      speakText,
    ]
  );

  // Speech-to-Text (Microphone) Toggle Handler
  const handleToggleListening = useCallback(() => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    stopSpeaking();

    try {
      const recognition = new SpeechRec();
      recognitionRef.current = recognition;
      recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalTranscript = '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPiece;
          } else {
            interim += transcriptPiece;
          }
        }
        setInput((finalTranscript || interim).trim());
      };

      recognition.onend = () => {
        setIsListening(false);
        if (finalTranscript.trim()) {
          setIsOpen(true);
          sendMessage(finalTranscript.trim());
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  }, [isListening, language, stopSpeaking, sendMessage]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleAskContextualQuestion = (questionText: string) => {
    if (
      questionText.toLowerCase().includes('quote') ||
      questionText.includes('কোটেশন')
    ) {
      setTourStepIndex(null);
      triggerGiKPiKProjectBrief('web-app');
      return;
    }
    setIsTourAutoPlay(false);
    dockToCorner();
    setIsOpen(true);
    sendMessage(questionText);
  };

  const handleCloseChat = useCallback(() => {
    setIsOpen(false);
    stopSpeaking();
  }, [stopSpeaking]);

  const handleResetChat = useCallback(() => {
    stopSpeaking();
    setMessages([getInitialWelcomeMessage(language)]);
    setInput('');
  }, [getInitialWelcomeMessage, language, stopSpeaking]);

  const handleDismissBot = useCallback(() => {
    setIsOpen(false);
    setTourStepIndex(null);
    setIsTourAutoPlay(false);
    stopSpeaking();
    dismissBot();
  }, [dismissBot, stopSpeaking]);

  const handleBotButtonClick = () => {
    triggerClickReaction(() => {
      setIsTourAutoPlay(false);
      if (isDismissed) {
        wakeUpBot();
        dockToCorner();
        setIsOpen(true);
        return;
      }
      if (clickedOption && !isOpen) {
        dockToCorner();
        setIsOpen(true);
      } else {
        setIsOpen((prev) => {
          const next = !prev;
          if (!next) {
            stopSpeaking();
          }
          return next;
        });
      }
    });
  };

  // Close chat or dismiss bot on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isOpen) {
          handleCloseChat();
        } else if (tourStepIndex !== null || clickedOption || showGreeting) {
          handleDismissBot();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, tourStepIndex, clickedOption, showGreeting, handleCloseChat, handleDismissBot]);

  const activeTourStep =
    tourStepIndex !== null ? INTERACTIVE_TOUR_STEPS[tourStepIndex] : null;

  // Determine simple thought bubble text when docked — completely suppressed if user crossed/dismissed the bot
  const simpleBubbleText = isDismissed
    ? null
    : contextualPrompt ||
      (isListening
        ? language === 'bn'
          ? 'শুনছি... আপনার প্রশ্ন বলুন!'
          : 'Listening... Speak now!'
        : showGreeting
          ? language === 'bn'
            ? 'হ্যালো! আমি TohaBot — যেকোনো সাহায্যের জন্য ক্লিক করুন!'
            : 'Hi! Need help exploring or a GiKPiK quote?'
          : null);

  // Whether the bot is currently visiting a tour stop on screen (disabled when dismissed)
  const isVisitingOption = Boolean(!isDismissed && clickedOption && !isOpen);
  const targetLeft =
    isVisitingOption && clickedOption ? clickedOption.botX : dockPos.x;
  const targetTop =
    isVisitingOption && clickedOption ? clickedOption.botY : dockPos.y;

  const botLeft = isOpen ? dockPos.x : targetLeft;
  const botTop = isOpen ? dockPos.y : targetTop;

  return (
    <div data-ai-bot-root="true">
      {/* 1. Interactive 6-Step Guided Tour HUD (top-center floating controller with Auto-Play, Voice & GiKPiK Quote CTA) */}
      <AnimatePresence>
        {activeTourStep && tourStepIndex !== null && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl rounded-2xl bg-[#191614]/95 text-[#FBF7F0] border-2 border-[#84CC16]/65 shadow-2xl p-3.5 sm:p-4 backdrop-blur-md"
          >
            {/* Progress Bar */}
            <div className="w-full h-1 rounded-full bg-[#2E2720] mb-3 overflow-hidden">
              <motion.div
                className="h-full bg-[#84CC16]"
                initial={{ width: 0 }}
                animate={{
                  width: `${((tourStepIndex + 1) / INTERACTIVE_TOUR_STEPS.length) * 100}%`,
                }}
                transition={{ duration: 0.35 }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#84CC16] text-[#141A08] text-[10px] font-extrabold uppercase tracking-wider">
                  <Compass className="w-3 h-3" />
                  <span>{activeTourStep.title[language]}</span>
                </span>
                <span className="text-[10.5px] px-2 py-0.5 rounded-md bg-[#252E18] text-[#BEF264] border border-[#84CC16]/30 font-bold">
                  {activeTourStep.clientValueBadge[language]}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Auto-Play Pause/Resume */}
                <button
                  type="button"
                  onClick={() => setIsTourAutoPlay((prev) => !prev)}
                  title={
                    isTourAutoPlay
                      ? language === 'bn'
                        ? 'অটো-প্লে বিরতি দিন'
                        : 'Pause auto-advance'
                      : language === 'bn'
                        ? 'অটো-প্লে চালু করুন'
                        : 'Resume auto-advance'
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                    isTourAutoPlay
                      ? 'bg-[#84CC16]/20 text-[#BEF264] border border-[#84CC16]/40'
                      : 'bg-[#2A241E] text-[#C8BEB3]'
                  }`}
                >
                  {isTourAutoPlay ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                  <span>
                    {isTourAutoPlay
                      ? language === 'bn'
                        ? 'অটো'
                        : 'Auto'
                      : language === 'bn'
                        ? 'পজড'
                        : 'Paused'}
                  </span>
                </button>

                {/* Voice Narration Mute/Unmute */}
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={isVoiceEnabled ? 'Mute tour voice' : 'Unmute tour voice'}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                    isVoiceEnabled
                      ? 'bg-[#84CC16]/20 text-[#BEF264] border border-[#84CC16]/40'
                      : 'bg-[#2A241E] text-[#9E9489]'
                  }`}
                >
                  {isVoiceEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Exit Tour */}
                <button
                  type="button"
                  onClick={handleDismissBot}
                  aria-label="Exit guided tour"
                  className="w-7 h-7 rounded-full bg-[#2A241E] hover:bg-[#3A322A] text-[#D8CFC4] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs text-[#E6DDD2] leading-relaxed mb-3">
              {activeTourStep.narration[language]}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#2E2720]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={tourStepIndex === 0}
                  onClick={() => {
                    setIsTourAutoPlay(false);
                    goToTourStep(tourStepIndex - 1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A241E] hover:bg-[#383028] text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'পূর্ববর্তী' : 'Prev'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => goToTourStep(tourStepIndex + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#84CC16] hover:bg-[#A3E635] text-[#141A08] text-xs font-extrabold cursor-pointer"
                >
                  <span>
                    {tourStepIndex === INTERACTIVE_TOUR_STEPS.length - 1
                      ? language === 'bn'
                        ? 'ট্যুর শেষ করুন'
                        : 'Finish Tour'
                      : language === 'bn'
                        ? 'পরবর্তী ধাপ'
                        : 'Next Step'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {activeTourStep.highlightAction && (
                  <button
                    type="button"
                    onClick={() =>
                      executeAgentActions([activeTourStep.highlightAction!.action])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#252E18] border border-[#84CC16]/45 text-[#BEF264] text-[11px] font-bold hover:bg-[#313D20] cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{activeTourStep.highlightAction.label[language]}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setTourStepIndex(null);
                    triggerGiKPiKProjectBrief('web-app');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D89D70] hover:bg-[#E5B087] text-[#171512] text-[11px] font-extrabold cursor-pointer"
                >
                  <Building2 className="w-3 h-3" />
                  <span>
                    {language === 'bn'
                      ? 'GiKPiK প্রজেক্ট শুরু করুন'
                      : 'Book GiKPiK Consultation'}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Dedicated Fixed Container for Compact Premium Chat Interface (always anchored cleanly in bottom-right above bot) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed bottom-24 right-4 sm:bottom-26 sm:right-6 z-50 flex flex-col items-end">
            <BotChat
              messages={messages}
              input={input}
              onInputChange={setInput}
              onSubmit={handleFormSubmit}
              onSendMessage={sendMessage}
              onClose={handleCloseChat}
              onResetChat={handleResetChat}
              isLoading={isLoading}
              modelMode={modelMode}
              onSelectModelMode={setModelMode}
              language={language}
              theme={theme}
              activePage={activePage}
              onStartTour={startGuidedTour}
              onQuickFilter={(category, tag, label) =>
                executeAgentActions([
                  {
                    type: 'filter_projects',
                    category,
                    tag,
                    searchQuery: '',
                    label,
                  },
                ])
              }
              onToggleTheme={() =>
                executeAgentActions([
                  {
                    type: 'set_theme',
                    theme: 'toggle',
                    label: 'Toggled Theme Mode',
                  },
                ])
              }
              onToggleLanguage={() =>
                executeAgentActions([
                  {
                    type: 'set_language',
                    language: 'toggle',
                    label: 'Switched Language',
                  },
                ])
              }
              onNavigatePage={(pageId) => onNavigate(pageId)}
              onSelectGiKPiKBrief={(pkgId) => {
                setIsOpen(false);
                triggerGiKPiKProjectBrief(pkgId);
              }}
              isVoiceEnabled={isVoiceEnabled}
              onToggleVoice={handleToggleVoice}
              isSpeaking={isSpeaking}
              isListening={isListening}
              onToggleListening={handleToggleListening}
              voiceSupported={voiceSupported}
              pointer={pointer}
              isBlinking={isBlinking}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
        )}
      </AnimatePresence>

      {/* 3. Floating Bot Character + Cloud Thought Bubble — Dynamically glides to hovered option / tour stop OR docks in bottom-right corner */}
      <motion.div
        initial={false}
        animate={{
          left: botLeft,
          top: botTop,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                type: 'spring',
                stiffness: 175,
                damping: 22,
                mass: 0.85,
              }
        }
        style={{
          position: 'fixed',
          zIndex: 50,
        }}
        className="fixed z-50 flex flex-col items-center"
      >

        {/* Cloud Thought Bubble + Animated Bot Character */}
        <div
          className={`relative flex flex-col ${
            isVisitingOption && clickedOption?.bubbleAlign === 'left'
              ? 'items-start'
              : 'items-end'
          }`}
        >
          {/* A. Contextual Option Questions Cloud Popover (when the bot visits a hovered option or tour stop!) */}
          <AnimatePresence mode="wait">
            {isVisitingOption && clickedOption && (
              <motion.div
                key={`option-popover-${clickedOption.timestamp}`}
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.92 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute bottom-full mb-1.5 w-68 sm:w-76 z-50 flex flex-col ${
                  clickedOption.bubbleAlign === 'right' ? 'right-0 items-end' : 'left-0 items-start'
                }`}
              >
                <div className="w-full rounded-2xl bg-white dark:bg-[#1E1A16] text-[#171512] dark:text-[#F5EFE6] border-2 border-[#84CC16]/70 shadow-[0_14px_34px_-6px_rgba(23,21,18,0.28)] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse shrink-0" />
                      <span className="text-[11px] font-extrabold text-[#171512] dark:text-[#BEF264] truncate">
                        {clickedOption.headline}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={dockToCorner}
                        title={
                          language === 'bn'
                            ? 'কর্নারে ফিরিয়ে নিন'
                            : 'Dock bot back to corner'
                        }
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#F3ECE1] dark:bg-[#2A241E] hover:bg-[#E5DDD0] text-[9.5px] font-bold text-[#5C554E] dark:text-[#C8BEB3] cursor-pointer"
                      >
                        <CornerRightDown className="w-2.5 h-2.5" />
                        <span>{language === 'bn' ? 'ডক' : 'Dock'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDismissBot}
                        aria-label="Dismiss option suggestions"
                        className="w-5 h-5 rounded-full hover:bg-[#EFE7DA] dark:hover:bg-[#2A241E] text-[#7A7269] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Related Questions List */}
                  <div className="space-y-1.5">
                    {clickedOption.questions.map((qText, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleAskContextualQuestion(qText)}
                        className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#F6F1E8] dark:bg-[#27221D] hover:bg-[#84CC16] dark:hover:bg-[#84CC16] text-[#2B2621] dark:text-[#E6DDD2] hover:text-[#141A08] dark:hover:text-[#141A08] border border-[#E5DDD0] dark:border-[#362E26] text-[11px] font-bold transition-colors cursor-pointer group"
                      >
                        <span className="line-clamp-2 leading-snug">{qText}</span>
                        <ArrowRight className="w-3 h-3 shrink-0 opacity-65 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>

                  {/* Quick Voice + Custom Question Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E5DDD0] dark:border-[#2E2721]">
                    <button
                      type="button"
                      onClick={() => {
                        dockToCorner();
                        setIsOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#4D7C0F] dark:text-[#A3E635] hover:underline cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3 h-3" />
                      <span>
                        {language === 'bn' ? 'চ্যাট খুলুন' : 'Ask in chat'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1">
                      {voiceSupported && (
                        <button
                          type="button"
                          onClick={handleToggleListening}
                          title={
                            language === 'bn'
                              ? 'ভয়েস দিয়ে জিজ্ঞাসা করুন'
                              : 'Speak your question'
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                            isListening
                              ? 'bg-[#0284C7] text-white animate-pulse'
                              : 'bg-[#F3ECE1] dark:bg-[#2A241E] text-[#3E3933] dark:text-[#D6CCC0] hover:bg-[#84CC16] hover:text-[#141A08]'
                          }`}
                        >
                          {isListening ? (
                            <MicOff className="w-2.5 h-2.5" />
                          ) : (
                            <Mic className="w-2.5 h-2.5" />
                          )}
                          <span>{language === 'bn' ? 'ভয়েস' : 'Voice'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={startGuidedTour}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#84CC16]/20 hover:bg-[#84CC16] text-[#3F6212] dark:text-[#BEF264] hover:text-[#141A08] text-[10px] font-extrabold cursor-pointer transition-colors"
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>{language === 'bn' ? 'ট্যুর' : 'Tour'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Trailing thought circles leading down to the bot's antenna */}
                <div
                  className={`flex flex-col ${
                    clickedOption.bubbleAlign === 'right' ? 'items-end pr-6' : 'items-start pl-6'
                  } -mt-0.5 space-y-0.5 pointer-events-none`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white dark:bg-[#1E1A16] border-2 border-[#84CC16]/70 shadow-xs" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-[#1E1A16] border border-[#84CC16]/70 mx-1.5" />
                </div>
              </motion.div>
            )}

            {/* B. Default Compact Cloud Greeting Bubble with One-Click Tour & Voice Triggers */}
            {!isOpen && !isVisitingOption && simpleBubbleText && (
              <motion.div
                key="simple-greeting-bubble"
                initial={{ opacity: 0, y: 10, scale: 0.88 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-full right-0 mb-1.5 flex flex-col items-end select-none"
              >
                <div className="relative flex flex-col gap-1.5 px-3.5 py-2.5 rounded-[20px] bg-white dark:bg-[#FBF7F0] text-[#171512] border-2 border-[#84CC16]/60 shadow-[0_10px_26px_-4px_rgba(23,21,18,0.22)]">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleBotButtonClick}
                      className="text-[11px] font-extrabold tracking-tight text-[#171512] whitespace-nowrap cursor-pointer"
                    >
                      {simpleBubbleText}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDismissBot();
                      }}
                      aria-label="Dismiss bot popup"
                      title="Dismiss — won't appear again until you click the bot"
                      className="text-[#8C8277] hover:text-[#171512] p-0.5 rounded-full hover:bg-black/5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quick Dock Action Pills: Start 60s Voice Tour + Mic + GiKPiK Quote */}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={startGuidedTour}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#84CC16] hover:bg-[#A3E635] text-[#141A08] text-[10px] font-extrabold transition-colors cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>
                        {language === 'bn' ? '৬০ সেকেন্ড ট্যুর' : '60s Voice Tour'}
                      </span>
                    </button>

                    {voiceSupported && (
                      <button
                        type="button"
                        onClick={handleToggleListening}
                        title={
                          language === 'bn'
                            ? 'মাইক্রোফোনে কথা বলুন'
                            : 'Speak to TohaBot'
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors cursor-pointer ${
                          isListening
                            ? 'bg-[#0284C7] text-white animate-pulse'
                            : 'bg-[#191614] text-[#FBF7F0] hover:bg-[#2E2720]'
                        }`}
                      >
                        {isListening ? (
                          <MicOff className="w-2.5 h-2.5" />
                        ) : (
                          <Mic className="w-2.5 h-2.5" />
                        )}
                        <span>{language === 'bn' ? 'কথা বলুন' : 'Voice'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => triggerGiKPiKProjectBrief('web-app')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFE6D8] hover:bg-[#D89D70] text-[#171512] text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      <Building2 className="w-2.5 h-2.5 text-[#6E452F]" />
                      <span>{language === 'bn' ? 'GiKPiK কোট' : 'GiKPiK Quote'}</span>
                    </button>
                  </div>
                </div>

                {/* Trailing thought circles */}
                <div className="flex flex-col items-end pr-6 -mt-0.5 space-y-0.5 pointer-events-none">
                  <span className="w-2.5 h-2.5 rounded-full bg-white dark:bg-[#FBF7F0] border border-[#84CC16]/60 shadow-xs" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-[#FBF7F0] border border-[#84CC16]/60 mr-1.5" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Accessible Bot Trigger Button */}
          <button
            ref={botRef}
            type="button"
            onClick={handleBotButtonClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsHovered(true)}
            onBlur={() => setIsHovered(false)}
            aria-expanded={isOpen}
            aria-label={
              isOpen
                ? 'Close TohaBot AI Assistant'
                : 'Open TohaBot Interactive AI Assistant'
            }
            className="group relative rounded-full p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16] cursor-pointer"
          >
            <BotCharacter
              pointer={pointer}
              isBlinking={isBlinking}
              isHovered={isHovered}
              isClicking={isClicking}
              isThinking={isLoading}
              isSpeaking={isSpeaking}
              isListening={isListening}
              isPointingLeft={isPointingLeft}
              isPointingRight={isPointingRight}
              prefersReducedMotion={prefersReducedMotion}
              size="lg"
              primaryColor={primaryColor}
              animationSpeed={animationSpeed}
            />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
