import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import {
  creditSalesPoints,
  creditExpertPoints,
  creditCustomerWallet,
  getPointValueRupees,
  getDefaultConsultationFee
} from '../lib/wallet.js';
import {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  requireAdmin,
  requireAuth,
  signAuthToken,
  verifyCsrf
} from '../middleware/auth.js';
import { EXPERT_COOKIE_NAME } from './portal.js';
import {
  privateDir,
  uploadPrivatePdf,
  uploadPublicImage,
  uploadPublicPdf,
  uploadPublicVideo
} from '../middleware/upload.js';
import { translateText } from '../services/translate.js';
import { generateDownloadToken } from '../services/signedUrl.js';
import { sendWhatsAppMessage } from '../services/whatsapp.js';

export const adminRouter = Router();

adminRouter.post('/login', async (req, res, next) => {
  try {
    const schema = z.object({
      email: z.string().trim().min(2),
      password: z.string().min(1)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Email / Expert ID and password are required' });
      return;
    }

    const identifier = parsed.data.email.trim();
    const isSecure = process.env.NODE_ENV === 'production' && env.CLIENT_URL.startsWith('https://');

    const adminUser = await prisma.adminUser.findUnique({ where: { email: identifier.toLowerCase() } });
    if (adminUser && (await bcrypt.compare(parsed.data.password, adminUser.passwordHash))) {
      const token = signAuthToken({
        userId: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
      });
      const csrfToken = crypto.randomBytes(24).toString('hex');
      res.cookie(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isSecure,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.cookie(CSRF_COOKIE_NAME, csrfToken, {
        httpOnly: false,
        sameSite: 'lax',
        secure: isSecure,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.json({
        user: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role },
        csrfToken
      });
      return;
    }

    const expert = await prisma.expert.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { expertCode: identifier.toUpperCase() }]
      }
    });
    if (expert && expert.active && expert.passwordHash && (await bcrypt.compare(parsed.data.password, expert.passwordHash))) {
      const token = signAuthToken({
        userId: expert.id,
        email: expert.email || expert.expertCode || '',
        name: expert.nameEn,
        role: 'EXPERT',
        expertCode: expert.expertCode
      });
      const expertToken = jwt.sign(
        { expertId: expert.id, email: expert.email || expert.expertCode, role: 'EXPERT' },
        env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      const csrfToken = crypto.randomBytes(24).toString('hex');
      res.cookie(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isSecure,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.cookie(EXPERT_COOKIE_NAME, expertToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isSecure,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.cookie(CSRF_COOKIE_NAME, csrfToken, {
        httpOnly: false,
        sameSite: 'lax',
        secure: isSecure,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.json({
        user: {
          id: expert.id,
          name: expert.nameEn,
          email: expert.email || expert.expertCode || '',
          role: 'EXPERT',
          expertCode: expert.expertCode
        },
        csrfToken
      });
      return;
    }

    res.status(401).json({ error: 'Invalid credentials or inactive account' });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.clearCookie(EXPERT_COOKIE_NAME);
  res.clearCookie(CSRF_COOKIE_NAME);
  res.json({ ok: true });
});

// Protected routes below
adminRouter.use(requireAuth);
adminRouter.use(verifyCsrf);

adminRouter.get('/me', (req, res) => {
  res.json({ user: req.user, csrfToken: req.cookies?.[CSRF_COOKIE_NAME] || '' });
});

// Prevent EXPERT role from calling admin-only/editor-only /api/admin/* endpoints
adminRouter.use((req, res, next) => {
  if (req.user?.role === 'EXPERT') {
    res.status(403).json({ error: 'Staff Admin/Editor role required' });
    return;
  }
  next();
});

adminRouter.get('/dashboard', async (_req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayBookings, newBookingsCount, pendingOrders, paidOrdersMonth, recentMessages, failedWhatsApp] =
      await Promise.all([
        prisma.consultation.count({ where: { createdAt: { gte: startOfToday } } }),
        prisma.consultation.count({ where: { status: 'NEW' } }),
        prisma.order.count({ where: { status: 'PENDING' } }),
        prisma.order.aggregate({
          _sum: { amount: true },
          where: { status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] }, createdAt: { gte: startOfMonth } }
        }),
        prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
        prisma.messageLog.count({ where: { status: 'FAILED' } })
      ]);

    res.json({
      todayBookings,
      newBookingsCount,
      pendingOrders,
      monthlyRevenue: Number(paidOrdersMonth._sum.amount || 0),
      recentMessages,
      failedWhatsApp
    });
  } catch (err) {
    next(err);
  }
});

// Consultations (Bookings)
adminRouter.get('/consultations', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' && req.query.status ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const consultations = await prisma.consultation.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(q
          ? {
              OR: [{ name: { contains: q } }, { place: { contains: q } }, { mobile: { contains: q } }]
            }
          : {})
      },
      include: { expert: { select: { id: true, nameEn: true, nameHi: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ consultations });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/consultations/export', async (_req, res, next) => {
  try {
    const rows = await prisma.consultation.findMany({
      include: { expert: { select: { nameEn: true } } },
      orderBy: { createdAt: 'desc' }
    });
    const header = 'ID,Name,Place,Mobile,BirthDate,BirthTime,Expert,Language,Status,CreatedAt\n';
    const csvRows = rows.map((r) =>
      [
        r.id,
        `"${r.name.replace(/"/g, '""')}"`,
        `"${r.place.replace(/"/g, '""')}"`,
        r.mobile,
        r.birthDate.toISOString().slice(0, 10),
        `"${r.birthTime || ''}"`,
        `"${r.expert?.nameEn || ''}"`,
        r.language,
        r.status,
        r.createdAt.toISOString()
      ].join(',')
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="shivastro-consultations.csv"');
    res.send(header + csvRows.join('\n'));
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/consultations/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['NEW', 'CONTACTED', 'CONFIRMED', 'DONE', 'CANCELLED']).optional(),
      expertId: z.number().int().positive().nullable().optional(),
      notes: z.string().max(2000).nullable().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload' });
      return;
    }
    const updated = await prisma.consultation.update({
      where: { id },
      data: parsed.data,
      include: { expert: { select: { id: true, nameEn: true, nameHi: true } } }
    });
    res.json({ consultation: updated });
  } catch (err) {
    next(err);
  }
});

