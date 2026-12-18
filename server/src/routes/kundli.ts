import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { searchCitiesAsync } from '../lib/cities.js';
import { calculateKundli, generateKundliReading } from '../services/kundliEngine.js';

export const kundliRouter = Router();

const kundliLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many Kundli requests, please try again shortly.' }
});

const kundliSchema = z.object({
  name: z.string().trim().min(1).max(120),
  gender: z.enum(['male', 'female', 'other']).optional().default('male'),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time_of_birth: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).default('12:00:00'),
  city: z.string().trim().max(120).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  timezone_iana: z.string().trim().max(80).optional(),
  unknown_time: z.boolean().optional().default(false),
  language: z.enum(['en', 'hi']).optional().default('hi'),
  save: z.boolean().optional().default(true)
});

function isExpertOrStaff(req: Request): boolean {
  try {
    const expertToken = req.cookies?.shivastro_expert_token;
    if (expertToken) {
      const decoded = jwt.verify(expertToken, env.JWT_SECRET) as { expertId?: number; role?: string };
      if (decoded?.role === 'EXPERT' && decoded.expertId) {
        return true;
      }
    }
    const staffToken = req.cookies?.shivastro_token;
    if (staffToken) {
      const decoded = jwt.verify(staffToken, env.JWT_SECRET) as { role?: string };
      if (decoded?.role === 'ADMIN' || decoded?.role === 'EDITOR' || decoded?.role === 'EXPERT') {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

kundliRouter.get('/cities', async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const cities = await searchCitiesAsync(q, 12);
  res.json({ cities });
});

kundliRouter.get('/kundli/list', async (req: Request, res: Response) => {
  if (!isExpertOrStaff(req)) {
    res.status(401).json({ error: 'Expert or Admin login required' });
    return;
  }
  const kundlis = await prisma.savedKundli.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  res.json({ kundlis });
});

kundliRouter.post('/kundli', kundliLimiter, async (req: Request, res: Response) => {
  if (!isExpertOrStaff(req)) {
    res.status(401).json({ error: 'Expert or Admin login required to generate Kundli' });
    return;
  }
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid Kundli input', details: parsed.error.flatten() });
    return;
  }

  try {
    const chart = await calculateKundli(parsed.data);
    const [reading_hi, reading_en] = await Promise.all([
      generateKundliReading(chart, 'hi'),
      generateKundliReading(chart, 'en')
    ]);
    const reading = parsed.data.language === 'hi' ? reading_hi : reading_en;
    const payload = { ...chart, reading, reading_hi, reading_en };

    let savedId: number | null = null;
    if (parsed.data.save !== false) {
      const existing = await prisma.savedKundli.findFirst({
        where: {
          name: chart.meta.name,
          birthDate: chart.meta.date_of_birth,
          birthTime: chart.meta.time_of_birth,
          city: chart.meta.city,
          unknownTime: chart.meta.unknown_time
        }
      });

      if (existing) {
        const updated = await prisma.savedKundli.update({
          where: { id: existing.id },
          data: {
            latitude: chart.meta.latitude,
            longitude: chart.meta.longitude,
            timezoneIana: chart.meta.timezone_iana,
            lagnaSign: chart.lagna.sign,
            rashiSign: chart.moon_summary.sign,
            nakshatra: chart.moon_summary.nakshatra_en,
            chartData: payload as unknown as object
          }
        });
        savedId = updated.id;
      } else {
        const saved = await prisma.savedKundli.create({
          data: {
            customerId: null,
            name: chart.meta.name,
            birthDate: chart.meta.date_of_birth,
            birthTime: chart.meta.time_of_birth,
            city: chart.meta.city,
            latitude: chart.meta.latitude,
            longitude: chart.meta.longitude,
            timezoneIana: chart.meta.timezone_iana,
            unknownTime: chart.meta.unknown_time,
            lagnaSign: chart.lagna.sign,
            rashiSign: chart.moon_summary.sign,
            nakshatra: chart.moon_summary.nakshatra_en,
            chartData: payload as unknown as object
          }
        });
        savedId = saved.id;
      }
    }

    res.json({ ...payload, savedId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Kundli calculation failed';
    res.status(400).json({ error: msg });
  }
});

kundliRouter.delete('/kundli/:id', async (req: Request, res: Response) => {
  if (!isExpertOrStaff(req)) {
    res.status(401).json({ error: 'Expert or Admin login required' });
    return;
  }
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) {
    res.status(400).json({ error: 'Invalid Kundli ID' });
    return;
  }
  await prisma.savedKundli.delete({ where: { id } }).catch(() => null);
  res.json({ ok: true });
});

kundliRouter.post('/kundli/reading', async (req: Request, res: Response) => {
  if (!isExpertOrStaff(req)) {
    res.status(401).json({ error: 'Expert or Admin authentication required' });
    return;
  }
  const { chart, language } = req.body as { chart?: unknown; language?: 'en' | 'hi' };
  if (!chart || typeof chart !== 'object') {
    res.status(400).json({ error: 'Computed chart JSON required' });
    return;
  }
  const reading = await generateKundliReading(chart as any, language === 'en' ? 'en' : 'hi');
  res.json({ reading });
});
