import type { Metadata } from 'next';
import { Cormorant_Garamond, Tiro_Devanagari_Hindi, Mukta } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap'
});

const tiroHindi = Tiro_Devanagari_Hindi({
  subsets: ['devanagari', 'latin'],
  weight: ['400'],
  variable: '--font-tiro-hi',
  display: 'swap'
});

const mukta = Mukta({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mukta',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'ShivAstro – Celestial Astrology | शिव एस्ट्रो – दिव्य ज्योतिष',
  description:
    'Authentic Vedic Jyotish consultations, Kundli analysis, sacred books, and lab-certified gemstones.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.svg'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" className={`${cormorant.variable} ${tiroHindi.variable} ${mukta.variable}`}>
      <body className="font-sans bg-ivory text-navy antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
