import React from 'react';

export function RashiEmblem({ id, className = 'w-9 h-9' }: { id: string; className?: string }) {
  // Ornate Vedic lotus-chakra ring framing clean sacred symbol strokes (no emojis)
  const commonRing = (
    <>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#C9A24A" strokeWidth="1.5" strokeDasharray="3 2.5" />
    </>
  );

  switch (id) {
    case 'aries': // Mesha - Ram horns / Agni
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M32 45V26M32 26C32 19 25 16 21 20C18 23 20 28 24 27M32 26C32 19 39 16 43 20C46 23 44 28 40 27" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'taurus': // Vrishabha - Sacred Bull / Crescent
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <circle cx="32" cy="36" r="8.5" stroke="currentColor" strokeWidth="2.4" />
          <path d="M21 19C22 25 26 28 32 28C38 28 42 25 43 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'gemini': // Mithuna - Twin pillars
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M21 20C26 22 38 22 43 20M21 44C26 42 38 42 43 44M27 21V43M37 21V43" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'cancer': // Karka - Lunar swirl
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <circle cx="24" cy="26" r="4.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="40" cy="38" r="4.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M24 21.5C32 19 40 22 44 28M40 42.5C32 45 24 42 20 36" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'leo': // Simha - Solar Lion
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <circle cx="24" cy="34" r="5.5" stroke="currentColor" strokeWidth="2.3" />
          <path d="M28.5 30.5C31 23 39 20 42 25C44.5 29 37 36 39 42C40.5 45 44 45 45 42" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'virgo': // Kanya - Sacred grain / flame
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M20 22V40M20 26C22 22 27 22 27 27V40M27 26C29 22 34 22 34 27V40M34 27C37 22 43 24 41 31C39.5 36 35 40 31 44M37 35L44 43" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'libra': // Tula - Sacred Balance / Scales
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M18 41H46M18 35H25C25 30 28 26 32 26C36 26 39 30 39 35H46" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'scorpio': // Vrishchika - Arrow & tail
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M19 23V39M19 27C21 23 26 23 26 28V39M26 27C28 23 33 23 33 28V39C33 43 38 44 42 40L45 36M45 36H40M45 36V41" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sagittarius': // Dhanu - Bow & Arrow
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M22 42L42 22M33 22H42V31M25 31L33 39" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'capricorn': // Makara - Sacred Crocodile / Sea-Goat
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M20 23L26 39L32 25L37 37C39 42 45 41 44 35C43 30 37 31 36 35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'aquarius': // Kumbha - Sacred Water Waves
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M18 28L23 24L28 28L33 24L38 28L43 24L46 27M18 37L23 33L28 37L33 33L38 37L43 33L46 36" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default: // Meena (Pisces) - Twin Sacred Fish
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {commonRing}
          <path d="M22 20C27 26 27 38 22 44M42 20C37 26 37 38 42 44M19 32H45" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
  }
}
