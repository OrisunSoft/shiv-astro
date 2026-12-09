import crypto from 'crypto';
import { env } from '../lib/env.js';

export function generateDownloadToken(orderId: number, bookId: number): { token: string; expiresAt: Date } {
  const nonce = crypto.randomBytes(16).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const payload = `${orderId}.${bookId}.${expiresAt.getTime()}.${nonce}`;
  const sig = crypto.createHmac('sha256', env.SIGNED_URL_SECRET).update(payload).digest('hex');
  const token = Buffer.from(`${payload}.${sig}`).toString('base64url');
  return { token, expiresAt };
}

export function verifyDownloadToken(token: string): { orderId: number; bookId: number; expiresAt: number } | null {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split('.');
    if (parts.length !== 5) return null;
    const [orderIdStr, bookIdStr, expStr, nonce, sig] = parts;
    const payload = `${orderIdStr}.${bookIdStr}.${expStr}.${nonce}`;
    const expectedSig = crypto.createHmac('sha256', env.SIGNED_URL_SECRET).update(payload).digest('hex');
    const sigBuf = Buffer.from(sig, 'hex');
    const expBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const expiresAt = Number(expStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      return null;
    }
    return {
      orderId: Number(orderIdStr),
      bookId: Number(bookIdStr),
      expiresAt
    };
  } catch {
    return null;
  }
}
