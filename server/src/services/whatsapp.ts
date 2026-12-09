import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

export function buildWaMeLink(phone: string, text: string): string {
  const normalized = normalizeIndianPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

async function getWhatsAppConfig() {
  const rows = await prisma.setting.findMany({
    where: { key: { in: ['whatsapp_number', 'whatsapp_api_token', 'whatsapp_phone_number_id', 'whatsapp_mode'] } }
  });
  const map = new Map(rows.map((r) => [r.key, r.value || '']));
  return {
    adminNumber: map.get('whatsapp_number') || '919876543210',
    apiToken: map.get('whatsapp_api_token') || env.WHATSAPP_API_TOKEN,
    phoneNumberId: map.get('whatsapp_phone_number_id') || env.WHATSAPP_PHONE_NUMBER_ID,
    mode: (map.get('whatsapp_mode') || env.WHATSAPP_MODE || 'link') as 'api' | 'link'
  };
}

export async function sendWhatsAppMessage(params: {
  toNumber: string;
  template: string;
  text: string;
  payload?: Record<string, unknown>;
}): Promise<{ status: 'SENT' | 'LINK_FALLBACK' | 'FAILED'; waLink: string; error?: string }> {
  const config = await getWhatsAppConfig();
  const normalized = normalizeIndianPhone(params.toNumber);
  const waLink = buildWaMeLink(normalized, params.text);

  if (config.mode !== 'api' || !config.apiToken || !config.phoneNumberId) {
    await prisma.messageLog.create({
      data: {
        toNumber: normalized,
        template: params.template,
        payload: { ...(params.payload || {}), text: params.text, waLink },
        status: 'LINK_FALLBACK'
      }
    });
    return { status: 'LINK_FALLBACK', waLink };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${config.phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: normalized,
        type: 'text',
        text: { body: params.text }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      await prisma.messageLog.create({
        data: {
          toNumber: normalized,
          template: params.template,
          payload: { ...(params.payload || {}), text: params.text, waLink },
          status: 'FAILED',
          error: errText.slice(0, 1000)
        }
      });
      return { status: 'FAILED', waLink, error: errText };
    }

    await prisma.messageLog.create({
      data: {
        toNumber: normalized,
        template: params.template,
        payload: { ...(params.payload || {}), text: params.text, waLink },
        status: 'SENT'
      }
    });
    return { status: 'SENT', waLink };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown WhatsApp error';
    await prisma.messageLog.create({
      data: {
        toNumber: normalized,
        template: params.template,
        payload: { ...(params.payload || {}), text: params.text, waLink },
        status: 'FAILED',
        error: message
      }
    });
    return { status: 'FAILED', waLink, error: message };
  }
}

export async function getAdminWhatsAppNumber(): Promise<string> {
  const config = await getWhatsAppConfig();
  return config.adminNumber;
}