// Experts CRUD
const expertSchema = z.object({
  expertCode: z.string().trim().optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  password: z.string().min(6).optional().nullable().or(z.literal('')),
  nameEn: z.string().min(1),
  nameHi: z.string().optional().nullable(),
  specialityEn: z.string().optional().nullable(),
  specialityHi: z.string().optional().nullable(),
  bioEn: z.string().optional().nullable(),
  bioHi: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  certificateUrl: z.string().optional().nullable(),
  experienceYears: z.coerce.number().int().min(0).default(0),
  languages: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  rating: z.coerce.number().min(1).max(5).default(5),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0)
});

adminRouter.get('/experts', async (_req, res, next) => {
  try {
    const raw = await prisma.expert.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    const experts = raw.map(({ passwordHash, ...rest }) => ({
      ...rest,
      hasLogin: Boolean(passwordHash)
    }));
    res.json({ experts });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/experts', async (req, res, next) => {
  try {
    const parsed = expertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid expert data' });
      return;
    }
    const { password, email, expertCode, ...rest } = parsed.data;
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const cleanCode = expertCode?.trim() ? expertCode.trim().toUpperCase() : `SAG-EXP-${Date.now().toString().slice(-4)}`;
    const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
    const created = await prisma.expert.create({
      data: {
        ...rest,
        expertCode: cleanCode,
        email: cleanEmail,
        ...(passwordHash ? { passwordHash } : {})
      }
    });
    const { passwordHash: _ph, ...expert } = created;
    res.status(201).json({ expert: { ...expert, hasLogin: Boolean(_ph) } });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/experts/:id', async (req, res, next) => {
  try {
    const parsed = expertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid expert data' });
      return;
    }
    const { password, email, expertCode, ...rest } = parsed.data;
    const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;
    const cleanCode = expertCode?.trim() ? expertCode.trim().toUpperCase() : undefined;
    const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
    const updated = await prisma.expert.update({
      where: { id: Number(req.params.id) },
      data: {
        ...rest,
        ...(cleanCode ? { expertCode: cleanCode } : {}),
        email: cleanEmail,
        ...(passwordHash ? { passwordHash } : {})
      }
    });
    const { passwordHash: _ph, ...expert } = updated;
    res.json({ expert: { ...expert, hasLogin: Boolean(_ph) } });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/experts/:id', async (req, res, next) => {
  try {
    await prisma.expert.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Books CRUD
const bookSchema = z.object({
  titleEn: z.string().min(1),
  titleHi: z.string().optional().nullable(),
  authorEn: z.string().optional().nullable(),
  authorHi: z.string().optional().nullable(),
  descEn: z.string().optional().nullable(),
  descHi: z.string().optional().nullable(),
  tocEn: z.string().optional().nullable(),
  tocHi: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  pdfPath: z.string().optional().nullable(),
  previewPdfPath: z.string().optional().nullable(),
  previewPages: z.coerce.number().int().min(1).default(10),
  pages: z.coerce.number().int().optional().nullable(),
  language: z.string().default('hi'),
  price: z.coerce.number().min(0).default(0),
  isFree: z.boolean().default(false),
  hasHardCopy: z.boolean().default(false),
  stock: z.coerce.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  slug: z.string().min(1)
});

adminRouter.get('/books', async (_req, res, next) => {
  try {
    const books = await prisma.book.findMany({ orderBy: { id: 'desc' } });
    res.json({ books });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/books', async (req, res, next) => {
  try {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid book data' });
      return;
    }
    const book = await prisma.book.create({ data: parsed.data });
    res.status(201).json({ book });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/books/:id', async (req, res, next) => {
  try {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid book data' });
      return;
    }
    const book = await prisma.book.update({ where: { id: Number(req.params.id) }, data: parsed.data });
    res.json({ book });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/books/:id', async (req, res, next) => {
  try {
    await prisma.book.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Products CRUD
const productSchema = z.object({
  nameEn: z.string().min(1),
  nameHi: z.string().optional().nullable(),
  descEn: z.string().optional().nullable(),
  descHi: z.string().optional().nullable(),
  category: z.string().min(1),
  planet: z.string().optional().nullable(),
  rashi: z.string().optional().nullable(),
  carat: z.coerce.number().optional().nullable(),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0).default(0),
  certified: z.boolean().default(false),
  certificateUrl: z.string().optional().nullable(),
  images: z.array(z.string()).optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  slug: z.string().min(1)
});

adminRouter.get('/products', async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { id: 'desc' } });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/products', async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
      return;
    }
    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        images: parsed.data.images ?? []
      }
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/products/:id', async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
      return;
    }
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: {
        ...parsed.data,
        images: parsed.data.images ?? []
      }
    });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/products/:id', async (req, res, next) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Orders (ADMIN only)
adminRouter.get('/orders', requireAdmin, async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' && req.query.status ? req.query.status : undefined;
    const orders = await prisma.order.findMany({
      where: status ? { status: status as never } : undefined,
      include: {
        book: { select: { id: true, titleEn: true, titleHi: true, slug: true } },
        product: { select: { id: true, nameEn: true, nameHi: true, slug: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/orders/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
      trackingNo: z.string().max(120).optional().nullable()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order update' });
      return;
    }

    const existing = await prisma.order.findUnique({ where: { id }, include: { book: true, product: true } });
    if (!existing) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    let downloadToken = existing.downloadToken;
    let tokenExpires = existing.tokenExpires;
    if (parsed.data.status === 'PAID' && existing.type === 'BOOK' && existing.bookId) {
      const generated = generateDownloadToken(existing.id, existing.bookId);
      downloadToken = generated.token;
      tokenExpires = generated.expiresAt;
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: parsed.data.status,
        trackingNo: parsed.data.trackingNo ?? existing.trackingNo,
        downloadToken,
        tokenExpires
      },
      include: {
        book: { select: { id: true, titleEn: true, titleHi: true, slug: true } },
        product: { select: { id: true, nameEn: true, nameHi: true, slug: true } }
      }
    });

    const apiBase = env.API_URL;
    const downloadUrl = downloadToken ? `${apiBase}/api/download/${downloadToken}` : '';

    if (parsed.data.status === 'PAID') {
      const msg =
        existing.language === 'hi'
          ? `नमस्ते ${existing.name}, आपका शिव एस्ट्रो ऑर्डर #${existing.id} भुगतान सत्यापित हो गया है।${downloadUrl ? ` पुस्तक डाउनलोड लिंक (7 दिन वैध): ${downloadUrl}` : ''}`
          : `Namaste ${existing.name}, your ShivAstro Order #${existing.id} payment is confirmed.${downloadUrl ? ` Download your book (valid 7 days): ${downloadUrl}` : ''}`;
      await sendWhatsAppMessage({
        toNumber: existing.mobile,
        template: 'payment_confirmed',
        text: msg,
        payload: { orderId: existing.id, downloadUrl }
      });
    } else if (parsed.data.status === 'SHIPPED') {
      const msg =
        existing.language === 'hi'
          ? `नमस्ते ${existing.name}, आपका ऑर्डर #${existing.id} भेज दिया गया है।${updated.trackingNo ? ` ट्रैकिंग नंबर: ${updated.trackingNo}` : ''}`
          : `Namaste ${existing.name}, your ShivAstro Order #${existing.id} has been shipped.${updated.trackingNo ? ` Tracking: ${updated.trackingNo}` : ''}`;
      await sendWhatsAppMessage({
        toNumber: existing.mobile,
        template: 'order_shipped',
        text: msg,
        payload: { orderId: existing.id, trackingNo: updated.trackingNo }
      });
    }

    res.json({ order: updated, downloadUrl });
  } catch (err) {
    next(err);
  }
});

// Blog CRUD
const blogSchema = z.object({
  slug: z.string().min(1),
  titleEn: z.string().min(1),
  titleHi: z.string().optional().nullable(),
  bodyEn: z.string().optional().nullable(),
  bodyHi: z.string().optional().nullable(),
  excerptEn: z.string().optional().nullable(),
  excerptHi: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  seoTitleEn: z.string().optional().nullable(),
  seoTitleHi: z.string().optional().nullable(),
  seoDescEn: z.string().optional().nullable(),
  seoDescHi: z.string().optional().nullable(),
  published: z.boolean().default(false),
  publishAt: z.string().optional().nullable()
});

adminRouter.get('/blog', async (_req, res, next) => {
  try {
    const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/blog', async (req, res, next) => {
  try {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog data' });
      return;
    }
    const post = await prisma.blogPost.create({
      data: {
        ...parsed.data,
        publishAt: parsed.data.publishAt ? new Date(parsed.data.publishAt) : null
      }
    });
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/blog/:id', async (req, res, next) => {
  try {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog data' });
      return;
    }
    const post = await prisma.blogPost.update({
      where: { id: Number(req.params.id) },
      data: {
        ...parsed.data,
        publishAt: parsed.data.publishAt ? new Date(parsed.data.publishAt) : null
      }
    });
    res.json({ post });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/blog/:id', async (req, res, next) => {
  try {
    await prisma.blogPost.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Testimonials CRUD
const testimonialSchema = z.object({
  name: z.string().min(1),
  city: z.string().optional().nullable(),
  textEn: z.string().min(1),
  textHi: z.string().optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  photoUrl: z.string().optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true)
});

adminRouter.get('/testimonials', async (_req, res, next) => {
  try {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { id: 'desc' } });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/testimonials', async (req, res, next) => {
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial data' });
      return;
    }
    const testimonial = await prisma.testimonial.create({ data: parsed.data });
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/testimonials/:id', async (req, res, next) => {
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial data' });
      return;
    }
    const testimonial = await prisma.testimonial.update({
      where: { id: Number(req.params.id) },
      data: parsed.data
    });
    res.json({ testimonial });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/testimonials/:id', async (req, res, next) => {
  try {
    await prisma.testimonial.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Pages & Content
const PAGE_KEYS = [
  'hero_headline',
  'hero_subline',
  'trust_years',
  'trust_consultations',
  'trust_languages',
  'trust_gems',
  'about_story',
  'about_mission',
  'about_lineage',
  'faqs_json',
  'policy_privacy',
  'policy_terms',
  'policy_refund',
  'policy_disclaimer'
];

adminRouter.get('/pages', async (_req, res, next) => {
  try {
    const rows = await prisma.setting.findMany({ where: { key: { in: PAGE_KEYS } } });
    res.json({ pages: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/pages', async (req, res, next) => {
  try {
    const items = z
      .array(
        z.object({
          key: z.string(),
          value: z.string().nullable().optional(),
          valueEn: z.string().nullable().optional(),
          valueHi: z.string().nullable().optional()
        })
      )
      .parse(req.body.items);

    for (const item of items) {
      if (!PAGE_KEYS.includes(item.key)) continue;
      await prisma.setting.upsert({
        where: { key: item.key },
        update: { value: item.value ?? null, valueEn: item.valueEn ?? null, valueHi: item.valueHi ?? null },
        create: { key: item.key, value: item.value ?? null, valueEn: item.valueEn ?? null, valueHi: item.valueHi ?? null }
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Settings (ADMIN only)
adminRouter.get('/settings', requireAdmin, async (_req, res, next) => {
  try {
    const settings = await prisma.setting.findMany({ orderBy: { key: 'asc' } });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/settings', requireAdmin, async (req, res, next) => {
  try {
    const items = z
      .array(
        z.object({
          key: z.string().min(1),
          value: z.string().nullable().optional(),
          valueEn: z.string().nullable().optional(),
          valueHi: z.string().nullable().optional()
        })
      )
      .parse(req.body.items);

    for (const item of items) {
      await prisma.setting.upsert({
        where: { key: item.key },
        update: { value: item.value ?? null, valueEn: item.valueEn ?? null, valueHi: item.valueHi ?? null },
        create: { key: item.key, value: item.value ?? null, valueEn: item.valueEn ?? null, valueHi: item.valueHi ?? null }
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/change-password', requireAdmin, async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || !req.user) {
      res.status(400).json({ error: 'Valid current and new password (min 8 chars) required' });
      return;
    }
    const user = await prisma.adminUser.findUnique({ where: { id: req.user.userId } });
    if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
      res.status(400).json({ error: 'Current password is incorrect' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// MessageLog
adminRouter.get('/messages', async (_req, res, next) => {
  try {
    const messages = await prisma.messageLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/messages/:id/retry', async (req, res, next) => {
  try {
    const log = await prisma.messageLog.findUnique({ where: { id: Number(req.params.id) } });
    if (!log) {
      res.status(404).json({ error: 'Message log not found' });
      return;
    }
    const payload = (log.payload as Record<string, unknown> | null) || {};
    const text = typeof payload.text === 'string' ? payload.text : 'ShivAstro Notification';
    const result = await sendWhatsAppMessage({
      toNumber: log.toNumber,
      template: log.template,
      text,
      payload
    });
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

// Users (ADMIN only)
adminRouter.get('/customers', requireAdmin, async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const customers = await prisma.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q } },
              { mobile: { contains: q } }
            ]
          }
        : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        createdAt: true,
        _count: { select: { consultations: true, orders: true, kundlis: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/customers/:id', requireAdmin, async (req, res, next) => {
  try {
    await prisma.customer.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/customers/:id/password', requireAdmin, async (req, res, next) => {
  try {
    const schema = z.object({ password: z.string().min(6) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await prisma.customer.update({ where: { id: Number(req.params.id) }, data: { passwordHash } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/experts/:id/password', requireAdmin, async (req, res, next) => {
  try {
    const schema = z.object({ password: z.string().min(6) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await prisma.expert.update({ where: { id: Number(req.params.id) }, data: { passwordHash } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id/password', requireAdmin, async (req, res, next) => {
  try {
    const schema = z.object({ password: z.string().min(6) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await prisma.adminUser.update({ where: { id: Number(req.params.id) }, data: { passwordHash } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/users', requireAdmin, async (_req, res, next) => {
  try {
    const users = await prisma.adminUser.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { id: 'asc' }
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/users', requireAdmin, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(8),
      role: z.enum(['ADMIN', 'EDITOR']).default('EDITOR')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user data' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.adminUser.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        role: parsed.data.role
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/users/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (req.user?.userId === id) {
      res.status(400).json({ error: 'Cannot delete your own account' });
      return;
    }
    await prisma.adminUser.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Auto-translation endpoint
adminRouter.post('/translate', async (req, res, next) => {
  try {
    const schema = z.object({
      text: z.string().min(1),
      from: z.enum(['en', 'hi', 'hinglish']),
      to: z.array(z.enum(['en', 'hi'])).min(1)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid translation request' });
      return;
    }
    const result = await translateText(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Translation failed. Please check GEMINI_API_KEY.'
    });
  }
});

// Upload endpoint
adminRouter.post('/upload', (req, res, next) => {
  const kind = typeof req.query.kind === 'string' ? req.query.kind : 'image';
  if (kind === 'pdf-private') {
    uploadPrivatePdf.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      res.json({ path: `/private/${req.file.filename}` });
    });
    return;
  }
  if (kind === 'pdf-preview') {
    uploadPublicPdf.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      res.json({ path: `/uploads/public/${req.file.filename}` });
    });
    return;
  }
  if (kind === 'video') {
    uploadPublicVideo.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      res.json({ path: `/uploads/public/${req.file.filename}` });
    });
    return;
  }

  uploadPublicImage.single('file')(req, res, async (err) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }
    try {
      const buf = fs.readFileSync(req.file.path);
      await prisma.uploadedAsset.upsert({
        where: { filename: req.file.filename },
        update: { mimeType: req.file.mimetype, data: buf },
        create: { filename: req.file.filename, mimeType: req.file.mimetype, data: buf }
      });
    } catch (dbErr) {
      console.error('[Upload DB backup failed]', dbErr);
    }
    res.json({ path: `/uploads/public/${req.file.filename}` });
  });
});

// Events CRUD (with multi-expert assignment)
const eventSchema = z.object({
  titleEn: z.string().min(1),
  titleHi: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  descriptionHi: z.string().optional().nullable(),
  venueEn: z.string().min(1),
  venueHi: z.string().optional().nullable(),
  contactPerson: z.string().min(1),
  contactPhone: z.string().min(6),
  eventDate: z.string().min(4),
  featured: z.boolean().default(true),
  active: z.boolean().default(true),
  expertIds: z.array(z.number().int().positive()).default([])
});

adminRouter.get('/events', async (_req, res, next) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        experts: {
          include: {
            expert: { select: { id: true, nameEn: true, nameHi: true, expertCode: true, photoUrl: true } }
          }
        }
      },
      orderBy: { eventDate: 'asc' }
    });
    res.json({ events });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/events', async (req, res, next) => {
  try {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data' });
      return;
    }
    const { expertIds, eventDate, ...rest } = parsed.data;
    const event = await prisma.event.create({
      data: {
        ...rest,
        eventDate: new Date(eventDate),
        experts: {
          create: expertIds.map((expertId) => ({ expertId }))
        }
      },
      include: {
        experts: { include: { expert: { select: { id: true, nameEn: true, nameHi: true, expertCode: true, photoUrl: true } } } }
      }
    });
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/events/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data' });
      return;
    }
    const { expertIds, eventDate, ...rest } = parsed.data;
    await prisma.eventExpert.deleteMany({ where: { eventId: id } });
    const event = await prisma.event.update({
      where: { id },
      data: {
        ...rest,
        eventDate: new Date(eventDate),
        experts: {
          create: expertIds.map((expertId) => ({ expertId }))
        }
      },
      include: {
        experts: { include: { expert: { select: { id: true, nameEn: true, nameHi: true, expertCode: true, photoUrl: true } } } }
      }
    });
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/events/:id', async (req, res, next) => {
  try {
    await prisma.event.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------------- SALES TEAM MANAGEMENT ----------------
const salesCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6).max(100),
  mobile: z.string().trim().max(20).optional().nullable(),
  gender: z.string().trim().max(20).optional().nullable(),
  aadhaarNo: z.string().trim().max(20).optional().nullable(),
  panCardNo: z.string().trim().max(20).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  district: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  pincode: z.string().trim().max(12).optional().nullable(),
  educationDocUrl: z.string().trim().max(300).optional().nullable(),
  certificateUrl: z.string().trim().max(300).optional().nullable(),
  active: z.boolean().optional().default(true)
});

adminRouter.get('/sales', async (_req, res, next) => {
  try {
    const sales = await prisma.salesPerson.findMany({
      orderBy: { id: 'desc' },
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
        active: true,
        createdAt: true,
        _count: { select: { suggestions: true } }
      }
    });
    res.json({ sales });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/sales', async (req, res, next) => {
  try {
    const parsed = salesCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid sales person data' });
      return;
    }
    const d = parsed.data;
    const exists = await prisma.salesPerson.findUnique({ where: { email: d.email } });
    if (exists) {
      res.status(409).json({ error: 'Email already registered for a sales person' });
      return;
    }
    const passwordHash = await bcrypt.hash(d.password, 10);
    const total = await prisma.salesPerson.count();
    const salesCode = `SAG-SLS-${String(total + 1).padStart(3, '0')}`;
    const sales = await prisma.salesPerson.create({
      data: {
        salesCode,
        name: d.name,
        email: d.email,
        passwordHash,
        mobile: d.mobile || null,
        gender: d.gender || null,
        aadhaarNo: d.aadhaarNo || null,
        panCardNo: d.panCardNo || null,
        address: d.address || null,
        city: d.city || null,
        district: d.district || null,
        state: d.state || null,
        pincode: d.pincode || null,
        educationDocUrl: d.educationDocUrl || null,
        certificateUrl: d.certificateUrl || null,
        active: d.active
      },
      select: {
        id: true,
        salesCode: true,
        name: true,
        email: true,
        mobile: true,
        gender: true,
        aadhaarNo: true,
        address: true,
        city: true,
        district: true,
        state: true,
        pincode: true,
        active: true,
        createdAt: true
      }
    });
    res.status(201).json({ sales });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/sales/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, email, password, mobile, gender, aadhaarNo, panCardNo, address, city, district, state, pincode, educationDocUrl, certificateUrl, active } = req.body as Record<string, unknown>;
    const updateData: Record<string, unknown> = {};
    if (typeof name === 'string' && name.trim()) updateData.name = name.trim();
    if (typeof email === 'string' && email.trim()) updateData.email = email.trim().toLowerCase();
    if (typeof mobile === 'string') updateData.mobile = mobile.trim() || null;
    if (typeof gender === 'string') updateData.gender = gender.trim() || null;
    if (typeof aadhaarNo === 'string') updateData.aadhaarNo = aadhaarNo.trim() || null;
    if (typeof panCardNo === 'string') updateData.panCardNo = panCardNo.trim() || null;
    if (typeof address === 'string') updateData.address = address.trim() || null;
    if (typeof city === 'string') updateData.city = city.trim() || null;
    if (typeof district === 'string') updateData.district = district.trim() || null;
    if (typeof state === 'string') updateData.state = state.trim() || null;
    if (typeof pincode === 'string') updateData.pincode = pincode.trim() || null;
    if (typeof educationDocUrl === 'string') updateData.educationDocUrl = educationDocUrl.trim() || null;
    if (typeof certificateUrl === 'string') updateData.certificateUrl = certificateUrl.trim() || null;
    if (typeof active === 'boolean') updateData.active = active;
    if (typeof password === 'string' && password.trim().length >= 6) {
      updateData.passwordHash = await bcrypt.hash(password.trim(), 10);
    }
    const sales = await prisma.salesPerson.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        salesCode: true,
        name: true,
        email: true,
        mobile: true,
        gender: true,
        aadhaarNo: true,
        address: true,
        city: true,
        district: true,
        state: true,
        pincode: true,
        active: true
      }
    });
    res.json({ sales });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/sales/:id', async (req, res, next) => {
  try {
    await prisma.salesPerson.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/sales/:id/resume', async (req, res, next) => {
  try {
    const sales = await prisma.salesPerson.findUnique({
      where: { id: Number(req.params.id) },
      select: { resumeUrl: true, salesCode: true }
    });
    if (!sales || !sales.resumeUrl) {
      res.status(404).json({ error: 'Resume PDF not uploaded' });
      return;
    }
    const filename = path.basename(sales.resumeUrl);
    const resolved = path.join(privateDir, filename);
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Resume file missing on server' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${sales.salesCode}-resume.pdf"`);
    fs.createReadStream(resolved).pipe(res);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/sales/:id/education', async (req, res, next) => {
  try {
    const sales = await prisma.salesPerson.findUnique({
      where: { id: Number(req.params.id) },
      select: { educationDocUrl: true, salesCode: true }
    });
    if (!sales || !sales.educationDocUrl) {
      res.status(404).json({ error: 'Education PDF not uploaded' });
      return;
    }
    const filename = path.basename(sales.educationDocUrl);
    const resolved = path.join(privateDir, filename);
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Education file missing on server' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${sales.salesCode}-education.pdf"`);
    fs.createReadStream(resolved).pipe(res);
  } catch (err) {
    next(err);
  }
});

// ---------------- EXPERT SUGGESTIONS (FROM SALES) ----------------
adminRouter.get('/suggestions', async (_req, res, next) => {
  try {
    const suggestions = await prisma.expertSuggestion.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        salesPerson: {
          select: { id: true, name: true, salesCode: true, email: true, mobile: true }
        }
      }
    });
    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
});

const acceptSuggestionSchema = z.object({
  username: z.string().trim().min(3).max(120),
  password: z.string().min(6).max(100),
  adminNotes: z.string().trim().max(1000).optional().nullable()
});

adminRouter.post('/suggestions/:id/accept', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = acceptSuggestionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Username and password (min 6 chars) required' });
      return;
    }
    const suggestion = await prisma.expertSuggestion.findUnique({ where: { id } });
    if (!suggestion) {
      res.status(404).json({ error: 'Suggestion not found' });
      return;
    }
    const cleanEmail = parsed.data.username.toLowerCase();
    const existingExpert = await prisma.expert.findFirst({ where: { email: cleanEmail } });
    if (existingExpert) {
      res.status(409).json({ error: 'An expert with this username/email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const expertCount = await prisma.expert.count();
    const expertCode = `SAG-EXP-${String(expertCount + 1).padStart(3, '0')}`;

    const expert = await prisma.expert.create({
      data: {
        expertCode,
        email: cleanEmail,
        passwordHash,
        nameEn: suggestion.nameEn,
        nameHi: suggestion.nameHi || suggestion.nameEn,
        specialityEn: suggestion.specialization || 'Vedic Jyotish & Consultation',
        specialityHi: suggestion.specialization || 'वैदिक ज्योतिष एवं परामर्श',
        bioEn: `${suggestion.nameEn} from ${suggestion.placeCity}${suggestion.state ? `, ${suggestion.state}` : ''}. ${suggestion.notes || ''}`.trim(),
        bioHi: `${suggestion.nameHi || suggestion.nameEn} (${suggestion.placeCity}${suggestion.state ? `, ${suggestion.state}` : ''})। ${suggestion.notes || ''}`.trim(),
        experienceYears: suggestion.experienceYears || 0,
        languages: suggestion.languages || 'Hindi, English',
        photoUrl: suggestion.photoUrl || null,
        whatsapp: suggestion.contact,
        active: true,
        featured: false
      }
    });

    const updated = await prisma.expertSuggestion.update({
      where: { id },
      data: {
        status: 'ACCEPTED',
        adminNotes: parsed.data.adminNotes || null,
        createdExpertId: expert.id,
        createdUsername: cleanEmail,
        createdPassword: parsed.data.password
      },
      include: {
        salesPerson: { select: { id: true, name: true, salesCode: true, email: true, mobile: true } }
      }
    });

    if (suggestion.status !== 'ACCEPTED') {
      await creditSalesPoints(
        suggestion.salesPersonId,
        1,
        'SUGGESTION_ACCEPTED',
        `Accepted expert suggestion: ${suggestion.nameEn} (${expertCode})`
      );
    }

    res.json({ suggestion: updated, expert });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/suggestions/:id/reject', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const adminNotes = typeof req.body?.adminNotes === 'string' ? req.body.adminNotes.trim() : null;
    const updated = await prisma.expertSuggestion.update({
      where: { id },
      data: { status: 'REJECTED', adminNotes },
      include: {
        salesPerson: { select: { id: true, name: true, salesCode: true, email: true, mobile: true } }
      }
    });
    res.json({ suggestion: updated });
  } catch (err) {
    next(err);
  }
});

// ---------------- POSTERS MANAGEMENT ----------------
const posterSchema = z.object({
  titleEn: z.string().trim().min(1).max(200),
  titleHi: z.string().trim().max(200).optional().nullable(),
  category: z.string().trim().min(1).max(50).default('GENERAL'),
  imageUrl: z.string().trim().min(1).max(500),
  captionEn: z.string().trim().max(2000).optional().nullable(),
  captionHi: z.string().trim().max(2000).optional().nullable(),
  active: z.boolean().optional().default(true)
});

adminRouter.get('/posters', async (_req, res, next) => {
  try {
    const posters = await prisma.poster.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ posters });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/posters', async (req, res, next) => {
  try {
    const parsed = posterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid poster data' });
      return;
    }
    const poster = await prisma.poster.create({ data: parsed.data });
    res.status(201).json({ poster });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/posters/:id', async (req, res, next) => {
  try {
    const parsed = posterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid poster data' });
      return;
    }
    const poster = await prisma.poster.update({
      where: { id: Number(req.params.id) },
      data: parsed.data
    });
    res.json({ poster });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/posters/:id', async (req, res, next) => {
  try {
    await prisma.poster.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------------- WALLET MANAGEMENT ----------------
adminRouter.get('/wallets', requireAdmin, async (_req, res, next) => {
  try {
    const [pointValueRupees, defaultConsultationFee, salesPersons, experts, customers, transactions] = await Promise.all([
      getPointValueRupees(),
      getDefaultConsultationFee(),
      prisma.salesPerson.findMany({
        select: {
          id: true,
          salesCode: true,
          name: true,
          email: true,
          mobile: true,
          walletPoints: true,
          active: true,
          _count: { select: { suggestions: true, referredCustomers: true } }
        },
        orderBy: { id: 'asc' }
      }),
      prisma.expert.findMany({
        select: {
          id: true,
          expertCode: true,
          nameEn: true,
          nameHi: true,
          email: true,
          whatsapp: true,
          walletPoints: true,
          consultationFee: true,
          active: true
        },
        orderBy: { id: 'asc' }
      }),
      prisma.customer.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          walletBalance: true,
          referredBySales: { select: { id: true, salesCode: true, name: true } },
          createdAt: true
        },
        orderBy: { id: 'desc' }
      }),
      prisma.walletTransaction.findMany({
        include: {
          salesPerson: { select: { id: true, name: true, salesCode: true } },
          expert: { select: { id: true, nameEn: true, expertCode: true } },
          customer: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 150
      })
    ]);

    const totalSalesPoints = salesPersons.reduce((acc, s) => acc + (s.walletPoints || 0), 0);
    const totalExpertPoints = experts.reduce((acc, e) => acc + (e.walletPoints || 0), 0);
    const totalCustomerBalance = customers.reduce((acc, c) => acc + Number(c.walletBalance || 0), 0);

    res.json({
      pointValueRupees,
      defaultConsultationFee,
      summary: {
        totalSalesPoints,
        totalSalesRupees: Number((totalSalesPoints * pointValueRupees).toFixed(2)),
        totalExpertPoints,
        totalExpertRupees: Number((totalExpertPoints * pointValueRupees).toFixed(2)),
        totalCustomerBalance: Number(totalCustomerBalance.toFixed(2))
      },
      salesPersons: salesPersons.map((s) => ({
        ...s,
        rupeeValue: Number((s.walletPoints * pointValueRupees).toFixed(2))
      })),
      experts: experts.map((e) => ({
        ...e,
        consultationFee: Number(e.consultationFee || 0),
        rupeeValue: Number((e.walletPoints * pointValueRupees).toFixed(2))
      })),
      customers: customers.map((c) => ({
        ...c,
        walletBalance: Number(c.walletBalance || 0)
      })),
      transactions
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/wallets/settings', requireAdmin, async (req, res, next) => {
  try {
    const pointValue = Number(req.body?.pointValueRupees);
    const consultFee = Number(req.body?.defaultConsultationFee);

    if (Number.isFinite(pointValue) && pointValue > 0) {
      await prisma.setting.upsert({
        where: { key: 'point_value_rupees' },
        update: { value: String(pointValue), valueEn: String(pointValue), valueHi: String(pointValue) },
        create: { key: 'point_value_rupees', value: String(pointValue), valueEn: String(pointValue), valueHi: String(pointValue) }
      });
    }
    if (Number.isFinite(consultFee) && consultFee >= 0) {
      await prisma.setting.upsert({
        where: { key: 'consultation_fee' },
        update: { value: String(consultFee), valueEn: String(consultFee), valueHi: String(consultFee) },
        create: { key: 'consultation_fee', value: String(consultFee), valueEn: String(consultFee), valueHi: String(consultFee) }
      });
    }
    res.json({
      pointValueRupees: await getPointValueRupees(),
      defaultConsultationFee: await getDefaultConsultationFee()
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/sales/:id/reset', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const reasonNote = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin reset points to 0';
    const rate = await getPointValueRupees();
    const result = await prisma.$transaction(async (tx) => {
      const sp = await tx.salesPerson.findUnique({ where: { id }, select: { id: true, walletPoints: true } });
      if (!sp) return null;
      const prev = sp.walletPoints || 0;
      const updated = await tx.salesPerson.update({ where: { id }, data: { walletPoints: 0 } });
      await tx.walletTransaction.create({
        data: {
          ownerType: 'SALES',
          salesPersonId: id,
          type: 'RESET',
          points: -prev,
          amount: Number((-prev * rate).toFixed(2)),
          reason: 'ADMIN_RESET',
          description: reasonNote
        }
      });
      return updated;
    });
    if (!result) {
      res.status(404).json({ error: 'Sales person not found' });
      return;
    }
    res.json({ ok: true, walletPoints: 0 });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/sales/:id/adjust', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const points = Math.trunc(Number(req.body?.points));
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin adjustment';
    if (!Number.isFinite(points) || points === 0) {
      res.status(400).json({ error: 'Non-zero integer points required' });
      return;
    }
    const result = await creditSalesPoints(id, points, 'ADMIN_ADJUSTMENT', description);
    res.json({ ok: true, walletPoints: result.sales.walletPoints });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/experts/:id/add', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const points = Math.trunc(Number(req.body?.points));
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin credited points';
    if (!Number.isFinite(points) || points === 0) {
      res.status(400).json({ error: 'Non-zero integer points required' });
      return;
    }
    const result = await creditExpertPoints(id, points, 'ADMIN_CREDIT', description);
    res.json({ ok: true, walletPoints: result.expert.walletPoints });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/experts/:id/reset', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin reset points to 0';
    const rate = await getPointValueRupees();
    const result = await prisma.$transaction(async (tx) => {
      const exp = await tx.expert.findUnique({ where: { id }, select: { id: true, walletPoints: true } });
      if (!exp) return null;
      const prev = exp.walletPoints || 0;
      const updated = await tx.expert.update({ where: { id }, data: { walletPoints: 0 } });
      await tx.walletTransaction.create({
        data: {
          ownerType: 'EXPERT',
          expertId: id,
          type: 'RESET',
          points: -prev,
          amount: Number((-prev * rate).toFixed(2)),
          reason: 'ADMIN_RESET',
          description
        }
      });
      return updated;
    });
    if (!result) {
      res.status(404).json({ error: 'Expert not found' });
      return;
    }
    res.json({ ok: true, walletPoints: 0 });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/customers/:id/recharge', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const amount = Number(req.body?.amount);
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin wallet recharge';
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Positive amount in ₹ required' });
      return;
    }
    const result = await creditCustomerWallet(id, amount, 'CUSTOMER_RECHARGE', description);
    res.json({ ok: true, walletBalance: Number(result.customer.walletBalance || 0) });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/wallets/customers/:id/reset', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : 'Admin reset wallet balance to ₹0';
    const result = await prisma.$transaction(async (tx) => {
      const cust = await tx.customer.findUnique({ where: { id }, select: { id: true, walletBalance: true } });
      if (!cust) return null;
      const prev = Number(cust.walletBalance || 0);
      const updated = await tx.customer.update({ where: { id }, data: { walletBalance: 0 } });
      await tx.walletTransaction.create({
        data: {
          ownerType: 'CUSTOMER',
          customerId: id,
          type: 'RESET',
          points: 0,
          amount: -prev,
          reason: 'ADMIN_RESET',
          description
        }
      });
      return updated;
    });
    if (!result) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ ok: true, walletBalance: 0 });
  } catch (err) {
    next(err);
  }
});
