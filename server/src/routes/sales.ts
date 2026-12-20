import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { getPointValueRupees } from '../lib/wallet.js';
import { uploadPublicImage, uploadPrivatePdf, publicDir } from '../middleware/upload.js';

export const salesRouter = Router();
export const SALES_COOKIE_NAME = 'shivastro_sales_token';

interface SalesReq extends Request {
  salesId?: number;
}

function requireSales(req: SalesReq, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SALES_COOKIE_NAME];
    if (!token) {
      res.status(401).json({ error: 'Sales login required' });
      return;
    }
    const decoded = jwt.verify(token, env.JWT_SECRET) as { salesId?: number; role?: string };
    if (decoded?.role !== 'SALES' || !decoded.salesId) {
      res.status(401).json({ error: 'Sales login required' });
      return;
    }
    req.salesId = decoded.salesId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired sales session' });
  }
}

salesRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(SALES_COOKIE_NAME);
  res.clearCookie('shivastro_token');
  res.clearCookie('shivastro_csrf');
  res.json({ ok: true });
});

salesRouter.get('/me', requireSales, async (req: SalesReq, res: Response) => {
  const sales = await prisma.salesPerson.findUnique({
    where: { id: req.salesId },
    select: {
      id: true,
      salesCode: true,
      name: true,
      email: true,
      mobile: true,
      gender: true,
      aadhaarNo: true,
      panCardNo: true,
      address: true,
      city: true,
      district: true,
      state: true,
      pincode: true,
      resumeSummary: true,
      resumeUrl: true,
      educationDocUrl: true,
      photoUrl: true,
      certificateUrl: true,
      walletPoints: true,
      active: true,
      createdAt: true
    }
  });
  if (!sales || !sales.active) {
    res.status(401).json({ error: 'Sales account not found or inactive' });
    return;
  }
  const [suggestions, settingsRows, walletTransactions, pointValueRupees, referralsCount] = await Promise.all([
    prisma.expertSuggestion.findMany({
      where: { salesPersonId: sales.id },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.setting.findMany({
      where: {
        key: {
          in: [
            'upi_id',
            'upi_qr_url',
            'whatsapp_number',
            'call_number',
            'social_instagram',
            'social_facebook',
            'social_twitter',
            'social_youtube',
            'email',
            'website_url',
            'address'
          ]
        }
      }
    }),
    prisma.walletTransaction.findMany({
      where: { salesPersonId: sales.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    }),
    getPointValueRupees(),
    prisma.customer.count({ where: { referredBySalesId: sales.id } })
  ]);
  const paymentSettings: Record<string, string> = {};
  for (const s of settingsRows) {
    const val = s.value || s.valueEn || s.valueHi;
    if (val) paymentSettings[s.key] = val;
  }
  const wallet = {
    points: sales.walletPoints,
    pointValueRupees,
    rupeeValue: Number((sales.walletPoints * pointValueRupees).toFixed(2)),
    referralsCount,
    transactions: walletTransactions
  };
  res.json({ sales, suggestions, paymentSettings, wallet });
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  gender: z.string().trim().max(20).optional().nullable(),
  aadhaarNo: z.string().trim().max(20).optional().nullable(),
  panCardNo: z.string().trim().max(20).optional().nullable(),
  mobile: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email().toLowerCase().optional(),
  address: z.string().trim().max(500).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  district: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  pincode: z.string().trim().max(12).optional().nullable(),
  resumeSummary: z.string().trim().max(3000).optional().nullable(),
  resumeUrl: z.string().trim().max(300).optional().nullable(),
  educationDocUrl: z.string().trim().max(300).optional().nullable(),
  photoUrl: z.string().trim().max(300).optional().nullable()
});

salesRouter.put('/profile', requireSales, async (req: SalesReq, res: Response) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' });
    return;
  }
  const d = parsed.data;
  const updated = await prisma.salesPerson.update({
    where: { id: req.salesId },
    data: {
      name: d.name,
      gender: d.gender ?? null,
      aadhaarNo: d.aadhaarNo ?? null,
      panCardNo: d.panCardNo ?? null,
      mobile: d.mobile ?? null,
      ...(d.email ? { email: d.email } : {}),
      address: d.address ?? null,
      city: d.city ?? null,
      district: d.district ?? null,
      state: d.state ?? null,
      pincode: d.pincode ?? null,
      resumeSummary: d.resumeSummary ?? null,
      resumeUrl: d.resumeUrl ?? null,
      educationDocUrl: d.educationDocUrl ?? null,
      photoUrl: d.photoUrl ?? null
    },
    select: {
      id: true,
      salesCode: true,
      name: true,
      email: true,
      mobile: true,
      gender: true,
      aadhaarNo: true,
      panCardNo: true,
      address: true,
      city: true,
      district: true,
      state: true,
      pincode: true,
      resumeSummary: true,
      resumeUrl: true,
      educationDocUrl: true,
      photoUrl: true,
      active: true
    }
  });
  res.json({ sales: updated });
});

salesRouter.post('/upload-photo', requireSales, uploadPublicImage.single('file'), async (req: SalesReq, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No image file uploaded' });
    return;
  }
  const filename = path.basename(req.file.path);
  try {
    const data = fs.readFileSync(req.file.path);
    await prisma.uploadedAsset.upsert({
      where: { filename },
      update: { mimeType: req.file.mimetype, data },
      create: { filename, mimeType: req.file.mimetype, data }
    });
  } catch {
    // non-fatal
  }
  res.json({ url: `/uploads/public/${filename}` });
});

