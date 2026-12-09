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

  return callGemini(prompt, apiKey);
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
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment or Admin Settings');
  }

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
