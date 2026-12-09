import crypto from 'crypto';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';

export type SourceLang = 'en' | 'hi' | 'hinglish';
export type TargetLang = 'en' | 'hi';

interface TranslateResult {
  en?: string;
  hi?: string;
  cached?: boolean;
}

const translationCache = new Map<string, TranslateResult>();

const HINGLISH_GLOSSARY: Record<string, string> = {
  aap: 'आप',
  aapka: 'आपका',
  aapki: 'आपकी',
  aapke: 'आपके',
  hum: 'हम',
  hamari: 'हमारी',
  hamara: 'हमारा',
  hamare: 'हमारे',
  main: 'मैं',
  me: 'में',
  mein: 'में',
  ka: 'का',
  ki: 'की',
  ke: 'के',
  ko: 'को',
  se: 'से',
  par: 'पर',
  aur: 'और',
  ya: 'या',
  hai: 'है',
  hain: 'हैं',
  ho: 'हो',
  hoga: 'होगा',
  hogi: 'होगी',
  kar: 'कर',
  kare: 'करें',
  karen: 'करें',
  karna: 'करना',
  ke_liye: 'के लिए',
  liye: 'लिए',
  sahi: 'सही',
  shubh: 'शुभ',
  labh: 'लाभ',
  kundli: 'कुंडली',
  janam: 'जन्म',
  janma: 'जन्म',
  rashi: 'राशि',
  graha: 'ग्रह',
  navagraha: 'नवग्रह',
  nakshatra: 'नक्षत्र',
  dosha: 'दोष',
  dosh: 'दोष',
  nivaran: 'निवारण',
  shanti: 'शांति',
  mool: 'मूल',
  kaalsarp: 'कालसर्प',
  pitra: 'पितृ',
  manglik: 'मांगलिक',
  vivah: 'विवाह',
  shadi: 'शादी',
  muhurat: 'मुहूर्त',
  muhurta: 'मुहूर्त',
  puja: 'पूजा',
  pooja: 'पूजा',
  path: 'पाठ',
  katha: 'कथा',
  sunderkand: 'सुंदरकांड',
  ramkatha: 'रामकथा',
  bhagwat: 'भागवत',
  jyotish: 'ज्योतिष',
  vastu: 'वास्तु',
  ratna: 'रत्न',
  gem: 'रत्न',
  rudraksha: 'रुद्राक्ष',
  yantra: 'यंत्र',
  mantra: 'मंत्र',
  upay: 'उपाय',
  samadhan: 'समाधान',
  margdarshan: 'मार्गदर्शन',
  paramarsh: 'परामर्श',
  prabhav: 'प्रभाव',
  shani: 'शनि',
  guru: 'गुरु',
  surya: 'सूर्य',
  chandra: 'चंद्र',
  mangal: 'मंगल',
  budh: 'बुध',
  shukra: 'शुक्र',
  rahu: 'राहु',
  ketu: 'केतु',
  lagna: 'लग्न',
  dasha: 'दशा',
  mahadasha: 'महादशा',
  antardasha: 'अंतर्दशा',
  acharya: 'आचार्य',
  pandit: 'पंडित',
  shiv: 'शिव',
  astro: 'एस्ट्रो',
  group: 'ग्रुप',
  dharmik: 'धार्मिक',
  anushthan: 'अनुष्ठान',
  namkaran: 'नामकरण',
  sanskar: 'संस्कार',
  namaste: 'नमस्ते',
  dhanyawad: 'धन्यवाद',
  sampark: 'संपर्क',
  aaj: 'आज',
  abhi: 'अभी',
  online: 'ऑनलाइन'
};

function transliterateWordToDevanagari(word: string): string {
  const lower = word.toLowerCase();
  if (HINGLISH_GLOSSARY[lower]) return HINGLISH_GLOSSARY[lower];
  if (!/^[a-z]+$/i.test(word)) return word;

  const cons: Array<[string, string]> = [
    ['ksh', 'क्ष'],
    ['gya', 'ज्ञ'],
    ['shh', 'ष'],
    ['kh', 'ख'],
    ['gh', 'घ'],
    ['chh', 'छ'],
    ['ch', 'च'],
    ['jh', 'झ'],
    ['th', 'थ'],
    ['dh', 'ध'],
    ['ph', 'फ'],
    ['bh', 'भ'],
    ['sh', 'श'],
    ['k', 'क'],
    ['g', 'ग'],
    ['j', 'ज'],
    ['t', 'त'],
    ['d', 'द'],
    ['n', 'न'],
    ['p', 'प'],
    ['f', 'फ'],
    ['b', 'ब'],
    ['m', 'म'],
    ['y', 'य'],
    ['r', 'र'],
    ['l', 'ल'],
    ['v', 'व'],
    ['w', 'व'],
    ['s', 'स'],
    ['h', 'ह']
  ];
  const indepVowels: Array<[string, string]> = [
    ['aa', 'आ'],
    ['ai', 'ऐ'],
    ['au', 'औ'],
    ['ee', 'ई'],
    ['oo', 'ऊ'],
    ['a', 'अ'],
    ['i', 'इ'],
    ['u', 'उ'],
    ['e', 'ए'],
    ['o', 'ओ']
  ];
  const matras: Array<[string, string]> = [
    ['aa', 'ा'],
    ['ai', 'ै'],
    ['au', 'ौ'],
    ['ee', 'ी'],
    ['oo', 'ू'],
    ['a', ''],
    ['i', 'ि'],
    ['u', 'ु'],
    ['e', 'े'],
    ['o', 'ो']
  ];

  let out = '';
  let i = 0;
  while (i < lower.length) {
    let matched = false;
    if (i === 0) {
      for (const [pat, dev] of indepVowels) {
        if (lower.startsWith(pat, i)) {
          out += dev;
          i += pat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }
    for (const [pat, dev] of cons) {
      if (lower.startsWith(pat, i)) {
        out += dev;
        i += pat.length;
        for (const [vPat, matra] of matras) {
          if (lower.startsWith(vPat, i)) {
            out += matra;
            i += vPat.length;
            break;
          }
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      for (const [pat, matra] of matras) {
        if (lower.startsWith(pat, i)) {
          out += matra;
          i += pat.length;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      out += lower[i];
      i++;
    }
  }
  return out;
}

function hinglishToDevanagari(text: string): string {
  // Preserve HTML tags if present
  return text
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<') && part.endsWith('>')) return part;
      return part.replace(/[A-Za-z]+/g, (w) => transliterateWordToDevanagari(w));
    })
    .join('');
}

async function googleTranslateFree(text: string, sl: 'en' | 'hi' | 'auto', tl: 'en' | 'hi'): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(
      text
    )}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown[];
    const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
    const joined = segments.map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : '')).join('').trim();
    return joined || null;
  } catch {
    return null;
  }
}