salesRouter.post('/upload-resume', requireSales, uploadPrivatePdf.single('file'), async (req: SalesReq, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No PDF file uploaded' });
    return;
  }
  const filename = path.basename(req.file.path);
  res.json({ url: `/uploads/private/${filename}`, filename });
});

const suggestionSchema = z.object({
  nameEn: z.string().trim().min(2).max(120),
  nameHi: z.string().trim().max(120).optional().nullable(),
  placeCity: z.string().trim().min(2).max(100),
  district: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  pincode: z.string().trim().max(12).optional().nullable(),
  contact: z.string().trim().min(6).max(20),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  specialization: z.string().trim().max(250).optional().nullable(),
  experienceYears: z.coerce.number().int().min(0).max(80).default(0),
  languages: z.string().trim().max(150).optional().nullable(),
  photoUrl: z.string().trim().max(300).optional().nullable(),
  notes: z.string().trim().max(1500).optional().nullable()
});

salesRouter.get('/suggestions', requireSales, async (req: SalesReq, res: Response) => {
  const suggestions = await prisma.expertSuggestion.findMany({
    where: { salesPersonId: req.salesId },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ suggestions });
});

salesRouter.post('/suggestions', requireSales, async (req: SalesReq, res: Response) => {
  const parsed = suggestionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid suggestion data' });
    return;
  }
  const d = parsed.data;
  const suggestion = await prisma.expertSuggestion.create({
    data: {
      salesPersonId: req.salesId!,
      nameEn: d.nameEn,
      nameHi: d.nameHi || null,
      placeCity: d.placeCity,
      district: d.district || null,
      state: d.state || null,
      pincode: d.pincode || null,
      contact: d.contact,
      email: d.email || null,
      specialization: d.specialization || null,
      experienceYears: d.experienceYears,
      languages: d.languages || null,
      photoUrl: d.photoUrl || null,
      notes: d.notes || null,
      status: 'PENDING'
    }
  });
  res.status(201).json({ suggestion });
});

salesRouter.get('/posters', requireSales, async (_req: SalesReq, res: Response) => {
  const posters = await prisma.poster.findMany({
    where: { active: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ posters });
});

function detectImageFormat(buf: Buffer): { mime: string; ext: 'png' | 'jpg' | 'webp' } {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return { mime: 'image/jpeg', ext: 'jpg' };
}

salesRouter.get('/posters/:id/download', requireSales, async (req: SalesReq, res: Response) => {
  const poster = await prisma.poster.findUnique({ where: { id: Number(req.params.id) } });
  if (!poster) {
    res.status(404).json({ error: 'Poster not found' });
    return;
  }
  const cleanUrl = poster.imageUrl.split('?')[0];
  const filename = path.basename(cleanUrl);
  let buf: Buffer | null = null;

  // 1. Check publicDir (/uploads/public/...)
  const diskFile = path.join(publicDir, filename);
  if (fs.existsSync(diskFile)) {
    buf = fs.readFileSync(diskFile);
  }

  // 2. Check UploadedAsset table in MySQL
  if (!buf) {
    const asset = await prisma.uploadedAsset.findUnique({ where: { filename } });
    if (asset) {
      buf = Buffer.from(asset.data);
    }
  }

  // 3. Check web/public static assets (e.g. /assets/logo-hi.png)
  if (!buf && cleanUrl.startsWith('/')) {
    const webAssetCandidates = [
      path.resolve(process.cwd(), '../web/public', cleanUrl.slice(1)),
      path.resolve(process.cwd(), 'web/public', cleanUrl.slice(1))
    ];
    const foundStatic = webAssetCandidates.find((p) => fs.existsSync(p));
    if (foundStatic) {
      buf = fs.readFileSync(foundStatic);
    }
  }

  if (!buf) {
    res.status(404).json({ error: 'Poster image file not found' });
    return;
  }

  const fmt = detectImageFormat(buf);
  const downloadName = `ShivAstro-Poster-${poster.id}.${fmt.ext}`;
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(buf);
});
