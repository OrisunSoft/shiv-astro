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
        ivory: '#FAFCFF',
        pearl: '#FFFFFF',
        sand: '#EAF4FD',
        pista: '#EBF6ED',
        'pista-deep': '#2A7B4C',
        sky: '#E6F2FC',
        'sky-soft': '#F2F8FE',
        sun: '#F6C945',
        navy: '#1E1A5A',
        royal: '#1D5FA6',
        gold: '#E5B83B',
        'gold-light': '#FAE38C',
        ruby: '#C9362B',
        emerald: '#2E8B3E',
        violet: '#6B2FA0'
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
        soft: '0 10px 30px -10px rgba(29, 95, 166, 0.10), 0 4px 12px -4px rgba(42, 123, 76, 0.08)',
        'soft-lg': '0 22px 48px -12px rgba(30, 26, 90, 0.14), 0 8px 20px -6px rgba(229, 184, 59, 0.20)'
      }
    }
  },
  plugins: []
};

export default config;
