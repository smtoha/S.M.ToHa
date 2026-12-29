import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, Languages, SlidersHorizontal, Palette } from 'lucide-react';
import { siteMetadata } from '../lib/site-data';
import { ThemeMode } from '../App';
import { useLanguage } from '../context/language-context';
import { BrandLogo } from './brand-logo';
import { PWAInstallButton } from './pwa-install-banner';

interface SiteHeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenContact: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  /** Switches the whole site to the black and violet Theme 2. */
  onSwitchToTheme2?: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeSection,
  onNavigate,
  onOpenContact,
  theme,
  onToggleTheme,
  onSwitchToTheme2,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pointerRatio, setPointerRatio] = useState({ x: 0.5, y: 0.5, active: false });
  const { language, toggleLanguage, t } = useLanguage();

  const navItems = [
    { id: 'home', label: t.nav.home, href: '/' },
    { id: 'about', label: t.nav.about, href: '/about' },
    { id: 'projects', label: t.nav.projects, href: '/projects' },
    { id: 'experience', label: t.nav.experience, href: '/experience' },
    { id: 'research', label: t.nav.research, href: '/research' },
    { id: 'resume', label: language === 'bn' ? 'রিজিউমি' : 'Resume', href: '/resume' },
    { id: 'contact', label: t.nav.contact, href: '/contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPointerRatio({ x, y, active: true });
  };

  const handleHeaderMouseLeave = () => {
    setPointerRatio((prev) => ({ ...prev, active: false }));
  };

  const parallaxOffsetX = (pointerRatio.x - 0.5) * 18;
  const parallaxOffsetY = (pointerRatio.y - 0.5) * 6;

  return (
    <header
      onMouseMove={handleHeaderMouseMove}
      onMouseLeave={handleHeaderMouseLeave}
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FBF7F0]/92 dark:bg-[#1B1815]/92 backdrop-blur-md border-b border-[#E5DDD0] dark:border-[#2C2621] shadow-2xs'
          : 'bg-[#FBF7F0]/86 dark:bg-[#1B1815]/86 backdrop-blur-xs border-b border-[#E8E0D4] dark:border-[#28231E]'
      }`}
    >
      {/* Animated Architectural Header Background Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 overflow-hidden select-none"
      >
        {/* Subtle Architectural Micro-Dot Matrix */}
        <div
          className="absolute inset-0 opacity-[0.22] dark:opacity-[0.16] transition-transform duration-300 ease-out"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'radial-gradient(rgba(216, 157, 112, 0.42) 1px, transparent 1px)'
                : 'radial-gradient(rgba(110, 69, 47, 0.32) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            transform: `translate3d(${parallaxOffsetX * -0.35}px, ${parallaxOffsetY * -0.35}px, 0)`,
          }}
        />

        {/* Ambient Drifting Copper & Lime Aurora Ribbons */}
        <div className="animate-header-aurora absolute -top-10 left-[8%] w-72 h-28 rounded-full bg-gradient-to-r from-[#D89D70]/22 via-[#B86B35]/14 to-transparent dark:from-[#D89D70]/18 dark:via-[#6E452F]/20 dark:to-transparent blur-2xl" />
        <div className="animate-header-aurora-reverse absolute -bottom-12 right-[12%] w-80 h-28 rounded-full bg-gradient-to-l from-[#96BF48]/16 via-[#D89D70]/15 to-transparent dark:from-[#96BF48]/14 dark:via-[#D89D70]/12 dark:to-transparent blur-2xl" />

        {/* Interactive Cursor-Following Radial Spotlight */}
        <div
          className="absolute -top-12 w-64 h-36 rounded-full blur-2xl transition-opacity duration-300"
          style={{
             opacity: pointerRatio.active ? 1 : 0,
            transform: `translate3d(calc(${pointerRatio.x * 100}vw - 128px), ${
              pointerRatio.y * 16
            }px, 0)`,
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(216, 157, 112, 0.18) 0%, rgba(150, 191, 72, 0.06) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(184, 107, 53, 0.14) 0%, rgba(150, 191, 72, 0.06) 55%, transparent 75%)',
          }}
        />

        {/* Animated SVG Circuit Trajectories & Constellation Nodes */}
        <svg
          className="absolute inset-0 w-full h-full opacity-75 dark:opacity-85 transition-transform duration-300 ease-out"
          viewBox="0 0 1440 56"
          fill="none"
          preserveAspectRatio="none"
          style={{
            transform: `translate3d(${parallaxOffsetX * 0.45}px, ${parallaxOffsetY * 0.35}px, 0)`,
          }}
        >
          <defs>
            <linearGradient id="headerTraceCopper" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B86B35" stopOpacity="0" />
              <stop offset="25%" stopColor="#B86B35" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#D89D70" stopOpacity="0.45" />
              <stop offset="85%" stopColor="#96BF48" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#96BF48" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="headerPulseBeam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D89D70" stopOpacity="0" />
              <stop offset="50%" stopColor="#D89D70" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#96BF48" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Static subtle architectural baseline */}
          <path
            d="M 0 42 C 260 42, 310 14, 540 14 C 770 14, 860 44, 1120 44 C 1270 44, 1340 22, 1440 22"
            stroke="url(#headerTraceCopper)"
            strokeWidth="1"
          />
          <path
            d="M 0 16 C 210 16, 360 38, 640 38 C 920 38, 1040 16, 1280 16 C 1360 16, 1400 30, 1440 30"
            stroke="url(#headerTraceCopper)"
            strokeWidth="0.85"
            strokeDasharray="3 6"
          />

          {/* Flowing high-craft data pulse streams */}
          <path
            d="M 0 42 C 260 42, 310 14, 540 14 C 770 14, 860 44, 1120 44 C 1270 44, 1340 22, 1440 22"
            stroke="url(#headerPulseBeam)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="90 390"
            className="animate-header-circuit"
          />
          <path
            d="M 0 16 C 210 16, 360 38, 640 38 C 920 38, 1040 16, 1280 16 C 1360 16, 1400 30, 1440 30"
            stroke="url(#headerPulseBeam)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="70 410"
            className="animate-header-circuit-reverse"
          />

          {/* Architectural constellation vertices */}
          <circle cx="285" cy="28" r="2" className="fill-[#B86B35]/45 dark:fill-[#D89D70]/55" />
          <circle cx="540" cy="14" r="2.2" className="fill-[#96BF48]/60 dark:fill-[#96BF48]/70" />
          <circle cx="640" cy="38" r="1.8" className="fill-[#B86B35]/40 dark:fill-[#D89D70]/50" />
          <circle cx="965" cy="29" r="2" className="fill-[#D89D70]/55 dark:fill-[#D89D70]/65" />
          <circle cx="1120" cy="44" r="2.2" className="fill-[#96BF48]/55 dark:fill-[#96BF48]/65" />
        </svg>

        {/* Bottom luminous hairline shimmer */}
        <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#D89D70]/45 to-transparent dark:via-[#D89D70]/35" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-3 min-[400px]:px-4 sm:px-8 h-14 flex items-center justify-between gap-2 min-[400px]:gap-3 sm:gap-6">
        {/* Zone 1: Professional Geometric Brand Logo & Wordmark */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, 'home')}
          aria-label="S.M. Toha Home"
          className="whitespace-nowrap shrink-0 flex items-center focus:outline-none"
        >
          <BrandLogo size="md" showWordmark />
        </a>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-[#4A443E] dark:text-[#B8AFA4]"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative py-3 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#171512] dark:text-[#F5EFE6] font-bold'
                    : 'text-[#5A534A] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-1.5 left-0 right-0 h-[2px] bg-[#B86B35] dark:bg-[#D89D70] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Availability Action, Language Switcher & Theme Toggle */}
        <div className="flex items-center gap-1 min-[400px]:gap-1.5 sm:gap-2 shrink-0">
          {siteMetadata.availableForOpportunities && (
            <button
              type="button"
              onClick={onOpenContact}
              className="hidden 2xl:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FBF7F0] dark:bg-[#25201C] border border-[#E2D9C8] dark:border-[#362E28] text-[11.5px] font-medium text-[#2B2621] dark:text-[#EDE4D8] hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-colors whitespace-nowrap shrink-0 shadow-2xs cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#438A60]" aria-hidden="true" />
              <span>{t.nav.available}</span>
            </button>
          )}

          <PWAInstallButton variant="header" />

          {/* Language Switcher (EN / বাংলা) */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={
              language === 'en' ? 'Switch language to Bangla' : 'Switch language to English'
            }
            title={
              language === 'en' ? 'Switch language to Bangla (বাংলা)' : 'Switch language to English (EN)'
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#26211D] border border-[#E0D6C7] dark:border-[#383029] text-[11px] font-bold text-[#171512] dark:text-[#F5EFE6] hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Languages className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70] shrink-0" />
            <span
              className={
                language === 'en'
                  ? 'text-[#171512] dark:text-[#F5EFE6]'
                  : 'hidden sm:inline text-[#8C8277] dark:text-[#7D746B] font-medium'
              }
            >
              EN
            </span>
            <span className="hidden sm:inline text-[#C8BCA9] dark:text-[#443B34]" aria-hidden="true">
              /
            </span>
            <span
              className={
                language === 'bn'
                  ? 'text-[#6E452F] dark:text-[#D89D70]'
                  : 'hidden sm:inline text-[#8C8277] dark:text-[#7D746B] font-medium'
              }
            >
              বাংলা
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate(activeSection === 'admin' ? 'home' : 'admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Open Admin Panel"
            title="Admin Panel — Edit any portfolio item"
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
              activeSection === 'admin'
                ? 'bg-[#6E452F] dark:bg-[#D89D70] border-[#6E452F] dark:border-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                : 'bg-[#F4EEE5] dark:bg-[#26211D] border-[#E0D6C7] dark:border-[#383029] text-[#171512] dark:text-[#F5EFE6] hover:border-[#BD875D] dark:hover:border-[#D89D70]'
            }`}
          >
            <SlidersHorizontal
              className={`w-3.5 h-3.5 shrink-0 ${
                activeSection === 'admin'
                  ? 'text-[#FBF7F0] dark:text-[#171512]'
                  : 'text-[#6E452F] dark:text-[#D89D70]'
              }`}
            />
            <span className="hidden xl:inline">
              {language === 'bn' ? 'অ্যাডমিন' : 'Admin'}
            </span>
          </button>

          {onSwitchToTheme2 && (
            <button
              type="button"
              onClick={onSwitchToTheme2}
              aria-label="Switch to Theme 2"
              title="Switch to Theme 2"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer shrink-0 bg-[#08080A] border-[#7C4DFF] text-white hover:bg-[#7C4DFF]"
            >
              <Palette className="w-3.5 h-3.5 shrink-0 text-[#A99FF0]" />
              <span className="hidden xl:inline">{language === 'bn' ? 'থিম ২' : 'Theme 2'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-full bg-[#F4EEE5] dark:bg-[#26211D] border border-[#E0D6C7] dark:border-[#383029] text-[#171512] dark:text-[#F5EFE6] hover:border-[#BD875D] dark:hover:border-[#D89D70] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[#D89D70]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#6E452F]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 rounded-lg text-[#171512] dark:text-[#F5EFE6] hover:bg-[#EAE2D6] dark:hover:bg-[#28231E] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FBF7F0] dark:bg-[#1B1815] border-b border-[#E5DDD0] dark:border-[#2C2621] px-6 py-4 space-y-2 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  activeSection === item.id
                    ? 'bg-[#EFE7DA] dark:bg-[#2B2520] text-[#171512] dark:text-[#F5EFE6] font-bold'
                    : 'text-[#5A534A] dark:text-[#A89F94] hover:bg-[#F4EEE5] dark:hover:bg-[#241F1B]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, 'admin')}
              className={`px-3 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 ${
                activeSection === 'admin'
                  ? 'bg-[#6E452F] text-[#FBF7F0] font-bold'
                  : 'text-[#6E452F] dark:text-[#D89D70] hover:bg-[#F4EEE5] dark:hover:bg-[#241F1B]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}</span>
            </a>
          </div>
          <div className="pt-2 border-t border-[#E8E0D4] dark:border-[#2C2621] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="flex-1 py-2.5 px-4 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-semibold text-center"
            >
              {t.nav.availableMobile}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
