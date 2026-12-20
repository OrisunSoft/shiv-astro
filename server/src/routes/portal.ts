import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { creditSalesPoints, getDefaultConsultationFee, getPointValueRupees } from '../lib/wallet.js';
import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME, signAuthToken } from '../middleware/auth.js';

export const portalRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again after 15 minutes.' }
});

export const CUSTOMER_COOKIE_NAME = 'shivastro_customer_token';
export const EXPERT_COOKIE_NAME = 'shivastro_expert_token';
export const SALES_COOKIE_NAME = 'shivastro_sales_token';

function cookieOpts() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production' && env.CLIENT_URL.startsWith('https://'),
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

// ---------------- CUSTOMER AUTH ----------------
const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian mobile required'),
  password: z.string().min(6).max(100),
  referralCode: z.string().trim().max(40).optional().nullable()
});

const loginSchema = z.object({
  email: z.string().trim().min(2),
  password: z.string().min(1)
});

// Unified role-resolving login (ADMIN / EDITOR / EXPERT / CUSTOMER)
portalRouter.post('/auth/login', authLimiter, async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email/ID and password required' });
    return;
  }
  const identifier = parsed.data.email.trim();
  const password = parsed.data.password;
  const opts = cookieOpts();

  // 1. Check Admin / Editor
  const adminUser = await prisma.adminUser.findUnique({ where: { email: identifier.toLowerCase() } });
  if (adminUser && (await bcrypt.compare(password, adminUser.passwordHash))) {
    const token = signAuthToken({
      userId: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role
    });
    const csrfToken = crypto.randomBytes(24).toString('hex');
    res.clearCookie(CUSTOMER_COOKIE_NAME);
    res.clearCookie(EXPERT_COOKIE_NAME);
    res.clearCookie(SALES_COOKIE_NAME);
    res.cookie(AUTH_COOKIE_NAME, token, opts);
    res.cookie(CSRF_COOKIE_NAME, csrfToken, { ...opts, httpOnly: false });
    res.json({
      role: adminUser.role,
      user: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role },
      csrfToken
    });
    return;
  }

  // 2. Check Expert (by email or expertCode)
  const expert = await prisma.expert.findFirst({
    where: {
      OR: [{ email: identifier.toLowerCase() }, { expertCode: identifier.toUpperCase() }]
    }
  });
  if (expert && expert.active && expert.passwordHash && (await bcrypt.compare(password, expert.passwordHash))) {
    const staffToken = signAuthToken({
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
    res.clearCookie(CUSTOMER_COOKIE_NAME);
    res.cookie(AUTH_COOKIE_NAME, staffToken, opts);
    res.cookie(EXPERT_COOKIE_NAME, expertToken, opts);
    res.cookie(CSRF_COOKIE_NAME, csrfToken, { ...opts, httpOnly: false });
    res.json({
      role: 'EXPERT',
      user: {
        id: expert.id,
        name: expert.nameEn,
        email: expert.email || expert.expertCode || '',
        expertCode: expert.expertCode,
        role: 'EXPERT'
      },
      csrfToken
    });
    return;
  }

  // 2b. Check SalesPerson (by email or salesCode)
  const salesPerson = await prisma.salesPerson.findFirst({
    where: {
      OR: [{ email: identifier.toLowerCase() }, { salesCode: identifier.toUpperCase() }]
    }
  });
  if (salesPerson && salesPerson.active && (await bcrypt.compare(password, salesPerson.passwordHash))) {
    const salesToken = jwt.sign(
      { salesId: salesPerson.id, email: salesPerson.email, role: 'SALES' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    const csrfToken = crypto.randomBytes(24).toString('hex');
    res.clearCookie(CUSTOMER_COOKIE_NAME);
    res.clearCookie(EXPERT_COOKIE_NAME);
    res.clearCookie(AUTH_COOKIE_NAME);
    res.cookie(SALES_COOKIE_NAME, salesToken, opts);
    res.cookie(CSRF_COOKIE_NAME, csrfToken, { ...opts, httpOnly: false });
    res.json({
      role: 'SALES',
      user: {
        id: salesPerson.id,
        name: salesPerson.name,
        email: salesPerson.email,
        salesCode: salesPerson.salesCode,
        role: 'SALES'
      },
      csrfToken
    });
    return;
  }

  // 3. Check Customer (by email or mobile)
  const cleanMob = identifier.replace(/\D/g, '').slice(-10);
  const customer = await prisma.customer.findFirst({
    where: {
      OR: [
        { email: identifier.toLowerCase() },
        ...(cleanMob.length === 10 ? [{ mobile: cleanMob }] : [])
      ]
    }
  });
  if (customer && (await bcrypt.compare(password, customer.passwordHash))) {
    const token = jwt.sign({ customerId: customer.id, email: customer.email, role: 'CUSTOMER' }, env.JWT_SECRET, {
      expiresIn: '7d'
    });
    res.clearCookie(AUTH_COOKIE_NAME);
    res.clearCookie(EXPERT_COOKIE_NAME);
    res.cookie(CUSTOMER_COOKIE_NAME, token, opts);
    res.json({
      role: 'CUSTOMER',
      user: { id: customer.id, name: customer.name, email: customer.email, mobile: customer.mobile, role: 'CUSTOMER' }
    });
    return;
  }

  res.status(401).json({ error: 'Invalid credentials' });
});

portalRouter.post('/customer/signup', authLimiter, async (req: Request, res: Response) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid signup fields', details: parsed.error.flatten() });
    return;
  }
  const existing = await prisma.customer.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    res.status(409).json({ error: 'Email already registered. Please login.' });
    return;
  }

  let referredBySalesId: number | null = null;
  const cleanReferral = parsed.data.referralCode?.trim().toUpperCase() || '';
  if (cleanReferral) {
    const referrer = await prisma.salesPerson.findFirst({
      where: { salesCode: cleanReferral, active: true },
      select: { id: true, salesCode: true }
    });
    if (!referrer) {
      res.status(400).json({ error: 'Invalid referral ID. Please check the Sales ID (e.g. SAG-SLS-001) or leave it blank.' });
      return;
    }
    referredBySalesId = referrer.id;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const customer = await prisma.customer.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      mobile: parsed.data.mobile,
      passwordHash,
      referredBySalesId
    },
    select: { id: true, name: true, email: true, mobile: true, walletBalance: true, createdAt: true }
  });

  if (referredBySalesId) {
    await creditSalesPoints(
      referredBySalesId,
      1,
      'CUSTOMER_REFERRAL',
      `Customer signup referral: ${customer.name} (${customer.email})`
    );
  }

  const token = jwt.sign({ customerId: customer.id, email: customer.email, role: 'CUSTOMER' }, env.JWT_SECRET, {
    expiresIn: '7d'
  });
  res.cookie(CUSTOMER_COOKIE_NAME, token, cookieOpts());
  res.status(201).json({ customer });
});

