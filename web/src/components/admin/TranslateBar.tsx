'use client';

import { useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';

export type SourceMode = 'en' | 'hi' | 'hinglish';

export function TranslateBar({
  enValue,
  hiValue,
  onApply,
  adminLang = 'en'
}: {
  enValue: string;
  hiValue: string;
  onApply: (result: { en?: string; hi?: string }) => void;
  adminLang?: 'en' | 'hi';
}) {
  const [source, setSource] = useState<SourceMode>('hinglish');
  const [hinglishInput, setHinglishInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasTranslated, setHasTranslated] = useState(false);

  const handleTranslate = async () => {
    setError('');
    const text = source === 'hinglish' ? hinglishInput.trim() : source === 'en' ? enValue.trim() : hiValue.trim();
    if (!text) {
      setError(adminLang === 'hi' ? 'कृपया अनुवाद करने के लिए पहले पाठ लिखें।' : 'Please enter text to translate first.');
      return;
    }

    const to: Array<'en' | 'hi'> =
      source === 'hinglish' ? ['en', 'hi'] : source === 'en' ? ['hi'] : ['en'];

    setLoading(true);
    try {
      const res = await adminFetch<{ en?: string; hi?: string }>('/api/admin/translate', {
        method: 'POST',
        body: JSON.stringify({ text, from: source, to })
      });
      onApply(res);
      setHasTranslated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-2.5 rounded-xl bg-sand/60 border border-gold/40 space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold text-navy">
            {adminLang === 'hi' ? 'भाषा चुनें:' : 'Write in:'}
          </span>
          {(['en', 'hi', 'hinglish'] as SourceMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSource(mode)}
              className={`px-2.5 py-1 rounded-full font-medium border ${
                source === mode ? 'bg-navy text-pearl border-navy' : 'bg-pearl text-navy border-gold/40'
              }`}
            >
              {mode === 'en' ? 'English' : mode === 'hi' ? 'Hindi' : 'Hinglish'}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleTranslate}
          className="gold-btn px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 font-semibold disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{adminLang === 'hi' ? 'अनुवाद हो रहा है...' : 'Translating...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {hasTranslated
                  ? adminLang === 'hi'
                    ? 'पुनः अनुवाद करें'
                    : 'Translate again'
                  : adminLang === 'hi'
                    ? 'दूसरी भाषा स्वतः भरें'
                    : 'Auto-fill other language'}
              </span>
            </>
          )}
        </button>
      </div>

      {source === 'hinglish' && (
        <input
          type="text"
          value={hinglishInput}
          onChange={(e) => setHinglishInput(e.target.value)}
          placeholder="Type Hinglish here (e.g. aapki kundli me shani ka prabhav)..."
          className="w-full rounded-lg border border-gold/40 bg-pearl px-3 py-1.5 text-xs"
        />
      )}

      {error && <p className="text-ruby font-medium">{error}</p>}
    </div>
  );
}
