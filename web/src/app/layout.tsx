import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ShivAstro – Celestial Astrology | शिव एस्ट्रो – दिव्य ज्योतिष',
  description:
    'Authentic Vedic Jyotish consultations, Kundli analysis, sacred books, and lab-certified gemstones.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.jpg',
    apple: '/apple-icon.jpg'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Mukta:wght@400;500;600;700&family=Tiro+Devanagari+Hindi&display=swap"
        />
      </head>
      <body className="font-sans bg-ivory text-navy antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