async function translateHtmlPreservingTags(
  text: string,
  fn: (plain: string) => Promise<string>
): Promise<string> {
  if (!/<[a-z][\s\S]*>/i.test(text)) {
    return fn(text);
  }
  const parts = text.split(/(<[^>]+>)/g);
  const out: string[] = [];
  for (const part of parts) {
    if (!part || (part.startsWith('<') && part.endsWith('>'))) {
      out.push(part);
    } else if (!part.trim()) {
      out.push(part);
    } else {
      out.push(await fn(part));
    }
  }
  return out.join('');
}

async function translateWithoutApi(text: string, from: SourceLang, target: TargetLang): Promise<string> {
  if (from === 'hinglish') {
    const hiText = hinglishToDevanagari(text);
    if (target === 'hi') {
      // Polish via free translator if available, otherwise return clean Devanagari conversion
      const polished = await translateHtmlPreservingTags(hiText, async (seg) => {
        const tr = await googleTranslateFree(seg, 'hi', 'hi');
        return tr || seg;
      });
      return polished || hiText;
    }
    // target === 'en'
    const enText = await translateHtmlPreservingTags(hiText, async (seg) => {
      const tr = await googleTranslateFree(seg, 'hi', 'en');
      return tr || seg;
    });
    return enText || text;
  }

  if (from === target) return text;

  const translated = await translateHtmlPreservingTags(text, async (seg) => {
    const tr = await googleTranslateFree(seg, from, target);
    return tr || seg;
  });
  return translated || text;
}

async function getGeminiKey(): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key: 'gemini_api_key' } });
  return row?.value || env.GEMINI_API_KEY || '';
}

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const output = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!output) {
    throw new Error('Empty response from translation service');
  }
  return output;
}

function splitHtmlParagraphs(html: string): string[] {
  const blocks = html.match(/<(p|h[1-6]|li|blockquote)[^>]*>[\s\S]*?<\/\1>/gi);
  if (!blocks || blocks.length <= 1) return [html];
  return blocks;
}

async function translateSingleTarget(text: string, from: SourceLang, target: TargetLang, apiKey: string): Promise<string> {
  if (!apiKey) {
    return translateWithoutApi(text, from, target);
  }
  try {
    const fromLabel =
      from === 'hinglish'
        ? 'Hinglish (romanised Hindi mixed with English)'
        : from === 'hi'
          ? 'Hindi (Devanagari)'
          : 'English';
    const targetLabel = target === 'hi' ? 'Devanagari Hindi (शुद्ध एवं सरल हिंदी)' : 'clear, respectful English';

    const prompt = [
      `Translate the following text from ${fromLabel} into ${targetLabel}.`,
      'Rules:',
      '- Keep Vedic astrology terms accurate and natural (rashi / राशि, graha / ग्रह, nakshatra / नक्षत्र, dosha / दोष, kundli / कुंडली, muhurta / मुहूर्त).',
      '- Keep the tone respectful, calm, and simple.',
      '- Do not add or remove any information, commentary, or markdown fences.',
      '- If the input contains HTML tags or links (<p>, <h2>, <a>, <strong>, etc.), preserve all HTML tags and attributes exactly as they are and translate only the human-readable text inside.',
      '- Return ONLY the translated text.',
      '',
      'Text:',
      text
    ].join('\n');

    return await callGemini(prompt, apiKey);
  } catch {
    return translateWithoutApi(text, from, target);
  }
}

export async function translateText(params: {
  text: string;
  from: SourceLang;
  to: TargetLang[];
}): Promise<TranslateResult> {
  const clean = params.text.trim();
  if (!clean) return {};

  const targets = Array.from(new Set(params.to)).sort();
  const cacheKey = crypto
    .createHash('sha256')
    .update(`${params.from}:${targets.join(',')}:${clean}`)
    .digest('hex');

  const cached = translationCache.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const apiKey = await getGeminiKey();
  const isLongHtml = clean.length > 1200 && /<[a-z][\s\S]*>/i.test(clean);
  const result: TranslateResult = {};

  for (const target of targets) {
    if (isLongHtml) {
      const blocks = splitHtmlParagraphs(clean);
      const translatedBlocks: string[] = [];
      for (const block of blocks) {
        translatedBlocks.push(await translateSingleTarget(block, params.from, target, apiKey));
      }
      result[target] = translatedBlocks.join('\n');
    } else {
      result[target] = await translateSingleTarget(clean, params.from, target, apiKey);
    }
  }

  translationCache.set(cacheKey, result);
  return result;
}
