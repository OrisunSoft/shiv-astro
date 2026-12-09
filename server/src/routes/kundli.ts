import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { searchCities } from '../lib/cities.js';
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

function getCustomerIdFromCookie(req: Request): number | null {
  try {
    const token = req.cookies?.shivastro_customer_token;
    if (!token) return null;
    const decoded = jwt.verify(token, env.JWT_SECRET) as { customerId?: number; role?: string };
    return decoded?.role === 'CUSTOMER' && decoded.customerId ? decoded.customerId : null;
  } catch {
    return null;
  }
}

kundliRouter.get('/cities', (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  res.json({ cities: searchCities(q, 12) });
});

kundliRouter.post('/kundli', async (req: Request, res: Response) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid Kundli input', details: parsed.error.flatten() });
    return;
  }

  try {
    const chart = await calculateKundli(parsed.data);
    const reading = await generateKundliReading(chart, parsed.data.language);

    const customerId = getCustomerIdFromCookie(req);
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
  const { chart, language } = req.body as { chart?: unknown; language?: 'en' | 'hi' };
  if (!chart || typeof chart !== 'object') {
    res.status(400).json({ error: 'Computed chart JSON required' });
    return;
  }
  const reading = await generateKundliReading(chart as any, language === 'en' ? 'en' : 'hi');
  res.json({ reading });
});