portalRouter.post('/customer/login', authLimiter, async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email and password required' });
    return;
  }
  const customer = await prisma.customer.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!customer) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const valid = await bcrypt.compare(parsed.data.password, customer.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const token = jwt.sign({ customerId: customer.id, email: customer.email, role: 'CUSTOMER' }, env.JWT_SECRET, {
    expiresIn: '7d'
  });
  res.cookie(CUSTOMER_COOKIE_NAME, token, cookieOpts());
  res.json({
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      mobile: customer.mobile
    }
  });
});

portalRouter.post('/customer/logout', (_req: Request, res: Response) => {
  res.clearCookie(CUSTOMER_COOKIE_NAME);
  res.json({ ok: true });
});

portalRouter.get('/customer/me', async (req: Request, res: Response) => {
  const token = req.cookies?.[CUSTOMER_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { customerId: number; role: string };
    if (decoded.role !== 'CUSTOMER') {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const customer = await prisma.customer.findUnique({
      where: { id: decoded.customerId },
      select: { id: true, name: true, email: true, mobile: true, walletBalance: true, referredBySalesId: true, createdAt: true }
    });
    if (!customer) {
      res.status(401).json({ error: 'Account not found' });
      return;
    }

    const cleanMob = customer.mobile.replace(/\D/g, '').slice(-10);
    const mobileVariants = Array.from(
      new Set([customer.mobile, cleanMob, `+91${cleanMob}`, `91${cleanMob}`])
    );

    const [consultations, orders, kundlis, settingsRows, walletTransactions, consultationFee] = await Promise.all([
      prisma.consultation.findMany({
        where: { OR: [{ customerId: customer.id }, { mobile: { in: mobileVariants } }] },
        include: { expert: { select: { id: true, nameEn: true, nameHi: true, expertCode: true, photoUrl: true } } },
        orderBy: { createdAt: 'desc' },
        take: 30
      }),
      prisma.order.findMany({
        where: { OR: [{ customerId: customer.id }, { mobile: { in: mobileVariants } }] },
        include: {
          book: { select: { id: true, titleEn: true, titleHi: true, slug: true } },
          product: { select: { id: true, nameEn: true, nameHi: true, slug: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 30
      }),
      prisma.savedKundli.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: 'desc' },
        take: 20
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
        where: { customerId: customer.id },
        orderBy: { createdAt: 'desc' },
        take: 50
      }),
      getDefaultConsultationFee()
    ]);

    const paymentSettings: Record<string, string> = {};
    for (const s of settingsRows) {
      const val = s.value || s.valueEn || s.valueHi;
      if (val) paymentSettings[s.key] = val;
    }

    res.json({
      customer: {
        ...customer,
        walletBalance: Number(customer.walletBalance || 0)
      },
      consultations,
      orders,
      kundlis,
      paymentSettings,
      walletTransactions,
      consultationFee
    });
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
});

// ---------------- EXPERT AUTH & PORTAL ----------------
portalRouter.post('/expert/login', authLimiter, async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email/ID and password required' });
    return;
  }
  const identifier = parsed.data.email.trim();
  const expert = await prisma.expert.findFirst({
    where: {
      OR: [{ email: identifier.toLowerCase() }, { expertCode: identifier.toUpperCase() }]
    }
  });
  if (!expert || !expert.passwordHash || !expert.active) {
    res.status(401).json({ error: 'Invalid credentials or inactive account' });
    return;
  }
  const valid = await bcrypt.compare(parsed.data.password, expert.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }
  const token = jwt.sign(
    { expertId: expert.id, email: expert.email || expert.expertCode, role: 'EXPERT' },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie(EXPERT_COOKIE_NAME, token, cookieOpts());
  res.json({
    expert: {
      id: expert.id,
      expertCode: expert.expertCode,
      email: expert.email,
      nameEn: expert.nameEn,
      nameHi: expert.nameHi,
      photoUrl: expert.photoUrl
    }
  });
});

portalRouter.post('/expert/logout', (_req: Request, res: Response) => {
  res.clearCookie(EXPERT_COOKIE_NAME);
  res.json({ ok: true });
});

portalRouter.get('/expert/me', async (req: Request, res: Response) => {
  const token = req.cookies?.[EXPERT_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { expertId: number; role: string };
    if (decoded.role !== 'EXPERT') {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const expert = await prisma.expert.findUnique({
      where: { id: decoded.expertId },
      select: {
        id: true,
        expertCode: true,
        email: true,
        nameEn: true,
        nameHi: true,
        specialityEn: true,
        specialityHi: true,
        bioEn: true,
        bioHi: true,
        photoUrl: true,
        certificateUrl: true,
        experienceYears: true,
        languages: true,
        whatsapp: true,
        rating: true,
        walletPoints: true,
        consultationFee: true,
        active: true,
        createdAt: true
      }
    });
    if (!expert || !expert.active) {
      res.status(401).json({ error: 'Expert account inactive or not found' });
      return;
    }

    const [consultations, events, settingsRows, walletTransactions, pointValueRupees] = await Promise.all([
      prisma.consultation.findMany({
        where: { OR: [{ expertId: expert.id }, { expertId: null }] },
        orderBy: { createdAt: 'desc' },
        take: 100
      }),
      prisma.event.findMany({
        where: {
          active: true,
          experts: { some: { expertId: expert.id } }
        },
        include: {
          experts: {
            include: {
              expert: { select: { id: true, nameEn: true, nameHi: true, photoUrl: true, expertCode: true } }
            }
          }
        },
        orderBy: { eventDate: 'asc' }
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
        where: { expertId: expert.id },
        orderBy: { createdAt: 'desc' },
        take: 50
      }),
      getPointValueRupees()
    ]);

    const paymentSettings: Record<string, string> = {};
    for (const s of settingsRows) {
      const val = s.value || s.valueEn || s.valueHi;
      if (val) paymentSettings[s.key] = val;
    }

    const wallet = {
      points: expert.walletPoints,
      pointValueRupees,
      rupeeValue: Number((expert.walletPoints * pointValueRupees).toFixed(2)),
      transactions: walletTransactions
    };

    res.json({ expert, consultations, events, paymentSettings, wallet });
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
});

portalRouter.patch('/expert/consultations/:id', async (req: Request, res: Response) => {
  const token = req.cookies?.[EXPERT_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { expertId: number; role: string };
    if (decoded.role !== 'EXPERT') {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const id = Number(req.params.id);
    const existing = await prisma.consultation.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }
    if (existing.expertId && existing.expertId !== decoded.expertId) {
      res.status(403).json({ error: 'Assigned to another expert' });
      return;
    }
    const { status, notes } = req.body as {
      status?: 'NEW' | 'CONTACTED' | 'CONFIRMED' | 'DONE' | 'CANCELLED';
      notes?: string;
    };
    const updated = await prisma.consultation.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(typeof notes === 'string' ? { notes } : {}),
        expertId: existing.expertId ?? decoded.expertId
      }
    });
    res.json({ consultation: updated });
  } catch {
    res.status(401).json({ error: 'Invalid session' });
  }
});
