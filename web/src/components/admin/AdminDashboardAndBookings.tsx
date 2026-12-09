'use client';

import { useEffect, useState, useCallback } from 'react';
import { Download, RefreshCw, MessageCircle } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import { API_URL } from '@/lib/api';

interface DashboardData {
  todayBookings: number;
  newBookingsCount: number;
  pendingOrders: number;
  monthlyRevenue: number;
  failedWhatsApp: number;
  recentMessages: Array<{ id: number; name: string; mobile: string; message: string; createdAt: string }>;
}

export function AdminDashboard({ lang, onNavigate }: { lang: 'en' | 'hi'; onNavigate?: (tab: 'bookings' | 'experts' | 'books' | 'products' | 'orders' | 'blog') => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    adminFetch<DashboardData>('/api/admin/dashboard')
      .then(setData)
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="text-ruby text-sm">{err}</p>;
  if (!data) return <p className="text-sm text-navy/60">Loading...</p>;

  const cards = [
    { label: lang === 'hi' ? 'आज की बुकिंग्स' : "Today's Bookings", val: data.todayBookings, bg: 'bg-sky-soft border-royal/20' },
    { label: lang === 'hi' ? 'लंबित ऑर्डर' : 'Pending Orders', val: data.pendingOrders, bg: 'bg-sun/15 border-gold/35' },
    { label: lang === 'hi' ? 'मासिक आय' : 'Monthly Revenue', val: `₹${data.monthlyRevenue.toLocaleString('en-IN')}`, bg: 'bg-pista border-pista-deep/20' },
    { label: lang === 'hi' ? 'विफल WhatsApp संदेश' : 'Failed WhatsApp', val: data.failedWhatsApp, bg: 'bg-pearl border-ruby/20' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={i} className={`rounded-2xl border p-4 sm:p-5 shadow-soft ${c.bg}`}>
            <p className="text-xs font-medium text-navy/75">{c.label}</p>
            <p className="text-xl sm:text-2xl font-bold text-navy mt-1">{c.val}</p>
          </div>
        ))}
      </div>

      {onNavigate && (
        <div className="gold-card p-4 flex flex-wrap gap-2.5 items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-navy/70 mr-2">
            {lang === 'hi' ? 'त्वरित कार्य:' : 'Quick Actions:'}
          </span>
          {(
            [
              { tab: 'bookings', label: lang === 'hi' ? 'बुकिंग्स देखें' : 'View Bookings' },
              { tab: 'experts', label: lang === 'hi' ? '+ विशेषज्ञ जोड़ें' : '+ Manage Experts' },
              { tab: 'books', label: lang === 'hi' ? '+ पुस्तक जोड़ें' : '+ Manage Books' },
              { tab: 'products', label: lang === 'hi' ? '+ रत्न जोड़ें' : '+ Manage Products' },
              { tab: 'blog', label: lang === 'hi' ? '+ नया ब्लॉग' : '+ Write Blog' }
            ] as const
          ).map((q) => (
            <button
              key={q.tab}
              type="button"
              onClick={() => onNavigate(q.tab)}
              className="px-3.5 py-2 rounded-full bg-sky-soft hover:bg-navy hover:text-pearl text-navy text-xs font-semibold border border-royal/20 transition-colors min-h-[38px]"
            >
              {q.label}
            </button>
          ))}
        </div>
      )}

      <div className="gold-card p-5">
        <h3 className="font-bold text-navy mb-3">
          {lang === 'hi' ? 'हाल के संपर्क संदेश' : 'Recent Contact Messages'}
        </h3>
        {data.recentMessages.length === 0 ? (
          <p className="text-sm text-navy/60">{lang === 'hi' ? 'कोई संदेश नहीं।' : 'No messages yet.'}</p>
        ) : (
          <div className="divide-y divide-gold/20">
            {data.recentMessages.map((m) => (
              <div key={m.id} className="py-3 text-sm">
                <p className="font-semibold text-navy">
                  {m.name} <span className="text-xs text-royal">({m.mobile})</span>
                </p>
                <p className="text-navy/80 mt-0.5">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConsultationRow {
  id: number;
  name: string;
  place: string;
  mobile: string;
  birthDate: string;
  birthTime: string | null;
  question: string | null;
  language: string;
  status: string;
  notes: string | null;
  expertId: number | null;
  expert: { id: number; nameEn: string; nameHi: string | null } | null;
  createdAt: string;
}

export function AdminBookings({ lang }: { lang: 'en' | 'hi' }) {
  const [rows, setRows] = useState<ConsultationRow[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    adminFetch<{ consultations: ConsultationRow[] }>(`/api/admin/consultations?${params.toString()}`)
      .then((res) => setRows(res.consultations))
      .catch(console.error);
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  const updateRow = async (id: number, patch: { status?: string; notes?: string }) => {
    await adminFetch(`/api/admin/consultations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={lang === 'hi' ? 'नाम, शहर या मोबाइल खोजें...' : 'Search name, city, mobile...'}
            className="rounded-xl border border-gold/40 bg-pearl px-3.5 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-gold/40 bg-pearl px-3 py-2 text-sm"
          >
            <option value="">{lang === 'hi' ? 'सभी स्थिति' : 'All Statuses'}</option>
            {['NEW', 'CONTACTED', 'CONFIRMED', 'DONE', 'CANCELLED'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <a
          href={`${API_URL}/api/admin/consultations/export`}
          className="px-4 py-2 rounded-full border border-gold/50 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </a>
      </div>

      <div className="gold-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-sand/60 text-navy text-xs uppercase">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">{lang === 'hi' ? 'नाम / स्थान' : 'Name / Place'}</th>
              <th className="p-3">{lang === 'hi' ? 'जन्म विवरण' : 'Birth Details'}</th>
              <th className="p-3">{lang === 'hi' ? 'विशेषज्ञ' : 'Expert'}</th>
              <th className="p-3">{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
              <th className="p-3">{lang === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/20">
            {rows.map((r) => {
              const waNum = r.mobile.replace(/\D/g, '');
              const waText =
                r.language === 'hi'
                  ? `नमस्ते ${r.name} जी, शिव एस्ट्रो से आपकी परामर्श बुकिंग #${r.id} के संबंध में संपर्क किया जा रहा है।`
                  : `Namaste ${r.name}, reaching out from ShivAstro regarding your consultation booking #${r.id}.`;
              return (
                <tr key={r.id}>
                  <td className="p-3 font-semibold">#{r.id}</td>
                  <td className="p-3">
                    <p className="font-semibold text-navy">{r.name}</p>
                    <p className="text-xs text-navy/70">
                      {r.place} • {r.mobile}
                    </p>
                    {r.question && <p className="text-xs text-royal mt-1 max-w-xs">{r.question}</p>}
                  </td>
                  <td className="p-3 text-xs">
                    {r.birthDate.slice(0, 10)}
                    {r.birthTime ? ` • ${r.birthTime}` : ''}
                  </td>
                  <td className="p-3 text-xs">{r.expert ? r.expert.nameEn : 'Any'}</td>
                  <td className="p-3">
                    <select
                      value={r.status}
                      onChange={(e) => updateRow(r.id, { status: e.target.value })}
                      className="rounded-lg border border-gold/40 bg-ivory px-2 py-1 text-xs font-medium"
                    >
                      {['NEW', 'CONTACTED', 'CONFIRMED', 'DONE', 'CANCELLED'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <a
                      href={`https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald text-pearl text-xs font-medium"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface MessageLogRow {
  id: number;
  toNumber: string;
  template: string;
  status: string;
  error: string | null;
  createdAt: string;
}

export function AdminMessages({ lang }: { lang: 'en' | 'hi' }) {
  const [rows, setRows] = useState<MessageLogRow[]>([]);

  const load = useCallback(() => {
    adminFetch<{ messages: MessageLogRow[] }>('/api/admin/messages')
      .then((res) => setRows(res.messages))
      .catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const retry = async (id: number) => {
    await adminFetch(`/api/admin/messages/${id}/retry`, { method: 'POST' });
    load();
  };

  return (
    <div className="gold-card overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-sand/60 text-navy text-xs uppercase">
          <tr>
            <th className="p-3">#</th>
            <th className="p-3">{lang === 'hi' ? 'नंबर' : 'To Number'}</th>
            <th className="p-3">{lang === 'hi' ? 'टेम्पलेट' : 'Template'}</th>
            <th className="p-3">{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
            <th className="p-3">{lang === 'hi' ? 'समय' : 'Time'}</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gold/20">
          {rows.map((m) => (
            <tr key={m.id}>
              <td className="p-3">#{m.id}</td>
              <td className="p-3 font-mono text-xs">{m.toNumber}</td>
              <td className="p-3 text-xs">{m.template}</td>
              <td className="p-3">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    m.status === 'SENT'
                      ? 'bg-emerald/15 text-emerald'
                      : m.status === 'FAILED'
                        ? 'bg-ruby/15 text-ruby'
                        : 'bg-sand text-navy'
                  }`}
                >
                  {m.status}
                </span>
                {m.error && <p className="text-[11px] text-ruby mt-1 max-w-xs truncate">{m.error}</p>}
              </td>
              <td className="p-3 text-xs">{new Date(m.createdAt).toLocaleString()}</td>
              <td className="p-3">
                <button
                  type="button"
                  onClick={() => retry(m.id)}
                  className="px-2.5 py-1 rounded-full border border-gold/40 text-xs inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Retry
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
