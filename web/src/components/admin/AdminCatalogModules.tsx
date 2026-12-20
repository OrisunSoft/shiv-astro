'use client';

import { useEffect, useState, useCallback } from 'react';
import { Trash2, Plus, Upload, X, FileText } from 'lucide-react';
import { adminFetch, adminUploadFile } from '@/lib/adminApi';
import { assetUrl } from '@/lib/api';
import { TranslateBar } from './TranslateBar';
import { SquareImageCropper } from './SquareImageCropper';

interface ExpertItem {
  id?: number;
  expertCode?: string;
  email?: string;
  password?: string;
  hasLogin?: boolean;
  nameEn: string;
  nameHi: string;
  specialityEn: string;
  specialityHi: string;
  bioEn: string;
  bioHi: string;
  photoUrl: string;
  certificateUrl?: string;
  experienceYears: number;
  languages: string;
  whatsapp: string;
  rating: number;
  featured: boolean;
  active: boolean;
  sortOrder: number;
}

const emptyExpert: ExpertItem = {
  expertCode: '',
  email: '',
  password: '',
  nameEn: '',
  nameHi: '',
  specialityEn: '',
  specialityHi: '',
  bioEn: '',
  bioHi: '',
  photoUrl: '',
  certificateUrl: '',
  experienceYears: 5,
  languages: 'Hindi, English',
  whatsapp: '',
  rating: 5,
  featured: false,
  active: true,
  sortOrder: 0
};

