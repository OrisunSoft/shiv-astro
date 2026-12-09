import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

/**
 * Idempotently ensures expert login codes, default Acharya login,
 * and initial upcoming events exist on startup (for both local & Hostinger).
 */
export async function bootstrapPortalData(): Promise<void> {
  try {
    const experts = await prisma.expert.findMany({ orderBy: { id: 'asc' } });
    if (experts.length > 0) {
      let defaultHash: string | null = null;
      for (let i = 0; i < experts.length; i++) {
        const ex = experts[i];
        const needsCode = !ex.expertCode;
        const isFirstMissingLogin = i === 0 && (!ex.email || !ex.passwordHash);
        if (needsCode || isFirstMissingLogin) {
          if (isFirstMissingLogin && !defaultHash) {
            defaultHash = await bcrypt.hash('Expert@123!', 10);
          }
          await prisma.expert.update({
            where: { id: ex.id },
            data: {
              ...(needsCode ? { expertCode: `SAG-EXP-${String(i + 1).padStart(3, '0')}` } : {}),
              ...(isFirstMissingLogin
                ? {
                    email: ex.email || 'acharya@shivastro.in',
                    passwordHash: ex.passwordHash || defaultHash!
                  }
                : {})
            }
          });
        }
      }

      const evCount = await prisma.event.count();
      if (evCount === 0) {
        await prisma.event.create({
          data: {
            titleEn: 'Shrimad Bhagwat Katha & Kundli Samadhan Shivir',
            titleHi: 'श्रीमद्भागवत कथा एवं निःशुल्क कुंडली समाधान शिविर',
            descriptionEn:
              '7-day sacred Katha, Navagraha Shanti, and one-on-one Vedic Kundli consultation camp with Acharya Rajkumar Gaur.',
            descriptionHi:
              'आचार्य राजकुमार गौड़ के सानिध्य में सात दिवसीय श्रीमद्भागवत कथा, नवग्रह शांति एवं व्यक्तिगत कुंडली परामर्श शिविर।',
            venueEn: 'Shiv Astro Ashram, Nagla Brahman, Amrauli Barauli Road, Aligarh (UP)',
            venueHi: 'शिव एस्ट्रो आश्रम, नगला ब्राह्मण, अमरौली बरौली रोड, अलीगढ़ (उ.प्र.)',
            contactPerson: 'Pandit Dinesh Sharma',
            contactPhone: '+91 9027120851',
            eventDate: new Date(Date.now() + 7 * 86400000),
            featured: true,
            active: true,
            experts: { create: experts.slice(0, 2).map((ex) => ({ expertId: ex.id })) }
          }
        });
      }
    }
  } catch (err) {
    console.error('[Bootstrap] Portal seed check skipped:', err instanceof Error ? err.message : err);
  }
}
