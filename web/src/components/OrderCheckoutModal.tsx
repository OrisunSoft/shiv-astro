'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { X, Upload, CheckCircle2, MessageCircle } from 'lucide-react';
import { API_URL, assetUrl } from '@/lib/api';

export function OrderCheckoutModal({
  open,
  onClose,
  type,
  itemId,
  itemTitle,
  unitPrice,
  requireAddress,
  locale
}: {
  open: boolean;
  onClose: () => void;
  type: 'BOOK' | 'PRODUCT';
  itemId: number;
  itemTitle: string;
  unitPrice: number;
  requireAddress: boolean;
  locale: string;
}) {
  const t = useTranslations('order');
  const tVal = useTranslations('validation');

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [createdOrder, setCreatedOrder] = useState<{
    id: number;
    amount: number;
    upiId: string;
    upiQrUrl: string | null;
    waLink: string;
  } | null>(null);
  const [proofUploaded, setProofUploaded] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);

  if (!open) return null;

  const total = unitPrice * quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(tVal('nameRequired'));
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return setError(tVal('mobileInvalid'));
    if (!consent) return setError(tVal('consentRequired'));

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          bookId: type === 'BOOK' ? itemId : null,
          productId: type === 'PRODUCT' ? itemId : null,
          name: name.trim(),
          mobile: mobile.trim(),
          address: address.trim() || null,
          quantity,
          language: locale === 'hi' ? 'hi' : 'en',
          consent: true
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to place order');

      setCreatedOrder({
        id: json.order.id,
        amount: Number(json.order.amount),
        upiId: json.upiId,
        upiQrUrl: json.upiQrUrl,
        waLink: json.waLink
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !createdOrder) return;
    setUploadingProof(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('proof', file);
      const res = await fetch(`${API_URL}/api/orders/${createdOrder.id}/proof`, {
        method: 'POST',
        body: fd
      });
      if (!res.ok) throw new Error('Failed to upload payment proof');
      setProofUploaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingProof(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="gold-card w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-sand text-navy min-w-[40px] min-h-[40px] flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-navy pr-8">{t('title')}</h3>
        <p className="text-sm text-royal font-medium mt-1">{itemTitle}</p>

        {error && <p className="mt-3 p-3 rounded-xl bg-ruby/10 text-ruby text-sm">{error}</p>}

        {!createdOrder ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('name')}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('mobile')}</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gold/40 bg-sand/60 text-sm font-medium">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-r-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {requireAddress && (
              <div>
                <label className="block text-sm font-medium mb-1">{t('address')}</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-sm"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('quantity')}</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-24 rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div className="text-right">
                <p className="text-xs text-navy/70">{t('total')}</p>
                <p className="text-2xl font-bold text-navy">₹{total.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-navy/80">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>{locale === 'hi' ? 'मैं WhatsApp द्वारा ऑर्डर अपडेट प्राप्त करने की सहमति देता/देती हूं।' : 'I agree to receive order updates on WhatsApp.'}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="gold-btn w-full py-3 rounded-full text-sm min-h-[44px]"
            >
              {submitting ? '...' : t('placeOrder')}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald/15 text-emerald text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {t('orderCreated')} #{createdOrder.id}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-sand/50 border border-gold/35 space-y-3">
              <p className="font-semibold text-navy">{t('upiTitle')}</p>
              {createdOrder.upiQrUrl && (
                <div className="mx-auto w-44 h-44 relative rounded-xl overflow-hidden bg-pearl border border-gold/30">
                  <Image src={assetUrl(createdOrder.upiQrUrl)} alt="UPI QR" fill className="object-contain p-2" />
                </div>
              )}
              <p className="text-sm">
                <span className="text-navy/70">{t('upiId')}: </span>
                <strong className="select-all text-royal">{createdOrder.upiId}</strong>
              </p>
              <p className="text-lg font-bold text-navy">
                {t('exactAmount')}: ₹{createdOrder.amount.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="text-left">
              <label className="block text-xs font-medium text-navy/80 mb-1.5">{t('uploadProof')}</label>
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-gold/60 bg-ivory cursor-pointer hover:bg-sand/40 text-sm">
                <Upload className="w-4 h-4 text-royal" />
                <span>{uploadingProof ? '...' : proofUploaded ? t('proofUploaded') : t('uploadProof')}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleProofUpload} />
              </label>
            </div>

            <a
              href={createdOrder.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full bg-emerald text-pearl font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('openWhatsapp')}</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
