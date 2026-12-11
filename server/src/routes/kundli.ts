import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { searchCitiesAsync } from '../lib/cities.js';
import { calculateKundli, generateKundliReading } from '../services/kundliEngine.js';

export const kundliRouter = Router();

const kundliSchema = z.object({
  name: z.string().trim().min(1).max(120),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time_of_birth: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).default('12:00:00'),
  city: z.string().trim().max(120).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  timezone_iana: z.string().trim().max(80).optional(),
  unknown_time: z.boolean().optional().default(false),
  language: z.enum(['en', 'hi']).optional().default('hi'),
  save: z.boolean().optional().default(false)
});

function isAuthenticated(req: Request): { authenticated: boolean; customerId: number | null } {
  try {
    const custToken = req.cookies?.shivastro_customer_token;
    if (custToken) {
      const decoded = jwt.verify(custToken, env.JWT_SECRET) as { customerId?: number; role?: string };
      if (decoded?.role === 'CUSTOMER' && decoded.customerId) {
        return { authenticated: true, customerId: decoded.customerId };
      }
    }
    const staffToken = req.cookies?.shivastro_token;
    if (staffToken) {
      const decoded = jwt.verify(staffToken, env.JWT_SECRET) as { role?: string };
      if (decoded?.role === 'ADMIN' || decoded?.role === 'EDITOR' || decoded?.role === 'EXPERT') {
        return { authenticated: true, customerId: null };
      }
    }
  } catch {
    return { authenticated: false, customerId: null };
  }
  return { authenticated: false, customerId: null };
}

kundliRouter.get('/cities', async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const cities = await searchCitiesAsync(q, 12);
  res.json({ cities });
});

kundliRouter.post('/kundli', async (req: Request, res: Response) => {
  const auth = isAuthenticated(req);
  if (!auth.authenticated) {
    res.status(401).json({ error: 'Please login to generate a Kundli' });
    return;
  }
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid Kundli input', details: parsed.error.flatten() });
    return;
  }

  try {
    const chart = await calculateKundli(parsed.data);
    const reading = await generateKundliReading(chart, parsed.data.language);

    const customerId = auth.customerId;
    let savedId: number | null = null;
    if (parsed.data.save || customerId) {
      const saved = await prisma.savedKundli.create({
        data: {
          customerId,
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
          chartData: chart as unknown as object
        }
      });
      savedId = saved.id;
    }

    res.json({ ...chart, reading, savedId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Kundli calculation failed';
    res.status(400).json({ error: msg });
  }
});

kundliRouter.post('/kundli/reading', async (req: Request, res: Response) => {
  if (!isAuthenticated(req).authenticated) {
    res.status(401).json({ error: 'Authentication required' });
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
