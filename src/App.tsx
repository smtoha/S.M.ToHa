/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion, Variants } from 'motion/react';
import { LanguageProvider } from './context/language-context';
import { SiteHeader } from './components/site-header';
import { ScrollProgressBar } from './components/scroll-progress-bar';
import { HeroSection } from './components/hero-section';
import { ProjectGrid } from './components/project-grid';
import { BentoMiddleRow } from './components/bento-middle-row';
import { ConversionStudioSection } from './components/conversion-studio-section';
import { TestimonialsShowcaseSection } from './components/testimonials-showcase-section';
import { ResumeStudioSection } from './components/resume-studio-section';
import { LowerSplitRow } from './components/lower-split-row';
import { ContactFooter } from './components/contact-footer';
import { FloatingContactButton } from './components/floating-contact-button';
import { CursorGlow } from './components/cursor-glow';
import { OfflineIndicator } from './components/pwa-install-banner';
import { AIBot } from './components/AIBot/AIBot';
import { AboutPage } from './pages/about-page';
import { ProjectsPage, AgentProjectFilterCommand } from './pages/projects-page';
import { ExperiencePage } from './pages/experience-page';
import { ResearchPage } from './pages/research-page';
import { ContactPage } from './pages/contact-page';
import { AdminPage } from './pages/admin-page';
import { StickIntro } from './components/stick-intro';
import { NetworkSkeletonView, useNetworkSkeleton } from './components/network-skeleton-view';
import { trackPortfolioEvent } from './lib/analytics-store';
import { Theme2Site } from './theme2/Theme2Site';

export type PageId =
  | 'home'
  | 'about'
  | 'projects'
  | 'experience'
  | 'research'
  | 'resume'
  | 'contact'
  | 'admin';
const VALID_PAGES: PageId[] = [
  'home',
  'about',
  'projects',
  'experience',
  'research',
  'resume',
  'contact',
  'admin',
];
const THEME_STORAGE_KEY = 'sm-toha-portfolio-theme';

export type ThemeMode = 'light' | 'dark';

/** Which overall design is shown: the original one or the black and violet Theme 2. */
export type SiteStyle = 'theme1' | 'theme2';
const SITE_STYLE_STORAGE_KEY = 'sm-toha-portfolio-style';

