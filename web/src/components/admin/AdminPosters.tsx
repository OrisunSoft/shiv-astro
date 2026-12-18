'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Plus, Trash2, Edit2 } from 'lucide-react';
import { adminFetch, adminUploadFile } from '@/lib/adminApi';
import { assetUrl } from '@/lib/api';

interface PosterItem {
  id: number;
  titleEn: string;
  titleHi: string | null;
  category: string;
  imageUrl: string;
  captionEn: string | null;
  captionHi: string | null;
  active: boolean;
  createdAt: string;
}

const CATEGORIES = [
  { value: 'GENERAL', en: 'General', hi: 'सामान्य' },
  { value: 'FESTIVAL', en: 'Festival', hi: 'त्योहार / पर्व' },
  { value: 'SERVICES', en: 'Services', hi: 'सेवाएं' },
  { value: 'EVENT', en: 'Event', hi: 'कार्यक्रम' },
  { value: 'OFFER', en: 'Offer', hi: 'विशेष ऑफर' },
  { value: 'QUOTE', en: 'Quote / Panchang', hi: 'सुविचार / पंचांग' }
];

export function AdminPosters({ lang }: { lang: 'en' | 'hi' }) {
  const isHi = lang === 'hi';
  const [posters, setPosters] = useState<PosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({
    titleEn: '',
    titleHi: '',
    category: 'GENERAL',
    imageUrl: '',
    captionEn: '',
    captionHi: '',
    active: true
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ posters: PosterItem[] }>('/api/admin/posters');
      setPosters(res.posters || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setErr('');
    setForm({
      titleEn: '',
      titleHi: '',
      category: 'GENERAL',
      imageUrl: '',
      captionEn: '',
      captionHi: '',
      active: true
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const url = await adminUploadFile(file, 'image');
      setForm((p) => ({ ...p, imageUrl: url }));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl) {
      setErr(isHi ? 'कृपया पोस्टर इमेज अपलोड करें' : 'Please upload a poster image');
      return;
    }
    setErr('');
    try {
      if (editingId) {
        await adminFetch(`/api/admin/posters/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
      } else {
        await adminFetch('/api/admin/posters', {
          method: 'POST',
          body: JSON.stringify(form)
        });
      }
      setShowForm(false);
      resetForm();
      await load();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save poster');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">
            {isHi ? 'प्रचार पोस्टर प्रबंधन (Sales Posters)' : 'Marketing Posters & Banners'}
          </h2>
          <p className="text-xs text-navy/70">
            {isHi
              ? 'यहाँ अपलोड किए गए सभी पोस्टर सेल्स टीम के पोर्टल में डाउनलोड और WhatsApp / Instagram / Facebook शेयर के लिए दिखेंगे।'
              : 'All active posters uploaded here appear in the Sales Person portal with Download & WhatsApp/Instagram/Facebook share buttons.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((s) => !s);
          }}
          className="gold-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {isHi ? 'नया पोस्टर अपलोड करें' : 'Upload New Poster'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-pearl border border-gold/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'शीर्षक (English) *' : 'Title (English) *'}</label>
            <input
              type="text"
              required
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'शीर्षक (Hindi)' : 'Title (Hindi)'}</label>
            <input
              type="text"
              value={form.titleHi}
              onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'श्रेणी (Category)' : 'Category'}</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isHi ? c.hi : c.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'पोस्टर इमेज अपलोड *' : 'Upload Poster Image *'}</label>
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-gold bg-ivory text-xs cursor-pointer hover:bg-sand/60">
              <ImagePlus className="w-4 h-4 text-royal" />
              <span>
                {uploading
                  ? isHi
                    ? 'अपलोड हो रहा है...'
                    : 'Uploading...'
                  : form.imageUrl
                  ? isHi
                    ? 'इमेज अपलोड हो गई ✓'
                    : 'Image Uploaded ✓'
                  : isHi
                  ? 'JPG / PNG / WebP चुनें...'
                  : 'Choose JPG / PNG / WebP...'}
              </span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          {form.imageUrl && (
            <div className="sm:col-span-2">
              <div className="relative w-44 h-44 rounded-xl overflow-hidden border border-gold/40 bg-ivory">
                <Image src={assetUrl(form.imageUrl)} alt="Preview" fill className="object-contain" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'शेयर कैप्शन (English)' : 'Share Caption (English)'}</label>
            <textarea
              rows={2}
              value={form.captionEn}
              onChange={(e) => setForm({ ...form, captionEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'शेयर कैप्शन (Hindi)' : 'Share Caption (Hindi)'}</label>
            <textarea
              rows={2}
              value={form.captionHi}
              onChange={(e) => setForm({ ...form, captionHi: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>

          <div className="sm:col-span-2 flex items-center gap-2">
            <input
              type="checkbox"
              id="poster-active"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="poster-active" className="text-xs font-semibold">
              {isHi ? 'सेल्स पोर्टल में दिखाएं (Active)' : 'Visible in Sales Portal (Active)'}
            </label>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={uploading} className="gold-btn px-5 py-2 rounded-full text-xs font-bold">
              {editingId ? (isHi ? 'अपडेट करें' : 'Update Poster') : isHi ? 'पोस्टर सहेजें' : 'Save Poster'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-full border border-gold/40 text-xs">
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            {err && <span className="text-xs text-ruby font-semibold">{err}</span>}
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-navy/70">{isHi ? 'लोड हो रहा है...' : 'Loading...'}</p>
      ) : posters.length === 0 ? (
        <div className="bg-pearl border border-gold/30 rounded-2xl p-8 text-center text-sm text-navy/70">
          {isHi ? 'अभी कोई पोस्टर अपलोड नहीं किया गया है।' : 'No posters uploaded yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posters.map((p) => (
            <div key={p.id} className="bg-pearl border border-gold/35 rounded-2xl overflow-hidden shadow-sm flex flex-col">
              <div className="relative aspect-[4/3] bg-ivory border-b border-gold/20">
                <Image src={assetUrl(p.imageUrl)} alt={p.titleEn} fill className="object-contain p-2" />
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-soft text-royal">
                      {p.category}
                    </span>
                    <span className={`text-[10px] font-bold ${p.active ? 'text-emerald' : 'text-slate-400'}`}>
                      {p.active ? 'ACTIVE' : 'HIDDEN'}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-navy mt-1">
                    {isHi ? p.titleHi || p.titleEn : p.titleEn}
                  </h3>
                  {(p.captionHi || p.captionEn) && (
                    <p className="text-xs text-navy/75 line-clamp-2 mt-0.5">
                      {isHi ? p.captionHi || p.captionEn : p.captionEn}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gold/15">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id);
                      setForm({
                        titleEn: p.titleEn,
                        titleHi: p.titleHi || '',
                        category: p.category,
                        imageUrl: p.imageUrl,
                        captionEn: p.captionEn || '',
                        captionHi: p.captionHi || '',
                        active: p.active
                      });
                      setShowForm(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-gold/40 text-xs font-semibold text-navy inline-flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    {isHi ? 'संपादित' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(isHi ? 'क्या यह पोस्टर हटाएं?' : 'Delete this poster?')) return;
                      await adminFetch(`/api/admin/posters/${p.id}`, { method: 'DELETE' });
                      await load();
                    }}
                    className="p-1.5 rounded-lg border border-ruby/30 text-ruby hover:bg-ruby/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
