'use client';

import { useEffect, useState, useCallback } from 'react';
import { Trash2, Plus, Upload } from 'lucide-react';
import { adminFetch, adminUploadFile } from '@/lib/adminApi';
import { assetUrl } from '@/lib/api';
import { TranslateBar } from './TranslateBar';
import { TiptapEditor } from './TiptapEditor';

interface OrderRow {
  id: number;
  type: 'BOOK' | 'PRODUCT';
  name: string;
  mobile: string;
  address: string | null;
  quantity: number;
  amount: string | number;
  status: string;
  paymentProofUrl: string | null;
  trackingNo: string | null;
  downloadToken: string | null;
  book?: { titleEn: string } | null;
  product?: { nameEn: string } | null;
}

export function AdminOrders({ lang }: { lang: 'en' | 'hi' }) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [filter, setFilter] = useState('');
  const [releasedUrl, setReleasedUrl] = useState('');

  const load = useCallback(() => {
    adminFetch<{ orders: OrderRow[] }>(`/api/admin/orders${filter ? `?status=${filter}` : ''}`)
      .then((res) => setOrders(res.orders))
      .catch(console.error);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateOrder = async (id: number, status: string, trackingNo?: string) => {
    const res = await adminFetch<{ downloadUrl?: string }>(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, trackingNo })
    });
    if (res.downloadUrl) setReleasedUrl(res.downloadUrl);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-sm min-h-[42px]">
          <option value="">{lang === 'hi' ? 'सभी ऑर्डर' : 'All Orders'}</option>
          {['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {releasedUrl && (
          <div className="text-xs bg-emerald/10 text-emerald px-3 py-2 rounded-xl">
            Signed Book Link: <a href={releasedUrl} target="_blank" rel="noreferrer" className="underline font-semibold">{releasedUrl}</a>
          </div>
        )}
      </div>

      <div className="gold-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-sand/60 text-navy text-xs uppercase">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Item</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Proof</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/20">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3 font-semibold">#{o.id}</td>
                <td className="p-3">
                  <p className="font-semibold">{o.name}</p>
                  <p className="text-xs text-navy/70">{o.mobile}</p>
                  {o.address && <p className="text-xs text-navy/60 max-w-xs">{o.address}</p>}
                </td>
                <td className="p-3 text-xs">{o.type === 'BOOK' ? o.book?.titleEn : o.product?.nameEn} × {o.quantity}</td>
                <td className="p-3 font-bold">₹{Number(o.amount).toLocaleString('en-IN')}</td>
                <td className="p-3 text-xs">
                  {o.paymentProofUrl ? (
                    <a href={assetUrl(o.paymentProofUrl)} target="_blank" rel="noreferrer" className="text-royal underline">View Proof</a>
                  ) : '—'}
                </td>
                <td className="p-3">
                  <select
                    value={o.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      let tracking: string | undefined;
                      if (nextStatus === 'SHIPPED') tracking = window.prompt('Enter tracking number (optional):') || undefined;
                      updateOrder(o.id, nextStatus, tracking);
                    }}
                    className="rounded-lg border border-gold/40 bg-ivory px-2 py-1.5 text-xs font-medium"
                  >
                    {['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface BlogItem {
  id?: number;
  slug: string;
  titleEn: string;
  titleHi: string;
  excerptEn: string;
  excerptHi: string;
  bodyEn: string;
  bodyHi: string;
  coverUrl: string;
  tags: string;
  seoTitleEn: string;
  seoTitleHi: string;
  seoDescEn: string;
  seoDescHi: string;
  published: boolean;
}

const emptyBlog: BlogItem = {
  slug: '',
  titleEn: '',
  titleHi: '',
  excerptEn: '',
  excerptHi: '',
  bodyEn: '',
  bodyHi: '',
  coverUrl: '',
  tags: '',
  seoTitleEn: '',
  seoTitleHi: '',
  seoDescEn: '',
  seoDescHi: '',
  published: false
};

export function AdminBlog({ lang }: { lang: 'en' | 'hi' }) {
  const [posts, setPosts] = useState<BlogItem[]>([]);
  const [form, setForm] = useState<BlogItem>(emptyBlog);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    adminFetch<{ posts: BlogItem[] }>('/api/admin/blog')
      .then((res) => setPosts(res.posts))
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
      await adminFetch(`/api/admin/blog/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await adminFetch('/api/admin/blog', { method: 'POST', body: JSON.stringify(payload) });
    }
    setForm(emptyBlog);
    setMsg(lang === 'hi' ? 'सहेजा गया!' : 'Saved!');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-8 gold-card p-5 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-navy">{form.id ? 'Edit Blog Post' : 'New Blog Post'}</h3>
          <button type="button" onClick={() => setForm(emptyBlog)} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        {/* Cover Image Preview */}
        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl bg-sky-soft/60 border border-royal/15">
          <div className="w-28 h-16 rounded-lg overflow-hidden border border-gold/50 bg-pearl shrink-0">
            {form.coverUrl ? (
              <img src={assetUrl(form.coverUrl)} alt="Blog cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-navy/50">No Cover</div>
            )}
          </div>
          <div className="flex-1 min-w-[200px] space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer px-3 py-1.5 rounded-xl border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5">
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
                <button type="button" onClick={() => setForm((f) => ({ ...f, coverUrl: '' }))} className="px-3 py-1.5 rounded-xl border border-ruby/30 text-ruby text-xs">
                  Remove
                </button>
              )}
            </div>
            <input placeholder="Cover URL (/images/blog-1.jpg)" value={form.coverUrl || ''} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} className="w-full rounded-lg border border-gold/30 bg-pearl px-2.5 py-1.5 text-xs" />
          </div>
        </div>

        <TranslateBar adminLang={lang} enValue={form.titleEn} hiValue={form.titleHi} onApply={(r) => setForm((f) => ({ ...f, titleEn: r.en ?? f.titleEn, titleHi: r.hi ?? f.titleHi }))} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="शीर्षक (HI)" value={form.titleHi || ''} onChange={(e) => setForm({ ...form, titleHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="Excerpt (EN)" value={form.excerptEn || ''} onChange={(e) => setForm({ ...form, excerptEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="सारांश (HI)" value={form.excerptHi || ''} onChange={(e) => setForm({ ...form, excerptHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <TranslateBar adminLang={lang} enValue={form.bodyEn} hiValue={form.bodyHi} onApply={(r) => setForm((f) => ({ ...f, bodyEn: r.en ?? f.bodyEn, bodyHi: r.hi ?? f.bodyHi }))} />
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold mb-1">Body (English)</p>
            <TiptapEditor value={form.bodyEn || ''} onChange={(html) => setForm((f) => ({ ...f, bodyEn: html }))} />
          </div>
          <div>
            <p className="text-xs font-semibold mb-1">सामग्री (Hindi)</p>
            <TiptapEditor value={form.bodyHi || ''} onChange={(html) => setForm((f) => ({ ...f, bodyHi: html }))} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input placeholder="Tags (comma-separated)" value={form.tags || ''} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[40px]" />
          <input placeholder="SEO Title (EN)" value={form.seoTitleEn || ''} onChange={(e) => setForm({ ...form, seoTitleEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[40px]" />
          <input placeholder="SEO Title (HI)" value={form.seoTitleHi || ''} onChange={(e) => setForm({ ...form, seoTitleHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 min-h-[40px]" />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium min-h-[36px]">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published
        </label>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {lang === 'hi' ? 'सहेजें' : 'Save Post'}
        </button>
      </form>

      <div className="lg:col-span-4 gold-card p-5 space-y-3">
        <h3 className="font-bold text-navy">Posts ({posts.length})</h3>
        {posts.map((p) => (
          <div key={p.id} className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-sm ${form.id === p.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
            <button type="button" onClick={() => setForm(p)} className="flex items-center gap-3 text-left flex-1 min-w-0">
              <img src={assetUrl(p.coverUrl)} alt={p.titleEn} className="w-12 h-9 rounded object-cover border border-gold/40 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-navy truncate">{p.titleEn}</p>
                <p className="text-xs text-navy/60">{p.published ? 'Published' : 'Draft'}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={async () => {
                if (p.id) {
                  await adminFetch(`/api/admin/blog/${p.id}`, { method: 'DELETE' });
                  if (form.id === p.id) setForm(emptyBlog);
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

interface TestimonialItem {
  id?: number;
  name: string;
  city: string;
  textEn: string;
  textHi: string;
  rating: number;
  photoUrl: string;
  featured: boolean;
  active: boolean;
}

const emptyTestimonial: TestimonialItem = {
  name: '',
  city: '',
  textEn: '',
  textHi: '',
  rating: 5,
  photoUrl: '',
  featured: true,
  active: true
};

export function AdminTestimonials({ lang }: { lang: 'en' | 'hi' }) {
  const [list, setList] = useState<TestimonialItem[]>([]);
  const [form, setForm] = useState<TestimonialItem>(emptyTestimonial);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    adminFetch<{ testimonials: TestimonialItem[] }>('/api/admin/testimonials')
      .then((res) => setList(res.testimonials))
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    if (form.id) {
      await adminFetch(`/api/admin/testimonials/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await adminFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm(emptyTestimonial);
    setMsg(lang === 'hi' ? 'सहेजा गया!' : 'Saved!');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-6 gold-card p-5 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-navy">{form.id ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
          <button type="button" onClick={() => setForm(emptyTestimonial)} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input placeholder="City" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
          <input type="number" min={1} max={5} placeholder="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        </div>

        <TranslateBar adminLang={lang} enValue={form.textEn} hiValue={form.textHi} onApply={(r) => setForm((f) => ({ ...f, textEn: r.en ?? f.textEn, textHi: r.hi ?? f.textHi }))} />
        <textarea required rows={2} placeholder="Quote (EN)" value={form.textEn} onChange={(e) => setForm({ ...form, textEn: e.target.value })} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        <textarea rows={2} placeholder="उद्धरण (HI)" value={form.textHi || ''} onChange={(e) => setForm({ ...form, textHi: e.target.value })} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="cursor-pointer px-3 py-1.5 rounded-xl border border-gold/50 bg-sand/40 font-semibold inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> {form.photoUrl ? 'Change Photo' : 'Optional Photo'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const p = await adminUploadFile(file, 'image');
                  setForm((f) => ({ ...f, photoUrl: p }));
                }
              }}
            />
          </label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
        </div>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">Save</button>
      </form>

      <div className="lg:col-span-6 gold-card p-5 space-y-2">
        <h3 className="font-bold text-navy mb-2">Testimonials ({list.length})</h3>
        {list.map((t) => (
          <div key={t.id} className={`flex justify-between items-center p-3 rounded-xl border text-sm ${form.id === t.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
            <button type="button" onClick={() => setForm(t)} className="text-left flex-1 min-w-0 pr-2">
              <p className="font-semibold text-navy">{t.name} {t.city ? `(${t.city})` : ''}</p>
              <p className="text-xs text-navy/70 line-clamp-1">{t.textEn}</p>
            </button>
            <button
              type="button"
              onClick={async () => {
                if (t.id) {
                  await adminFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                  if (form.id === t.id) setForm(emptyTestimonial);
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

export function AdminPages({ lang }: { lang: 'en' | 'hi' }) {
  const [items, setItems] = useState<Array<{ key: string; value: string | null; valueEn: string | null; valueHi: string | null }>>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ pages: typeof items }>('/api/admin/pages')
      .then((res) => setItems(res.pages))
      .catch(console.error);
  }, []);

  const handleSave = async () => {
    await adminFetch('/api/admin/pages', { method: 'PUT', body: JSON.stringify({ items }) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="gold-card p-5 space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h3 className="font-bold text-navy">{lang === 'hi' ? 'पेज एवं सामग्री (सभी संपादन योग्य)' : 'Pages & Content (All Editable)'}</h3>
        <button type="button" onClick={handleSave} className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {saved ? 'Saved!' : 'Save All'}
        </button>
      </div>
      {items.map((item, idx) => (
        <div key={item.key} className="p-4 rounded-xl bg-ivory border border-gold/30 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs font-bold uppercase text-royal">{item.key}</p>
            {item.key.startsWith('trust_') && (
              <input
                placeholder="Display Stat (e.g. 25+)"
                value={item.value || ''}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, value: e.target.value };
                  setItems(next);
                }}
                className="rounded-lg border border-gold/40 bg-pearl px-2.5 py-1 text-xs w-40"
              />
            )}
          </div>
          <TranslateBar
            adminLang={lang}
            enValue={item.valueEn || ''}
            hiValue={item.valueHi || ''}
            onApply={(r) => {
              const next = [...items];
              next[idx] = { ...item, valueEn: r.en ?? item.valueEn, valueHi: r.hi ?? item.valueHi };
              setItems(next);
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <textarea
              rows={2}
              placeholder="English"
              value={item.valueEn || ''}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, valueEn: e.target.value };
                setItems(next);
              }}
              className="rounded-lg border border-gold/40 bg-pearl px-3 py-1.5 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Hindi"
              value={item.valueHi || ''}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, valueHi: e.target.value };
                setItems(next);
              }}
              className="rounded-lg border border-gold/40 bg-pearl px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminSettings({ lang }: { lang: 'en' | 'hi' }) {
  const [items, setItems] = useState<Array<{ key: string; value: string | null; valueEn: string | null; valueHi: string | null }>>([]);
  const [saved, setSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  useEffect(() => {
    adminFetch<{ settings: typeof items }>('/api/admin/settings')
      .then((res) => setItems(res.settings))
      .catch(console.error);
  }, []);

  const updateVal = (key: string, val: string) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.key === key);
      if (!exists) return [...prev, { key, value: val, valueEn: null, valueHi: null }];
      return prev.map((it) => (it.key === key ? { ...it, value: val } : it));
    });
  };

  const handleSave = async () => {
    await adminFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ items }) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    try {
      await adminFetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setCurrentPassword('');
      setNewPassword('');
      setPwdMsg(lang === 'hi' ? 'पासवर्ड बदल गया!' : 'Password updated!');
    } catch (err) {
      setPwdMsg(err instanceof Error ? err.message : 'Failed');
    }
  };

  const keysToShow = [
    'whatsapp_number',
    'call_number',
    'secondary_phone',
    'email',
    'website_url',
    'upi_id',
    'upi_qr_url',
    'social_instagram',
    'social_facebook',
    'social_twitter',
    'social_youtube',
    'hero_video_url',
    'logo_en_url',
    'logo_hi_url',
    'map_link'
  ];

  return (
    <div className="space-y-6">
      <div className="gold-card p-5 space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <h3 className="font-bold text-navy">{lang === 'hi' ? 'सेटिंग्स एवं मीडिया' : 'Site Settings & Media'}</h3>
          <button type="button" onClick={handleSave} className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {keysToShow.map((key) => {
            const entry = items.find((i) => i.key === key) || { key, value: '' };
            const isImage = key === 'upi_qr_url' || key === 'logo_en_url' || key === 'logo_hi_url';
            return (
              <div key={key} className="p-3 rounded-xl bg-ivory border border-gold/30 space-y-2">
                <label className="block text-xs font-bold uppercase text-navy">{key}</label>
                {isImage && entry.value && (
                  <img src={assetUrl(entry.value)} alt={key} className="h-14 w-auto object-contain rounded border border-gold/30 bg-pearl p-1" />
                )}
                <div className="flex gap-2">
                  <input
                    type={key.includes('token') || key.includes('key') ? 'password' : 'text'}
                    value={entry.value || ''}
                    onChange={(e) => updateVal(key, e.target.value)}
                    className="flex-1 rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-xs min-h-[40px]"
                  />
                  {isImage && (
                    <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/40 bg-sand/50 text-xs font-semibold flex items-center">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) updateVal(key, await adminUploadFile(f, 'image'));
                        }}
                      />
                    </label>
                  )}
                  {key === 'hero_video_url' && (
                    <label className="cursor-pointer px-3 py-2 rounded-xl border border-gold/40 bg-sand/50 text-xs font-semibold flex items-center">
                      Upload MP4
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) updateVal(key, await adminUploadFile(f, 'video'));
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handlePasswordChange} className="gold-card p-5 max-w-md space-y-3">
        <h3 className="font-bold text-navy">{lang === 'hi' ? 'एडमिन पासवर्ड बदलें' : 'Change Admin Password'}</h3>
        {pwdMsg && <p className="text-xs font-semibold text-royal">{pwdMsg}</p>}
        <input type="password" required placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        <input type="password" required minLength={8} placeholder="New Password (min 8 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
        <button type="submit" className="gold-btn px-5 py-2.5 rounded-full text-sm min-h-[44px]">Update Password</button>
      </form>
    </div>
  );
}

export function AdminUsers() {
  const [subTab, setSubTab] = useState<'customers' | 'experts' | 'staff'>('customers');
  const [users, setUsers] = useState<Array<{ id: number; name: string; email: string; role: string }>>([]);
  const [customers, setCustomers] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      mobile: string;
      createdAt: string;
      _count: { consultations: number; orders: number; kundlis: number };
    }>
  >([]);
  const [experts, setExperts] = useState<
    Array<{ id: number; nameEn: string; expertCode?: string | null; email?: string | null; hasLogin?: boolean; active: boolean }>
  >([]);
  const [custQuery, setCustQuery] = useState('');
  const [resetTarget, setResetTarget] = useState<{ kind: 'customers' | 'experts' | 'users'; id: number; label: string } | null>(null);
  const [resetPwd, setResetPwd] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'EDITOR'>('EDITOR');

  const load = useCallback(() => {
    Promise.all([
      adminFetch<{ users: typeof users }>('/api/admin/users'),
      adminFetch<{ customers: typeof customers }>(`/api/admin/customers${custQuery ? `?q=${encodeURIComponent(custQuery)}` : ''}`),
      adminFetch<{ experts: typeof experts }>('/api/admin/experts')
    ])
      .then(([uRes, cRes, eRes]) => {
        setUsers(uRes.users);
        setCustomers(cRes.customers);
        setExperts(eRes.experts);
      })
      .catch(console.error);
  }, [custQuery]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/api/admin/users', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });
    setName('');
    setEmail('');
    setPassword('');
    load();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetMsg('');
    await adminFetch(`/api/admin/${resetTarget.kind}/${resetTarget.id}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ password: resetPwd })
    });
    setResetMsg(`Password updated for ${resetTarget.label}: ${resetPwd}`);
    setResetPwd('');
    setResetTarget(null);
    load();
  };

  return (
    <div className="space-y-5">
      {resetMsg && (
        <div className="p-3 rounded-xl bg-pista text-emerald text-xs font-semibold border border-emerald/30 flex items-center justify-between">
          <span>{resetMsg}</span>
          <button type="button" onClick={() => setResetMsg('')} className="underline ml-3">Dismiss</button>
        </div>
      )}

      {resetTarget && (
        <form onSubmit={handleResetPassword} className="gold-card p-4 flex flex-wrap items-center gap-3 bg-sky-soft/40">
          <span className="text-xs font-bold text-navy">Set Password for {resetTarget.label}:</span>
          <input
            type="text"
            required
            minLength={6}
            value={resetPwd}
            onChange={(e) => setResetPwd(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-xs min-w-[200px]"
          />
          <button type="submit" className="gold-btn px-4 py-2 rounded-full text-xs font-semibold">Save Password</button>
          <button type="button" onClick={() => { setResetTarget(null); setResetPwd(''); }} className="text-xs text-ruby font-semibold">Cancel</button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('customers')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'customers' ? 'bg-navy text-pearl' : 'bg-pearl border border-gold/35 text-navy'
          }`}
        >
          Customer Logins ({customers.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('experts')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'experts' ? 'bg-navy text-pearl' : 'bg-pearl border border-gold/35 text-navy'
          }`}
        >
          Expert Logins ({experts.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('staff')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'staff' ? 'bg-navy text-pearl' : 'bg-pearl border border-gold/35 text-navy'
          }`}
        >
          Admin & Editor Staff ({users.length})
        </button>
      </div>

      {subTab === 'customers' && (
        <div className="gold-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-bold text-navy">Registered Customer Accounts ({customers.length})</h3>
            <input
              type="text"
              value={custQuery}
              onChange={(e) => setCustQuery(e.target.value)}
              placeholder="Search name, email, or mobile..."
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-xs sm:w-64"
            />
          </div>
          {customers.length === 0 ? (
            <p className="text-xs text-navy/65">No customer accounts found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gold/30 text-navy/70">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Mobile</th>
                    <th className="py-2 pr-3">Activity</th>
                    <th className="py-2 pr-3">Joined</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id} className="border-b border-gold/15 last:border-0">
                      <td className="py-2.5 pr-3 font-semibold text-navy">{c.name}</td>
                      <td className="py-2.5 pr-3">{c.email}</td>
                      <td className="py-2.5 pr-3 font-mono text-xs">{c.mobile}</td>
                      <td className="py-2.5 pr-3 text-xs text-navy/75">
                        {c._count.consultations} Enquiries • {c._count.orders} Orders • {c._count.kundlis} Kundlis
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-navy/65">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => { setResetTarget({ kind: 'customers', id: c.id, label: c.email }); setResetPwd(''); }}
                          className="px-2.5 py-1 rounded-lg bg-sky-soft text-royal text-xs font-semibold"
                        >
                          Set Password
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete customer ${c.name}?`)) return;
                            await adminFetch(`/api/admin/customers/${c.id}`, { method: 'DELETE' });
                            load();
                          }}
                          className="p-1.5 text-ruby hover:bg-ruby/10 rounded-lg align-middle"
                          title="Delete Customer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {subTab === 'experts' && (
        <div className="gold-card p-5 space-y-3">
          <h3 className="font-bold text-navy">Expert Portal Credentials</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-gold/30 text-navy/70">
                  <th className="py-2 pr-3">ID Code</th>
                  <th className="py-2 pr-3">Expert Name</th>
                  <th className="py-2 pr-3">Login Email</th>
                  <th className="py-2 pr-3">Login Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {experts.map((ex) => (
                  <tr key={ex.id} className="border-b border-gold/15 last:border-0">
                    <td className="py-2.5 pr-3 font-mono font-semibold text-royal">{ex.expertCode || '-'}</td>
                    <td className="py-2.5 pr-3 font-semibold text-navy">{ex.nameEn}</td>
                    <td className="py-2.5 pr-3">{ex.email || <span className="text-navy/45">Not set</span>}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          ex.hasLogin ? 'bg-pista text-emerald' : 'bg-sand text-navy/70'
                        }`}
                      >
                        {ex.hasLogin ? 'Active Login' : 'No Password Set'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => { setResetTarget({ kind: 'experts', id: ex.id, label: ex.expertCode || ex.nameEn }); setResetPwd(''); }}
                        className="px-2.5 py-1 rounded-lg bg-sky-soft text-royal text-xs font-semibold"
                      >
                        Set Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-navy/65">To create or reset an Expert password, edit the Expert in the Experts tab.</p>
        </div>
      )}

      {subTab === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <form onSubmit={handleAdd} className="gold-card p-5 space-y-3">
            <h3 className="font-bold text-navy">Add Admin / Editor</h3>
            <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
            <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
            <input required type="password" minLength={8} placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]" />
            <select value={role} onChange={(e) => setRole(e.target.value as 'ADMIN' | 'EDITOR')} className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]">
              <option value="EDITOR">EDITOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button type="submit" className="gold-btn px-5 py-2.5 rounded-full text-sm min-h-[44px]">Create User</button>
          </form>

          <div className="gold-card p-5 space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex justify-between items-center p-3 rounded-xl bg-ivory border border-gold/30 text-sm">
                <div>
                  <p className="font-semibold">{u.name} ({u.role})</p>
                  <p className="text-xs text-navy/70">{u.email}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => { setResetTarget({ kind: 'users', id: u.id, label: u.email }); setResetPwd(''); }}
                    className="px-2.5 py-1 rounded-lg bg-sky-soft text-royal text-xs font-semibold"
                  >
                    Set Password
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminFetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
                      load();
                    }}
                    className="p-2 text-ruby min-w-[40px] min-h-[40px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