function readInitialSiteStyle(): SiteStyle {
  if (typeof window === 'undefined') return 'theme1';
  const fromUrl = new URLSearchParams(window.location.search).get('theme');
  if (fromUrl === '2') return 'theme2';
  if (fromUrl === '1') return 'theme1';
  try {
    const saved = window.localStorage.getItem(SITE_STYLE_STORAGE_KEY);
    if (saved === 'theme1' || saved === 'theme2') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'theme1';
}

function parsePageFromLocation(): PageId {
  if (typeof window === 'undefined') return 'home';
  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_PAGES.includes(rawPath as PageId)) {
    return rawPath as PageId;
  }
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() => parsePageFromLocation());
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [projectFilterCommand, setProjectFilterCommand] =
    useState<AgentProjectFilterCommand | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });
  const [siteStyle, setSiteStyle] = useState<SiteStyle>(() => readInitialSiteStyle());
  const prefersReducedMotion = useReducedMotion();
  const networkStatus = useNetworkSkeleton(activePage);

  useEffect(() => {
    try {
      window.localStorage.setItem(SITE_STYLE_STORAGE_KEY, siteStyle);
    } catch {
      // Ignore storage errors
    }
  }, [siteStyle]);

  const switchSiteStyle = useCallback((next: SiteStyle) => {
    setSiteStyle(next);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (siteStyle === 'theme2' && activePage !== 'admin') return;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme, siteStyle, activePage]);

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(parsePageFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (activePage === 'admin') return;
    trackPortfolioEvent({
      type: 'page_view',
      targetId: activePage,
      label: `Viewed ${activePage} page`,
    });
  }, [activePage]);

  const navigateToPage = useCallback((sectionId: string) => {
    const nextPage: PageId = VALID_PAGES.includes(sectionId as PageId)
      ? (sectionId as PageId)
      : 'home';
    setActivePage((prev) => {
      if (prev !== nextPage) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return nextPage;
    });
    const targetPath = nextPage === 'home' ? '/' : `/${nextPage}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page: nextPage }, '', targetPath);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigateToPage(activePage === 'admin' ? 'home' : 'admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePage, navigateToPage]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleSetTheme = useCallback(
    (target: 'light' | 'dark' | 'toggle') => {
      if (target === 'toggle') {
        toggleTheme();
      } else {
        setTheme(target);
      }
    },
    [toggleTheme]
  );

  const handleOpenContact = useCallback(() => {
    setContactModalOpen(true);
  }, []);

  const handleCloseContact = useCallback(() => {
    setContactModalOpen(false);
  }, []);

  const handleViewWork = useCallback(() => {
    navigateToPage('projects');
  }, [navigateToPage]);

  const pageTransitionVariants: Variants = {
    initial: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 14,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.32,
        ease: [0.16, 1, 0.3, 1],
        staggerChildren: prefersReducedMotion ? 0 : 0.14,
        delayChildren: prefersReducedMotion ? 0 : 0.04,
      },
    },
    exit: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : -10,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.2,
        ease: [0.4, 0, 1, 1],
      },
    },
  };

  const sectionItemVariants: Variants = {
    initial: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 20,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.55,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  if (siteStyle === 'theme2' && activePage !== 'admin') {
    return (
      <LanguageProvider>
        <StickIntro accent="#7C4DFF" />
        <Theme2Site
          onSwitchToClassic={() => switchSiteStyle('theme1')}
          onOpenAdmin={() => navigateToPage('admin')}
        />
      </LanguageProvider>
    );
  }

  return (
    <LanguageProvider>
      <StickIntro accent="#D89D70" />
      <div className="min-h-screen flex flex-col bg-[#F5EFE6] dark:bg-[#12100E] text-[#171512] dark:text-[#F5EFE6] transition-colors duration-200">
        <OfflineIndicator />
        <CursorGlow />
        <ScrollProgressBar />
        <SiteHeader
          activeSection={activePage}
          onNavigate={navigateToPage}
          onOpenContact={handleOpenContact}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSwitchToTheme2={() => switchSiteStyle('theme2')}
        />

        {networkStatus.showSkeleton ? (
          <main className="flex-1">
            <NetworkSkeletonView activePage={activePage} networkStatus={networkStatus} />
          </main>
        ) : (
          <AnimatePresence mode="wait">
            <motion.main
              key={activePage}
              className="flex-1"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {activePage === 'home' && (
                <>
                  <motion.div variants={sectionItemVariants}>
                    <HeroSection
                      onViewWork={handleViewWork}
                      onOpenContact={handleOpenContact}
                      onOpenResume={() => navigateToPage('resume')}
                      theme={theme}
                    />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <ProjectGrid />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <BentoMiddleRow />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <ConversionStudioSection onOpenContactModal={handleOpenContact} />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <TestimonialsShowcaseSection />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <ResumeStudioSection />
                  </motion.div>

                  <motion.div variants={sectionItemVariants}>
                    <LowerSplitRow />
                  </motion.div>
                </>
              )}

              {activePage === 'about' && (
                <AboutPage onNavigate={navigateToPage} theme={theme} />
              )}
              {activePage === 'projects' && (
                <ProjectsPage
                  onNavigate={navigateToPage}
                  agentFilterCommand={projectFilterCommand}
                />
              )}
              {activePage === 'experience' && (
                <ExperiencePage onNavigate={navigateToPage} />
              )}
              {activePage === 'research' && (
                <ResearchPage onNavigate={navigateToPage} />
              )}
              {activePage === 'resume' && (
                <ResumeStudioSection
                  isStandalonePage
                  onBackHome={() => navigateToPage('home')}
                />
              )}
              {activePage === 'contact' && (
                <ContactPage onNavigate={navigateToPage} />
              )}
              {activePage === 'admin' && (
                <AdminPage onNavigate={navigateToPage} />
              )}
            </motion.main>
          </AnimatePresence>
        )}

        {activePage !== 'admin' && (
          <AIBot
            activePage={activePage}
            theme={theme}
            onNavigate={navigateToPage}
            onOpenContact={handleOpenContact}
            onSetTheme={handleSetTheme}
            onProjectFilter={setProjectFilterCommand}
          />
        )}

        <FloatingContactButton
          onOpenContact={handleOpenContact}
          isModalOpen={contactModalOpen}
        />

        <ContactFooter
          isModalOpen={contactModalOpen}
          onOpenModal={handleOpenContact}
          onCloseModal={handleCloseContact}
          onOpenAdmin={() => navigateToPage('admin')}
          onOpenResume={() => navigateToPage('resume')}
        />
      </div>
    </LanguageProvider>
  );
}


