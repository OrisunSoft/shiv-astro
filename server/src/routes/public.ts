import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { getDefaultConsultationFee, getPointValueRupees } from '../lib/wallet.js';
import { uploadPublicImage, privateDir, publicDir } from '../middleware/upload.js';
import { sendWhatsAppMessage, getAdminWhatsAppNumber, buildWaMeLink } from '../services/whatsapp.js';
import { verifyDownloadToken } from '../services/signedUrl.js';

export const publicRouter = Router();

const consultationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many consultation requests. Please try again after an hour.' }
});

publicRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'shivastro-api' });
});

publicRouter.get('/settings/public', async (_req, res, next) => {
  try {
    const publicKeys = [
      'whatsapp_number',
      'call_number',
      'secondary_phone',
      'email',
      'website_url',
      'social_twitter',
      'upi_id',
      'upi_qr_url',
      'address',
      'map_link',
      'hours',
      'social_instagram',
      'social_youtube',
      'social_facebook',
      'social_twitter',
      'trust_years',
      'trust_consultations',
      'trust_languages',
      'trust_gems',
      'hero_headline',
      'hero_subline',
      'hero_video_url',
      'logo_en_url',
      'logo_hi_url',
      'about_story',
      'about_mission',
      'about_lineage',
      'about_video_url',
      'faqs_json',
      'policy_privacy',
      'policy_terms',
      'policy_refund',
      'policy_disclaimer'
    ];
    const rows = await prisma.setting.findMany({
      where: { key: { in: publicKeys } }
    });
    const settings: Record<string, { value: string | null; valueEn: string | null; valueHi: string | null }> = {};
    for (const r of rows) {
      settings[r.key] = { value: r.value, valueEn: r.valueEn, valueHi: r.valueHi };
    }
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/experts', async (req, res, next) => {
  try {
    const featured = req.query.featured === 'true';
    const experts = await prisma.expert.findMany({
      where: { active: true, ...(featured ? { featured: true } : {}) },
      select: {
        id: true,
        expertCode: true,
        nameEn: true,
        nameHi: true,
        specialityEn: true,
        specialityHi: true,
        bioEn: true,
        bioHi: true,
        photoUrl: true,
        experienceYears: true,
        languages: true,
        whatsapp: true,
        rating: true,
        featured: true,
        active: true,
        sortOrder: true,
        createdAt: true
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }]
    });
    res.json({ experts });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/events', async (req, res, next) => {
  try {
    const featured = req.query.featured === 'true';
    const events = await prisma.event.findMany({
      where: { active: true, ...(featured ? { featured: true } : {}) },
      include: {
        experts: {
          include: {
            expert: {
              select: {
                id: true,
                expertCode: true,
                nameEn: true,
                nameHi: true,
                specialityEn: true,
                specialityHi: true,
                photoUrl: true
              }
            }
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

const consultationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  place: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  birthDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid birth date'),
  birthTime: z.string().trim().max(30).optional().nullable(),
  motherName: z.string().trim().max(120).optional().nullable(),
  fatherName: z.string().trim().max(120).optional().nullable(),
  grandfatherName: z.string().trim().max(120).optional().nullable(),
  grandmotherName: z.string().trim().max(120).optional().nullable(),
  varna: z.string().trim().max(80).optional().nullable(),
  gotra: z.string().trim().max(80).optional().nullable(),
  question: z.string().trim().max(1000).optional().nullable(),
  language: z.enum(['hi', 'en']).default('hi'),
  expertId: z.number().int().positive().optional().nullable(),
  useWallet: z.boolean().optional().default(true),
  consent: z.literal(true, { errorMap: () => ({ message: 'Consent is required' }) }),
  website: z.string().optional() // honeypot
});

publicRouter.post('/consultations', consultationLimiter, async (req, res, next) => {
  try {
    const parsed = consultationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking data' });
      return;
    }
    const data = parsed.data;
    // Honeypot triggered: silently accept without saving
    if (data.website && data.website.trim().length > 0) {
      res.status(201).json({ bookingId: 0, waLink: '' });
      return;
    }

    const expert = data.expertId
      ? await prisma.expert.findUnique({ where: { id: data.expertId } })
      : null;

    let customerId: number | null = null;
    try {
      const token = req.cookies?.shivastro_customer_token;
      if (token) {
        const decoded = jwt.verify(token, env.JWT_SECRET) as { customerId?: number; role?: string };
        if (decoded?.role === 'CUSTOMER' && decoded.customerId) customerId = decoded.customerId;
      }
    } catch {
      customerId = null;
    }

    if (!customerId) {
      res.status(401).json({
        error: 'Please login to your customer account and recharge your wallet to talk to an expert.'
      });
      return;
    }

    let feeCharged = 0;
    let paidFromWallet = false;
    let updatedWalletBalance: number | null = null;
    let consultation: Awaited<ReturnType<typeof prisma.consultation.create>>;

    const fee = Number(expert?.consultationFee || 0) > 0
      ? Number(expert!.consultationFee)
      : await getDefaultConsultationFee();
    const pointValueRupees = await getPointValueRupees();

    if (fee > 0) {
      const txResult = await prisma.$transaction(async (tx) => {
        const cust = await tx.customer.findUnique({
          where: { id: customerId! },
          select: { id: true, walletBalance: true }
        });
        const currentBal = Number(cust?.walletBalance || 0);
        if (!cust || currentBal < fee) {
          return { insufficient: true as const, currentBal, fee };
        }
        const updatedCust = await tx.customer.update({
          where: { id: customerId! },
          data: { walletBalance: { decrement: fee } },
          select: { walletBalance: true }
        });
        const created = await tx.consultation.create({
          data: {
            name: data.name,
            place: data.place,
            mobile: `+91${data.mobile}`,
            birthDate: new Date(data.birthDate),
            birthTime: data.birthTime || null,
            motherName: data.motherName || null,
            fatherName: data.fatherName || null,
            grandfatherName: data.grandfatherName || null,
            grandmotherName: data.grandmotherName || null,
            varna: data.varna || null,
            gotra: data.gotra || null,
            question: data.question || null,
            language: data.language,
            expertId: expert?.id ?? null,
            customerId,
            feeCharged: fee,
            paidFromWallet: true,
            consent: true,
            status: 'NEW'
          }
        });
        await tx.walletTransaction.create({
          data: {
            ownerType: 'CUSTOMER',
            customerId: customerId!,
            type: 'DEBIT',
            points: 0,
            amount: -fee,
            reason: 'CONSULTATION_ADVICE',
            description: `Jyotish Advice #${created.id}${expert ? ` (${expert.nameEn})` : ''}`
          }
        });
        if (expert?.id) {
          const earnedPoints = Math.max(1, Math.round(fee / pointValueRupees));
          await tx.expert.update({
            where: { id: expert.id },
            data: { walletPoints: { increment: earnedPoints } }
          });
          await tx.walletTransaction.create({
            data: {
              ownerType: 'EXPERT',
              expertId: expert.id,
              type: 'CREDIT',
              points: earnedPoints,
              amount: fee,
              reason: 'CONSULTATION_EARNING',
              description: `Consultation #${created.id} from ${data.name} (₹${fee})`
            }
          });
        }
        return {
          insufficient: false as const,
          created,
          walletBalance: Number(updatedCust.walletBalance || 0),
          fee
        };
      });

      if (txResult.insufficient) {
        res.status(400).json({
          error: `Insufficient wallet balance (₹${txResult.currentBal}). Consultation fee is ₹${txResult.fee}. Please recharge your wallet and confirm with Admin on WhatsApp.`
        });
        return;
      }
      consultation = txResult.created;
      feeCharged = txResult.fee;
      paidFromWallet = true;
      updatedWalletBalance = txResult.walletBalance;
    } else {
      consultation = await prisma.consultation.create({
        data: {
          name: data.name,
          place: data.place,
          mobile: `+91${data.mobile}`,
          birthDate: new Date(data.birthDate),
          birthTime: data.birthTime || null,
          motherName: data.motherName || null,
          fatherName: data.fatherName || null,
          grandfatherName: data.grandfatherName || null,
          grandmotherName: data.grandmotherName || null,
          varna: data.varna || null,
          gotra: data.gotra || null,
          question: data.question || null,
          language: data.language,
          expertId: expert?.id ?? null,
          customerId,
          consent: true,
          status: 'NEW'
        }
      });
    }

    const adminNumber = await getAdminWhatsAppNumber();
    const expertName = expert ? (data.language === 'hi' ? expert.nameHi || expert.nameEn : expert.nameEn) : 'Any Expert';

    const customerMsg =
      data.language === 'hi'
        ? `नमस्ते ${data.name} जी, शिव एस्ट्रो में आपकी परामर्श बुकिंग (#${consultation.id}) प्राप्त हो गई है। हमारी टीम शीघ्र ही आपसे WhatsApp/कॉल पर संपर्क करेगी।`
        : `Namaste ${data.name}, your ShivAstro consultation booking (#${consultation.id}) is received. Our team will contact you shortly on WhatsApp/call.`;

    const adminMsg = `New ShivAstro Booking #${consultation.id}\nName: ${data.name}\nPlace: ${data.place}\nMobile: +91${data.mobile}\nExpert: ${expertName}\nLanguage: ${data.language.toUpperCase()}`;

    await sendWhatsAppMessage({
      toNumber: data.mobile,
      template: 'booking_confirmation',
      text: customerMsg,
      payload: { consultationId: consultation.id, language: data.language }
    });

    await sendWhatsAppMessage({
      toNumber: adminNumber,
      template: 'admin_booking_alert',
      text: adminMsg,
      payload: { consultationId: consultation.id }
    });

    if (expert?.whatsapp) {
      await sendWhatsAppMessage({
        toNumber: expert.whatsapp,
        template: 'expert_booking_alert',
        text: adminMsg,
        payload: { consultationId: consultation.id, expertId: expert.id }
      });
    }

    const userContinueText =
      data.language === 'hi'
        ? `नमस्ते शिव एस्ट्रो, मैंने परामर्श बुकिंग #${consultation.id} (${data.name}, ${data.place}) की है।`
        : `Namaste ShivAstro, I have submitted consultation booking #${consultation.id} (${data.name}, ${data.place}).`;

    const waLink = buildWaMeLink(adminNumber, userContinueText);

    res.status(201).json({
      bookingId: consultation.id,
      waLink,
      feeCharged,
      paidFromWallet,
      walletBalance: updatedWalletBalance
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/books', async (req, res, next) => {
  try {
    const featured = req.query.featured === 'true';
    const books = await prisma.book.findMany({
      where: { active: true, ...(featured ? { featured: true } : {}) },
      orderBy: { id: 'asc' },
      select: {
        id: true,
        titleEn: true,
        titleHi: true,
        authorEn: true,
        authorHi: true,
        descEn: true,
        descHi: true,
        coverUrl: true,
        previewPages: true,
        pages: true,
        language: true,
        price: true,
        isFree: true,
        hasHardCopy: true,
        stock: true,
        featured: true,
        slug: true
      }
    });
    res.json({ books });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/books/:slug', async (req, res, next) => {
  try {
    const book = await prisma.book.findFirst({
      where: { slug: req.params.slug, active: true },
      select: {
        id: true,
        titleEn: true,
        titleHi: true,
        authorEn: true,
        authorHi: true,
        descEn: true,
        descHi: true,
        tocEn: true,
        tocHi: true,
        coverUrl: true,
        previewPdfPath: true,
        previewPages: true,
        pages: true,
        language: true,
        price: true,
        isFree: true,
        hasHardCopy: true,
        stock: true,
        slug: true
      }
    });
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }
    res.json({ book });
  } catch (err) {
    next(err);
  }
});

function resolveBookPdfPath(fileRef: string): string | null {
  const base = path.basename(fileRef);
  const candidates = [
    fileRef.startsWith('/uploads/public/') ? path.join(publicDir, base) : path.join(privateDir, base),
    path.join(privateDir, base),
    path.join(publicDir, base),
    path.resolve(process.cwd(), 'uploads/private', base),
    path.resolve(process.cwd(), 'server/uploads/private', base),
    path.resolve(process.cwd(), '../web/public/books', base),
    path.resolve(process.cwd(), 'web/public/books', base)
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

publicRouter.get('/books/:slug/preview', async (req, res, next) => {
  try {
    const book = await prisma.book.findFirst({
      where: { slug: req.params.slug, active: true },
      select: { previewPdfPath: true, pdfPath: true, isFree: true, slug: true }
    });
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }
    const relPath = book.previewPdfPath || (book.isFree ? book.pdfPath : null);
    if (!relPath) {
      res.status(404).json({ error: 'Preview PDF not available' });
      return;
    }
    if (relPath.startsWith('http://') || relPath.startsWith('https://')) {
      try {
        const remoteUrl = encodeURI(relPath);
        const upstream = await fetch(remoteUrl, { redirect: 'follow' });
        if (upstream.ok && upstream.body) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `inline; filename="${book.slug}-preview.pdf"`);
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.send(buf);
          return;
        }
      } catch {
        // fallback to redirect
      }
      res.redirect(302, encodeURI(relPath));
      return;
    }
    const resolved = resolveBookPdfPath(relPath);
    if (!resolved) {
      res.status(404).json({ error: 'PDF file missing on server' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${book.slug}-preview.pdf"`);
    fs.createReadStream(resolved).pipe(res);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/books/:slug/free-download', async (req, res, next) => {
  try {
    const book = await prisma.book.findFirst({
      where: { slug: req.params.slug, active: true, isFree: true },
      select: { pdfPath: true, previewPdfPath: true, slug: true }
    });
    if (!book) {
      res.status(404).json({ error: 'Free book not found' });
      return;
    }
    const fileRef = book.pdfPath || book.previewPdfPath;
    if (!fileRef) {
      res.status(404).json({ error: 'PDF not available' });
      return;
    }
    if (fileRef.startsWith('http://') || fileRef.startsWith('https://')) {
      res.redirect(302, encodeURI(fileRef));
      return;
    }
    const finalPath = resolveBookPdfPath(fileRef);
    if (!finalPath) {
      res.status(404).json({ error: 'PDF file missing on server' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${book.slug}.pdf"`);
    fs.createReadStream(finalPath).pipe(res);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/products', async (req, res, next) => {
  try {
    const featured = req.query.featured === 'true';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const planet = typeof req.query.planet === 'string' ? req.query.planet : undefined;
    const rashi = typeof req.query.rashi === 'string' ? req.query.rashi : undefined;

    const products = await prisma.product.findMany({
      where: {
        active: true,
        ...(featured ? { featured: true } : {}),
        ...(category ? { category } : {}),
        ...(planet ? { planet } : {}),
        ...(rashi ? { rashi } : {})
      },
      orderBy: { id: 'asc' }
    });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug, active: true }
    });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

const orderSchema = z.object({
  type: z.enum(['BOOK', 'PRODUCT']),
  bookId: z.number().int().positive().optional().nullable(),
  productId: z.number().int().positive().optional().nullable(),
  name: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  address: z.string().trim().max(500).optional().nullable(),
  quantity: z.number().int().min(1).max(20).default(1),
  language: z.enum(['hi', 'en']).default('hi'),
  consent: z.literal(true)
});

publicRouter.post('/orders', async (req, res, next) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order data' });
      return;
    }
    const data = parsed.data;
    let unitPrice = 0;
    let itemTitle = '';

    if (data.type === 'BOOK' && data.bookId) {
      const book = await prisma.book.findFirst({ where: { id: data.bookId, active: true } });
      if (!book) {
        res.status(404).json({ error: 'Book not found' });
        return;
      }
      unitPrice = book.isFree ? 0 : Number(book.price);
      itemTitle = data.language === 'hi' ? book.titleHi || book.titleEn : book.titleEn;
    } else if (data.type === 'PRODUCT' && data.productId) {
      const product = await prisma.product.findFirst({ where: { id: data.productId, active: true } });
      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      unitPrice = Number(product.price);
      itemTitle = data.language === 'hi' ? product.nameHi || product.nameEn : product.nameEn;
    } else {
      res.status(400).json({ error: 'Missing bookId or productId' });
      return;
    }

    let orderCustomerId: number | null = null;
    try {
      const token = req.cookies?.shivastro_customer_token;
      if (token) {
        const decoded = jwt.verify(token, env.JWT_SECRET) as { customerId?: number; role?: string };
        if (decoded?.role === 'CUSTOMER' && decoded.customerId) orderCustomerId = decoded.customerId;
      }
    } catch {
      orderCustomerId = null;
    }

    const amount = unitPrice * data.quantity;
    const order = await prisma.order.create({
      data: {
        type: data.type,
        bookId: data.type === 'BOOK' ? data.bookId : null,
        productId: data.type === 'PRODUCT' ? data.productId : null,
        customerId: orderCustomerId,
        name: data.name,
        mobile: `+91${data.mobile}`,
        address: data.address || null,
        quantity: data.quantity,
        amount,
        language: data.language,
        status: 'PENDING'
      }
    });

    const upiRows = await prisma.setting.findMany({
      where: { key: { in: ['upi_id', 'upi_qr_url', 'whatsapp_number'] } }
    });
    const map = new Map(upiRows.map((r) => [r.key, r.value || '']));
    const adminNumber = map.get('whatsapp_number') || '919876543210';

    const waSummary =
      data.language === 'hi'
        ? `नमस्ते शिव एस्ट्रो, मेरा ऑर्डर #${order.id}\nआइटम: ${itemTitle}\nमात्रा: ${data.quantity}\nराशि: ₹${amount}\nनाम: ${data.name}`
        : `Namaste ShivAstro, my Order #${order.id}\nItem: ${itemTitle}\nQty: ${data.quantity}\nAmount: ₹${amount}\nName: ${data.name}`;

    await sendWhatsAppMessage({
      toNumber: adminNumber,
      template: 'order_received',
      text: `New Order #${order.id}: ${itemTitle} x${data.quantity} (₹${amount}) by ${data.name}`,
      payload: { orderId: order.id }
    });

    res.status(201).json({
      order,
      upiId: map.get('upi_id') || 'shivastro@upi',
      upiQrUrl: map.get('upi_qr_url') || null,
      waLink: buildWaMeLink(adminNumber, waSummary)
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/orders/:id/proof', uploadPublicImage.single('proof'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || !req.file) {
      res.status(400).json({ error: 'Valid order ID and image file are required' });
      return;
    }
    const proofUrl = `/uploads/public/${req.file.filename}`;
    const order = await prisma.order.update({
      where: { id },
      data: { paymentProofUrl: proofUrl }
    });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/download/:token', async (req, res, next) => {
  try {
    const verified = verifyDownloadToken(req.params.token);
    if (!verified) {
      res.status(403).json({ error: 'Invalid or expired download link' });
      return;
    }
    const order = await prisma.order.findFirst({
      where: {
        id: verified.orderId,
        bookId: verified.bookId,
        downloadToken: req.params.token,
        status: { in: ['PAID', 'DELIVERED'] }
      },
      include: { book: true }
    });
    if (!order || !order.book || !order.book.pdfPath) {
      res.status(403).json({ error: 'Order is not paid or file unavailable' });
      return;
    }
    if (order.tokenExpires && order.tokenExpires.getTime() < Date.now()) {
      res.status(403).json({ error: 'Download link has expired' });
      return;
    }
    const resolved = path.join(privateDir, path.basename(order.book.pdfPath));
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Book PDF file not found' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${order.book.slug}.pdf"`);
    fs.createReadStream(resolved).pipe(res);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/blog', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const posts = await prisma.blogPost.findMany({
      where: {
        published: true,
        ...(tag ? { tags: { contains: tag } } : {}),
        ...(q
          ? {
              OR: [
                { titleEn: { contains: q } },
                { titleHi: { contains: q } },
                { excerptEn: { contains: q } },
                { excerptHi: { contains: q } }
              ]
            }
          : {})
      },
      orderBy: { createdAt: 'desc' },
      ...(limit ? { take: limit } : {})
    });
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/blog/:slug', async (req, res, next) => {
  try {
    const post = await prisma.blogPost.findFirst({
      where: { slug: req.params.slug, published: true }
    });
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    const related = await prisma.blogPost.findMany({
      where: { published: true, id: { not: post.id } },
      orderBy: { createdAt: 'desc' },
      take: 3
    });
    res.json({ post, related });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/testimonials', async (req, res, next) => {
  try {
    const featured = req.query.featured === 'true';
    const testimonials = await prisma.testimonial.findMany({
      where: { active: true, ...(featured ? { featured: true } : {}) },
      orderBy: { id: 'asc' }
    });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  message: z.string().trim().min(5).max(2000),
  consent: z.literal(true)
});

publicRouter.post('/contact', async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact form' });
      return;
    }
    const saved = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        mobile: `+91${parsed.data.mobile}`,
        message: parsed.data.message
      }
    });
    res.status(201).json({ id: saved.id });
  } catch (err) {
    next(err);
  }
});
