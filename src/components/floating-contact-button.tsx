import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Mail } from 'lucide-react';
import { useLanguage } from '../context/language-context';

interface FloatingContactButtonProps {
  onOpenContact: () => void;
  isModalOpen?: boolean;
}

export const FloatingContactButton: React.FC<FloatingContactButtonProps> = ({
  onOpenContact,
  isModalOpen = false,
}) => {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { t } = useLanguage();

  useEffect(() => {
    const checkScroll = () => {
      const heroEl = document.getElementById('home');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        // Show once the bottom of HeroSection scrolls past the sticky header
        setVisible(rect.bottom <= 56);
      } else {
        setVisible(window.scrollY > 340);
      }
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  const shouldRender = visible && !isModalOpen;

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.button
          type="button"
          onClick={onOpenContact}
          aria-label="Contact S.M. Toha"
          initial={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : 16,
            scale: prefersReducedMotion ? 1 : 0.92,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : 16,
            scale: prefersReducedMotion ? 1 : 0.92,
          }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.22,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed bottom-6 right-24 sm:bottom-8 sm:right-28 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] border border-[#BD875D]/35 dark:border-[#F5EFE6]/20 text-xs font-bold shadow-lg hover:bg-[#2E251F] dark:hover:bg-[#E5B087] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Mail className="w-3.5 h-3.5 text-[#BD875D] dark:text-[#171512] shrink-0" />
          <span>{t.footer.floatingContact}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
