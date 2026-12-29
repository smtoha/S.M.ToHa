import React from 'react';
import { siteMetadata } from '../lib/site-data';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  lightText?: boolean;
  className?: string;
}

export const DEFAULT_BRAND_LOGO_URL = '/assets/aistudio/image_b12b8459.png';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
  lightText = false,
  className = '',
}) => {
  const logoSrc = siteMetadata.logoUrl || DEFAULT_BRAND_LOGO_URL;
  const isDefaultSmtCrest = logoSrc.includes('image_b12b8459.png');

  const dimensions =
    size === 'lg'
      ? 'w-32 h-32 sm:w-36 sm:h-36 rounded-2xl'
      : size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : 'w-11 h-10 rounded-xl';

  // For compact header/footer badges (sm/md), center the 3D "SMT" + orbital </> emblem
  // and softly vignette the bottom micro-caption so the emblem reads with razor clarity.
  const imgFramingClass =
    size === 'lg' || !isDefaultSmtCrest
      ? 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
      : 'w-full h-full object-cover scale-[1.28] translate-y-[11%] transition-transform duration-300 group-hover:scale-[1.35]';

  const wordmarkSize =
    size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : size === 'sm'
      ? 'text-xs'
      : 'text-[13px] min-[400px]:text-[15px] sm:text-base';

  return (
    <span
      className={`group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {/* Official SMT Brand Logo Emblem */}
      <span
        className={`relative inline-flex items-center justify-center ${dimensions} bg-[#110E0C] border border-[#3B3026] dark:border-[#4A3C30] shadow-xs group-hover:border-[#BD875D] dark:group-hover:border-[#D89D70] transition-all duration-200 overflow-hidden shrink-0`}
      >
        <img
          src={logoSrc}
          alt={`${siteMetadata.shortName || 'S.M. Toha'} SMT Brand Logo`}
          className={imgFramingClass}
          loading="eager"
          decoding="async"
        />
        {size !== 'lg' && isDefaultSmtCrest && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-[#110E0C] via-[#110E0C]/85 to-transparent"
          />
        )}
        {/* Subtle copper rim highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-[#D89D70]/28 group-hover:ring-[#D89D70]/60 transition-all duration-200"
        />
      </span>

      {/* Single-Line Brand Wordmark */}
      {showWordmark && (
        <span
          className={`font-hero-wide ${wordmarkSize} font-extrabold tracking-tight ${
            lightText
              ? 'text-[#F5EFE6]'
              : 'text-[#171512] dark:text-[#F5EFE6]'
          }`}
        >
          {siteMetadata.name || 'S.M. TOHA'}
          <span className="text-[#B86B35] dark:text-[#D89D70]">.</span>
        </span>
      )}
    </span>
  );
};