export function AdminExperts({ lang }: { lang: 'en' | 'hi' }) {
  const [list, setList] = useState<ExpertItem[]>([]);
  const [form, setForm] = useState<ExpertItem>(emptyExpert);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    adminFetch<{ experts: ExpertItem[] }>('/api/admin/experts')
      .then((res) => setList(res.experts))
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    if (form.id) {
      await adminFetch(`/api/admin/experts/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await adminFetch('/api/admin/experts', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm(emptyExpert);
    setMsg(lang === 'hi' ? 'सहेजा गया!' : 'Saved!');
    load();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(lang === 'hi' ? 'क्या आप इसे हटाना चाहते हैं?' : 'Delete this expert?')) return;
    await adminFetch(`/api/admin/experts/${id}`, { method: 'DELETE' });
    if (form.id === id) setForm(emptyExpert);
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-7 gold-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-navy">{form.id ? 'Edit Expert' : 'Add Expert'}</h3>
          <button type="button" onClick={() => setForm(emptyExpert)} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        {/* Photo Preview & Upload */}
        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl bg-sky-soft/60 border border-royal/15">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold/60 bg-pearl shrink-0">
            {form.photoUrl ? (
              <img src={assetUrl(form.photoUrl)} alt="Expert preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-navy/50">No Photo</div>
            )}
          </div>
          <div className="flex-1 min-w-[200px] space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]">
                <Upload className="w-3.5 h-3.5 text-royal" />
                <span>Upload & Crop Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setCropSrc(URL.createObjectURL(file));
                  }}
                />
              </label>
              {form.photoUrl && (
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, photoUrl: '' }))}
                  className="px-3 py-2 rounded-xl border border-ruby/30 text-ruby text-xs font-medium"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              placeholder="Or paste image URL (/images/expert-1.jpg)"
              value={form.photoUrl || ''}
              onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
              className="w-full rounded-lg border border-gold/30 bg-pearl px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <TranslateBar
          adminLang={lang}
          enValue={form.nameEn}
          hiValue={form.nameHi}
          onApply={(r) => setForm((f) => ({ ...f, nameEn: r.en ?? f.nameEn, nameHi: r.hi ?? f.nameHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]" />
          <input placeholder="नाम (HI)" value={form.nameHi || ''} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]" />
        </div>

        <TranslateBar
          adminLang={lang}
          enValue={form.specialityEn}
          hiValue={form.specialityHi}
          onApply={(r) => setForm((f) => ({ ...f, specialityEn: r.en ?? f.specialityEn, specialityHi: r.hi ?? f.specialityHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="Speciality (EN)" value={form.specialityEn || ''} onChange={(e) => setForm({ ...form, specialityEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]" />
          <input placeholder="विशेषज्ञता (HI)" value={form.specialityHi || ''} onChange={(e) => setForm({ ...form, specialityHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]" />
        </div>

        <TranslateBar
          adminLang={lang}
          enValue={form.bioEn}
          hiValue={form.bioHi}
          onApply={(r) => setForm((f) => ({ ...f, bioEn: r.en ?? f.bioEn, bioHi: r.hi ?? f.bioHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea rows={2} placeholder="Bio (EN)" value={form.bioEn || ''} onChange={(e) => setForm({ ...form, bioEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="परिचय (HI)" value={form.bioHi || ''} onChange={(e) => setForm({ ...form, bioHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          <input type="number" placeholder="Exp Yrs" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input placeholder="Languages" value={form.languages || ''} onChange={(e) => setForm({ ...form, languages: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input placeholder="WhatsApp" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" step="0.1" max={5} min={1} placeholder="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Sort" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
        </div>

        {/* Expert Portal Login & ID Code */}
        <div className="p-3.5 rounded-xl bg-sky-soft/50 border border-royal/20 space-y-2.5">
          <p className="text-xs font-bold text-navy">
            {lang === 'hi' ? 'विशेषज्ञ पोर्टल लॉगिन व आईडी कार्ड विवरण' : 'Expert Portal Login & ID Code'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm">
            <input
              placeholder="ID Code (e.g. SAG-EXP-001)"
              value={form.expertCode || ''}
              onChange={(e) => setForm({ ...form, expertCode: e.target.value })}
              className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 font-mono text-xs"
            />
            <input
              type="email"
              placeholder="Login Email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-xs"
            />
            <input
              type="password"
              placeholder={form.id ? 'New Password (optional)' : 'Password (min 6 chars)'}
              value={form.password || ''}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-royal" />
              <span>{lang === 'hi' ? 'प्रमाणपत्र अपलोड (Image/PDF)' : 'Upload Certificate (Image/PDF)'}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const kind = f.type === 'application/pdf' ? 'pdf-preview' : 'image';
                    const url = await adminUploadFile(f, kind);
                    setForm((prev) => ({ ...prev, certificateUrl: url }));
                  }
                }}
              />
            </label>
            {form.certificateUrl && (
              <span className="text-xs text-emerald font-semibold">
                ✓ {lang === 'hi' ? 'प्रमाणपत्र संलग्न है' : 'Certificate attached'}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5 min-h-[36px] cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Featured
          </label>
          <label className="flex items-center gap-1.5 min-h-[36px] cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Active
          </label>
        </div>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {lang === 'hi' ? 'सहेजें' : 'Save Expert'}
        </button>
      </form>

      <div className="lg:col-span-5 gold-card p-5 space-y-3">
        <h3 className="font-bold text-navy">Experts ({list.length})</h3>
        {list.map((ex) => (
          <div key={ex.id} className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-sm ${form.id === ex.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
            <button type="button" onClick={() => { setForm(ex); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 text-left flex-1 min-w-0">
              <img src={assetUrl(ex.photoUrl)} alt={ex.nameEn} className="w-11 h-11 rounded-full object-cover border border-gold/40 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-navy truncate">{ex.nameEn}</p>
                <p className="text-xs text-navy/60 truncate">{ex.specialityEn}</p>
              </div>
            </button>
            <button type="button" onClick={() => ex.id && handleDelete(ex.id)} className="p-2 text-ruby shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {cropSrc && (
        <SquareImageCropper
          imageUrl={cropSrc}
          onCancel={() => setCropSrc(null)}
          onCropped={async (file) => {
            const uploaded = await adminUploadFile(file, 'image');
            setForm((f) => ({ ...f, photoUrl: uploaded }));
            setCropSrc(null);
          }}
        />
      )}
    </div>
  );
}

interface BookItem {
  id?: number;
  slug: string;
  titleEn: string;
  titleHi: string;
  authorEn: string;
  authorHi: string;
  descEn: string;
  descHi: string;
  tocEn: string;
  tocHi: string;
  coverUrl: string;
  pdfPath: string;
  previewPdfPath: string;
  previewPages: number;
  pages: number;
  language: string;
  price: number;
  isFree: boolean;
  hasHardCopy: boolean;
  stock: number;
  featured: boolean;
  active: boolean;
}

const emptyBook: BookItem = {
  slug: '',
  titleEn: '',
  titleHi: '',
  authorEn: '',
  authorHi: '',
  descEn: '',
  descHi: '',
  tocEn: '',
  tocHi: '',
  coverUrl: '',
  pdfPath: '',
  previewPdfPath: '',
  previewPages: 10,
  pages: 120,
  language: 'hi',
  price: 199,
  isFree: false,
  hasHardCopy: false,
  stock: 0,
  featured: false,
  active: true
};

export function AdminBooks({ lang }: { lang: 'en' | 'hi' }) {
  const [list, setList] = useState<BookItem[]>([]);
  const [form, setForm] = useState<BookItem>(emptyBook);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    adminFetch<{ books: BookItem[] }>('/api/admin/books')
      .then((res) => setList(res.books))
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const payload = {
      ...form,
      slug: form.slug || form.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    };
    if (form.id) {
      await adminFetch(`/api/admin/books/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await adminFetch('/api/admin/books', { method: 'POST', body: JSON.stringify(payload) });
    }
    setForm(emptyBook);
    setMsg(lang === 'hi' ? 'सहेजा गया!' : 'Saved!');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-7 gold-card p-5 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-navy">{form.id ? 'Edit Book' : 'Add Book'}</h3>
          <button type="button" onClick={() => setForm(emptyBook)} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        {/* Cover Preview + Upload */}
        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl bg-sky-soft/60 border border-royal/15">
          <div className="w-16 h-24 rounded-lg overflow-hidden border border-gold/50 bg-pearl shrink-0">
            {form.coverUrl ? (
              <img src={assetUrl(form.coverUrl)} alt="Book cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-navy/50 text-center p-1">No Cover</div>
            )}
          </div>
          <div className="flex-1 min-w-[200px] space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]">
                <Upload className="w-3.5 h-3.5 text-royal" /> Upload Cover
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const p = await adminUploadFile(file, 'image');
                        setForm((f) => ({ ...f, coverUrl: p }));
                      } catch (err) {
                        setMsg(err instanceof Error ? err.message : 'Upload failed');
                      }
                    }
                  }}
                />
              </label>
              {form.coverUrl && (
                <button type="button" onClick={() => setForm((f) => ({ ...f, coverUrl: '' }))} className="px-3 py-2 rounded-xl border border-ruby/30 text-ruby text-xs">
                  Remove
                </button>
              )}
            </div>
            <input placeholder="Cover URL (/images/book-1.jpg)" value={form.coverUrl || ''} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} className="w-full rounded-lg border border-gold/30 bg-pearl px-2.5 py-1.5 text-xs" />
          </div>
        </div>

        <TranslateBar adminLang={lang} enValue={form.titleEn} hiValue={form.titleHi} onApply={(r) => setForm((f) => ({ ...f, titleEn: r.en ?? f.titleEn, titleHi: r.hi ?? f.titleHi }))} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="शीर्षक (HI)" value={form.titleHi || ''} onChange={(e) => setForm({ ...form, titleHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="Author (EN)" value={form.authorEn || ''} onChange={(e) => setForm({ ...form, authorEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="लेखक (HI)" value={form.authorHi || ''} onChange={(e) => setForm({ ...form, authorHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <TranslateBar adminLang={lang} enValue={form.descEn} hiValue={form.descHi} onApply={(r) => setForm((f) => ({ ...f, descEn: r.en ?? f.descEn, descHi: r.hi ?? f.descHi }))} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea rows={2} placeholder="Description (EN)" value={form.descEn || ''} onChange={(e) => setForm({ ...form, descEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="विवरण (HI)" value={form.descHi || ''} onChange={(e) => setForm({ ...form, descHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea rows={2} placeholder="Table of Contents (EN)" value={form.tocEn || ''} onChange={(e) => setForm({ ...form, tocEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="विषय-सूची (HI)" value={form.tocHi || ''} onChange={(e) => setForm({ ...form, tocHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          <input type="number" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Pages" value={form.pages || 0} onChange={(e) => setForm({ ...form, pages: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Preview Pgs" value={form.previewPages} onChange={(e) => setForm({ ...form, previewPages: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]">
            <option value="hi">Hindi</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/50 bg-sand/40 font-semibold inline-flex items-center gap-1.5 min-h-[38px]">
            <FileText className="w-3.5 h-3.5" />
            <span>{form.previewPdfPath ? 'Replace Preview PDF' : 'Upload Preview PDF'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const p = await adminUploadFile(file, 'pdf-preview');
                  setForm((f) => ({ ...f, previewPdfPath: p }));
                }
              }}
            />
          </label>
          <label className="cursor-pointer px-3 py-2 rounded-xl border border-royal/50 bg-royal/10 font-semibold text-royal inline-flex items-center gap-1.5 min-h-[38px]">
            <FileText className="w-3.5 h-3.5" />
            <span>{form.pdfPath ? 'Replace Private Full PDF' : 'Upload Private Full PDF'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const p = await adminUploadFile(file, 'pdf-private');
                  setForm((f) => ({ ...f, pdfPath: p }));
                }
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked })} /> Free</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.hasHardCopy} onChange={(e) => setForm({ ...form, hasHardCopy: e.target.checked })} /> Hard Copy</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
        </div>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {lang === 'hi' ? 'सहेजें' : 'Save Book'}
        </button>
      </form>

      <div className="lg:col-span-5 gold-card p-5 space-y-3">
        <h3 className="font-bold text-navy">Books ({list.length})</h3>
        {list.map((b) => (
          <div key={b.id} className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-sm ${form.id === b.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
            <button type="button" onClick={() => { setForm(b); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 text-left flex-1 min-w-0">
              <img src={assetUrl(b.coverUrl)} alt={b.titleEn} className="w-10 h-14 rounded object-cover border border-gold/40 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-navy truncate">{b.titleEn}</p>
                <p className="text-xs text-navy/60">{b.isFree ? 'Free' : `₹${b.price}`}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={async () => {
                if (b.id) {
                  await adminFetch(`/api/admin/books/${b.id}`, { method: 'DELETE' });
                  if (form.id === b.id) setForm(emptyBook);
                  load();
                }
              }}
              className="p-2 text-ruby shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ProductItem {
  id?: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  descEn: string;
  descHi: string;
  category: string;
  planet: string;
  rashi: string;
  carat: number | null;
  price: number;
  stock: number;
  certified: boolean;
  certificateUrl: string;
  images: string[];
  featured: boolean;
  active: boolean;
}

const emptyProduct: ProductItem = {
  slug: '',
  nameEn: '',
  nameHi: '',
  descEn: '',
  descHi: '',
  category: 'Ruby',
  planet: 'Sun',
  rashi: 'Leo',
  carat: 4.0,
  price: 5000,
  stock: 5,
  certified: true,
  certificateUrl: '',
  images: [],
  featured: false,
  active: true
};

export function AdminProducts({ lang }: { lang: 'en' | 'hi' }) {
  const [list, setList] = useState<ProductItem[]>([]);
  const [form, setForm] = useState<ProductItem>(emptyProduct);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    adminFetch<{ products: ProductItem[] }>('/api/admin/products')
      .then((res) => setList(res.products))
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const payload = {
      ...form,
      slug: form.slug || form.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    };
    if (form.id) {
      await adminFetch(`/api/admin/products/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await adminFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
    }
    setForm(emptyProduct);
    setMsg(lang === 'hi' ? 'सहेजा गया!' : 'Saved!');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-7 gold-card p-5 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-navy">{form.id ? 'Edit Product' : 'Add Product'}</h3>
          <button type="button" onClick={() => setForm(emptyProduct)} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        {/* Product Images Gallery + Upload */}
        <div className="p-3 rounded-xl bg-sky-soft/60 border border-royal/15 space-y-3">
          <div className="flex flex-wrap gap-2.5 items-center">
            {(form.images || []).map((img, i) => (
              <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-gold/50 bg-pearl">
                <img src={assetUrl(img)} alt={`Product ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-ruby text-pearl flex items-center justify-center"
                  aria-label="Remove image"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]">
              <Upload className="w-3.5 h-3.5 text-royal" /> Add Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const p = await adminUploadFile(file, 'image');
                    setForm((f) => ({ ...f, images: [...(f.images || []), p] }));
                  }
                }}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {form.certificateUrl && (
              <img src={assetUrl(form.certificateUrl)} alt="Certificate" className="w-12 h-12 rounded-lg object-cover border border-emerald/40" />
            )}
            <label className="cursor-pointer px-3 py-2 rounded-xl border border-emerald/40 bg-pista text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]">
              <Upload className="w-3.5 h-3.5 text-pista-deep" /> {form.certificateUrl ? 'Change Lab Certificate' : 'Upload Lab Certificate'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const p = await adminUploadFile(file, 'image');
                    setForm((f) => ({ ...f, certificateUrl: p }));
                  }
                }}
              />
            </label>
          </div>
        </div>

        <TranslateBar adminLang={lang} enValue={form.nameEn} hiValue={form.nameHi} onApply={(r) => setForm((f) => ({ ...f, nameEn: r.en ?? f.nameEn, nameHi: r.hi ?? f.nameHi }))} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="नाम (HI)" value={form.nameHi || ''} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <TranslateBar adminLang={lang} enValue={form.descEn} hiValue={form.descHi} onApply={(r) => setForm((f) => ({ ...f, descEn: r.en ?? f.descEn, descHi: r.hi ?? f.descHi }))} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea rows={2} placeholder="Description (EN)" value={form.descEn || ''} onChange={(e) => setForm({ ...form, descEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="विवरण (HI)" value={form.descHi || ''} onChange={(e) => setForm({ ...form, descHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          <input placeholder="Planet" value={form.planet || ''} onChange={(e) => setForm({ ...form, planet: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input placeholder="Rashi" value={form.rashi || ''} onChange={(e) => setForm({ ...form, rashi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" step="0.1" placeholder="Carat" value={form.carat ?? ''} onChange={(e) => setForm({ ...form, carat: e.target.value ? Number(e.target.value) : null })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
          <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[42px]" />
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.certified} onChange={(e) => setForm({ ...form, certified: e.target.checked })} /> Certified</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
        </div>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {lang === 'hi' ? 'सहेजें' : 'Save Product'}
        </button>
      </form>

      <div className="lg:col-span-5 gold-card p-5 space-y-3">
        <h3 className="font-bold text-navy">Products ({list.length})</h3>
        {list.map((p) => {
          const thumb = Array.isArray(p.images) && p.images[0] ? p.images[0] : null;
          return (
            <div key={p.id} className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-sm ${form.id === p.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
              <button type="button" onClick={() => { setForm({ ...p, images: Array.isArray(p.images) ? p.images : [] }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 text-left flex-1 min-w-0">
                <img src={assetUrl(thumb)} alt={p.nameEn} className="w-11 h-11 rounded-lg object-cover border border-gold/40 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-navy truncate">{p.nameEn}</p>
                  <p className="text-xs text-navy/60">₹{p.price} • {p.category}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (p.id) {
                    await adminFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
                    if (form.id === p.id) setForm(emptyProduct);
                    load();
                  }
                }}
                className="p-2 text-ruby shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
