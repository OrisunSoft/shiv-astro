'use client';

import { useTranslations } from 'next-intl';
import { MessageCircle, Phone } from 'lucide-react';
import { PublicSettingsMap } from '@/lib/api';

export function FloatingActions({ settings }: { locale: string; settings: PublicSettingsMap }) {
  const t = useTranslations('floating');

  const rawWa = (settings?.whatsapp_number?.value || '919027120851').replace(/\D/g, '');
  const waNumber = rawWa.length === 10 ? `91${rawWa}` : rawWa;
  const callNumber = settings?.call_number?.value || '+919027120851';
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(t('whatsappGreeting'))}`;

  return (
    <div
      className="fixed right-4 z-50 flex flex-col gap-3"
      style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
    >
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('whatsapp')}
        title={t('whatsapp')}
        className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-emerald text-pearl shadow-soft-lg flex items-center justify-center hover:scale-105 transition-transform border border-pearl/40"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
      <a
        href={`tel:${callNumber}`}
        aria-label={t('call')}
        title={t('call')}
        className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-navy text-pearl shadow-soft-lg flex items-center justify-center hover:scale-105 transition-transform border border-gold/50"
      >
        <Phone className="w-5 h-5" />
      </a>
    </div>
  );
}
