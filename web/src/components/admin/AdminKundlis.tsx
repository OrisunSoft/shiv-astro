'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Trash2, FileText } from 'lucide-react';
import { API_URL } from '@/lib/api';
import { KundliResponse } from '@/lib/types';
import { downloadKundliPdf } from '@/components/KundliPdfGenerator';

interface SavedKundliItem {
  id: number;
  name: string;
  birthDate: string;
  birthTime: string;
  city: string;
  nakshatra: string;
  chartData: KundliResponse;
  createdAt: string;
}

export function AdminKundlis({ lang }: { lang: 'en' | 'hi' }) {
  const isHi = lang === 'hi';
  const [list, setList] = useState<SavedKundliItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/kundli/list`, { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setList(json.kundlis || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async (id: number) => {
    if (!window.confirm(isHi ? 'क्या आप इस कुंडली को हटाना चाहते हैं?' : 'Delete this generated Kundli?')) return;
    await fetch(`${API_URL}/api/kundli/${id}`, { method: 'DELETE', credentials: 'include' });
    await load();
  };

  const filtered = list.filter((k) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${k.name} ${k.city} ${k.nakshatra}`.toLowerCase().includes(q);
  });

  return (
    <div className="gold-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="font-bold text-navy flex items-center gap-2">
          <FileText className="w-5 h-5 text-royal" />
          {isHi ? `निर्मित कुंडलियाँ (${filtered.length})` : `All Generated Kundlis (${filtered.length})`}
        </h3>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isHi ? 'नाम, शहर या नक्षत्र खोजें...' : 'Search name, city, or nakshatra...'}
          className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-xs sm:w-64"
        />
      </div>

      {loading ? (
        <p className="text-xs text-navy/65">{isHi ? 'लोड हो रहा है...' : 'Loading...'}</p>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-navy/65">{isHi ? 'कोई कुंडली नहीं मिली।' : 'No generated Kundlis found.'}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((k) => (
            <div key={k.id} className="p-4 rounded-2xl bg-ivory border border-gold/30 space-y-2.5">
              <div>
                <p className="font-bold text-navy text-sm">{k.name}</p>
                <p className="text-xs text-navy/75">
                  {k.birthDate} {k.birthTime} • {k.city}
                </p>
                <p className="text-xs text-royal font-semibold mt-1">
                  {isHi ? 'नक्षत्र:' : 'Nakshatra:'} {k.nakshatra}
                </p>
                <p className="text-[11px] text-navy/55 mt-0.5">
                  {new Date(k.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-gold/20">
                <button
                  type="button"
                  onClick={() => void downloadKundliPdf(k.chartData)}
                  className="flex-1 gold-btn px-3 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isHi ? 'PDF डाउनलोड' : 'Download PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(k.id)}
                  className="p-2 rounded-full border border-ruby/30 text-ruby hover:bg-ruby/10"
                  title={isHi ? 'हटाएं' : 'Delete'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
