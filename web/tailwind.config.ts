import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        // 60% Warm Alabaster & Soft Stone
        ivory: '#FBF9F6',
        pearl: '#FFFFFF',
        sand: '#F2EDE6',
        pista: '#F5F1EB',
        'pista-deep': '#881337',
        sky: '#F3EFEA',
        'sky-soft': '#FBF2F2',
        sun: '#FDE8E8',
        // 30% Obsidian Black / Charcoal Ink
        navy: '#141413',
        // 10% Restrained Deep Sindoor Crimson
        royal: '#881337',
        gold: '#991B1B',
        'gold-light': '#FCA5A5',
        'gold-dark': '#7F1D1D',
        ruby: '#991B1B',
        emerald: '#15803D',
        violet: '#7F1D1D'
      },
      fontFamily: {
        serifEn: ['var(--font-cormorant)', 'Georgia', 'serif'],
        serifHi: ['var(--font-tiro-hi)', 'serif'],
        sans: ['var(--font-mukta)', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        card: '16px'
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(20, 20, 19, 0.08), 0 4px 12px -4px rgba(153, 27, 27, 0.05)',
        'soft-lg': '0 22px 48px -12px rgba(20, 20, 19, 0.14), 0 8px 20px -6px rgba(153, 27, 27, 0.10)'
      }
    }
  },
  plugins: []
};

export default config;
