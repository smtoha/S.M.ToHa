import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * GiKPiK-inspired ambient cursor spotlight (`cursor-glow`).
 * Uses a single passive pointermove listener + requestAnimationFrame
 * and GPU-accelerated translate3d transforms with zero React re-renders.
 */
export const CursorGlow: React.FC = () => {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    let rafId: number | null = null;
    let targetX = window.innerWidth * 0.7;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;

    const updatePosition = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
      }

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        rafId = window.requestAnimationFrame(updatePosition);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updatePosition);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-10 w-[480px] h-[480px] rounded-full opacity-35 dark:opacity-25 transition-opacity duration-500 hidden sm:block"
      style={{
        background:
          'radial-gradient(circle, rgba(163, 230, 53, 0.11) 0%, rgba(189, 135, 93, 0.09) 42%, rgba(0, 0, 0, 0) 72%)',
        willChange: 'transform',
      }}
    />
  );
};
