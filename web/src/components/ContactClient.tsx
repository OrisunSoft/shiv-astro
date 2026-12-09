'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2 } from 'lucide-react';
import { API_URL } from '@/lib/api';

export function ContactClient({ locale }: { locale: string }) {
  const t = useTranslations('contact');
  const tTalk = useTranslations('talk');
  const tVal = useTranslations('validation');

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(tVal('nameRequired'));
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return setError(tVal('mobileInvalid'));
    if (message.trim().length < 5) return setError(tVal('messageRequired'));
    if (!consent) return setError(tVal('consentRequired'));

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), mobile: mobile.trim(), message: message.trim(), consent: true })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to send message');
      setSent(true);
      setName('');
      setMobile('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="gold-card p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald mx-auto" />
        <p className="text-lg font-semibold text-navy">{t('sent')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="gold-card p-6 sm:p-8 space-y-4" noValidate>
      <h2 className="text-2xl font-bold text-navy">{t('formTitle')}</h2>
      {error && <p className="p-3 rounded-xl bg-ruby/10 text-ruby text-sm">{error}</p>}

      <div>
        <label className="block text-sm font-medium mb-1">{tTalk('name')} *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">{tTalk('mobile')} *</label>
        <div className="flex">
          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gold/40 bg-sand/60 text-sm font-medium">
            +91
          </span>
          <input
            type="tel"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            className="w-full rounded-r-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">{t('message')} *</label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-navy/85 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4"
        />
        <span>{locale === 'hi' ? 'मैं WhatsApp/कॉल द्वारा उत्तर प्राप्त करने की सहमति देता/देती हूं (DPDP)।' : 'I agree to be contacted regarding my enquiry (DPDP).'}</span>
      </label>

      <button type="submit" disabled={submitting} className="gold-btn w-full py-3 rounded-full text-sm min-h-[48px]">
        {submitting ? '...' : t('send')}
      </button>
    </form>
  );
}
