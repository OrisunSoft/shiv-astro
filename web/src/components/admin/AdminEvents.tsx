'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Calendar, MapPin, Phone, User } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import { TranslateBar } from './TranslateBar';

interface ExpertLite {
  id: number;
  nameEn: string;
  nameHi: string | null;
  expertCode?: string | null;
}

interface EventRecord {
  id?: number;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  venueEn: string;
  venueHi: string;
  contactPerson: string;
  contactPhone: string;
  eventDate: string;
  featured: boolean;
  active: boolean;
  expertIds: number[];
  experts?: Array<{ expert: ExpertLite }>;
}

const emptyEvent = (): EventRecord => ({
  titleEn: '',
  titleHi: '',
  descriptionEn: '',
  descriptionHi: '',
  venueEn: '',
  venueHi: '',
  contactPerson: '',
  contactPhone: '',
  eventDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
  featured: true,
  active: true,
  expertIds: []
});

export function AdminEvents({ lang }: { lang: 'en' | 'hi' }) {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [experts, setExperts] = useState<ExpertLite[]>([]);
  const [form, setForm] = useState<EventRecord>(emptyEvent());
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    Promise.all([
      adminFetch<{ events: EventRecord[] }>('/api/admin/events'),
      adminFetch<{ experts: ExpertLite[] }>('/api/admin/experts')
    ])
      .then(([evRes, exRes]) => {
        setEvents(evRes.events);
        setExperts(exRes.experts);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleExpert = (id: number) => {
    setForm((f) => ({
      ...f,
      expertIds: f.expertIds.includes(id) ? f.expertIds.filter((x) => x !== id) : [...f.expertIds, id]
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    if (form.id) {
      await adminFetch(`/api/admin/events/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await adminFetch('/api/admin/events', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm(emptyEvent());
    setMsg(lang === 'hi' ? 'कार्यक्रम सहेजा गया!' : 'Event saved!');
    load();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(lang === 'hi' ? 'क्या आप यह कार्यक्रम हटाना चाहते हैं?' : 'Delete this event?')) return;
    await adminFetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    if (form.id === id) setForm(emptyEvent());
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSave} className="lg:col-span-7 gold-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-navy">
            {form.id ? (lang === 'hi' ? 'कार्यक्रम संपादित करें' : 'Edit Event') : lang === 'hi' ? 'नया कार्यक्रम जोड़ें' : 'Add Upcoming Event'}
          </h3>
          <button type="button" onClick={() => setForm(emptyEvent())} className="text-xs text-royal inline-flex items-center gap-1 font-semibold">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {msg && <p className="text-xs text-emerald font-semibold">{msg}</p>}

        <TranslateBar
          adminLang={lang}
          enValue={form.titleEn}
          hiValue={form.titleHi}
          onApply={(r) => setForm((f) => ({ ...f, titleEn: r.en ?? f.titleEn, titleHi: r.hi ?? f.titleHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Event Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm" />
          <input placeholder="कार्यक्रम शीर्षक (HI)" value={form.titleHi || ''} onChange={(e) => setForm({ ...form, titleHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm" />
        </div>

        <TranslateBar
          adminLang={lang}
          enValue={form.descriptionEn}
          hiValue={form.descriptionHi}
          onApply={(r) => setForm((f) => ({ ...f, descriptionEn: r.en ?? f.descriptionEn, descriptionHi: r.hi ?? f.descriptionHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea rows={2} placeholder="Description (EN)" value={form.descriptionEn || ''} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="विवरण (HI)" value={form.descriptionHi || ''} onChange={(e) => setForm({ ...form, descriptionHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm" />
        </div>

        <TranslateBar
          adminLang={lang}
          enValue={form.venueEn}
          hiValue={form.venueHi}
          onApply={(r) => setForm((f) => ({ ...f, venueEn: r.en ?? f.venueEn, venueHi: r.hi ?? f.venueHi }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Venue Address (EN)" value={form.venueEn} onChange={(e) => setForm({ ...form, venueEn: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm" />
          <input placeholder="स्थान / पता (HI)" value={form.venueHi || ''} onChange={(e) => setForm({ ...form, venueHi: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <input required placeholder="Venue Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5" />
          <input required placeholder="Contact Phone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5" />
          <input required type="datetime-local" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="rounded-xl border border-gold/40 bg-ivory px-3 py-2.5" />
        </div>

        {/* Multi-Expert Assignment */}
        <div className="p-3.5 rounded-xl bg-sky-soft/50 border border-royal/20 space-y-2">
          <p className="text-xs font-bold text-navy">
            {lang === 'hi' ? 'विशेषज्ञ चुनें (एक या अधिक)' : 'Assign Experts (Select Multiple)'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {experts.map((ex) => (
              <label key={ex.id} className="flex items-center gap-2 text-xs bg-pearl px-3 py-2 rounded-lg border border-gold/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.expertIds.includes(ex.id)}
                  onChange={() => toggleExpert(ex.id)}
                />
                <span className="font-medium text-navy truncate">{ex.nameEn}</span>
                {ex.expertCode && <span className="text-[10px] font-mono text-royal ml-auto">{ex.expertCode}</span>}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Featured on Home
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Active
          </label>
        </div>

        <button type="submit" className="gold-btn px-6 py-2.5 rounded-full text-sm min-h-[44px]">
          {lang === 'hi' ? 'कार्यक्रम सहेजें' : 'Save Event'}
        </button>
      </form>

      <div className="lg:col-span-5 gold-card p-5 space-y-3">
        <h3 className="font-bold text-navy">Events ({events.length})</h3>
        {events.map((ev) => (
          <div key={ev.id} className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${form.id === ev.id ? 'bg-sky-soft border-royal' : 'bg-ivory border-gold/30'}`}>
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setForm({
                    id: ev.id,
                    titleEn: ev.titleEn,
                    titleHi: ev.titleHi || '',
                    descriptionEn: ev.descriptionEn || '',
                    descriptionHi: ev.descriptionHi || '',
                    venueEn: ev.venueEn,
                    venueHi: ev.venueHi || '',
                    contactPerson: ev.contactPerson,
                    contactPhone: ev.contactPhone,
                    eventDate: new Date(ev.eventDate).toISOString().slice(0, 16),
                    featured: ev.featured,
                    active: ev.active,
                    expertIds: (ev.experts || []).map((x) => x.expert.id)
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left flex-1"
              >
                <p className="font-bold text-navy text-sm">{ev.titleEn}</p>
                <p className="text-royal flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3 h-3" /> {new Date(ev.eventDate).toLocaleString()}
                </p>
                <p className="text-navy/75 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" /> {ev.venueEn}
                </p>
                <p className="text-navy/75 flex items-center gap-1 mt-0.5">
                  <User className="w-3 h-3" /> {ev.contactPerson} • <Phone className="w-3 h-3" /> {ev.contactPhone}
                </p>
                <p className="text-[11px] text-emerald font-semibold mt-1">
                  Experts: {(ev.experts || []).map((x) => x.expert.nameEn).join(', ') || 'None'}
                </p>
              </button>
              <button type="button" onClick={() => ev.id && handleDelete(ev.id)} className="p-1.5 text-ruby">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
