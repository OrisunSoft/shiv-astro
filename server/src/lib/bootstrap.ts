import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

/**
 * Idempotently ensures at least 1 Expert (with login & ID code),
 * 1 Customer account, and initial upcoming events exist on startup
 * (for both local & Hostinger live databases).
 */
export async function bootstrapPortalData(): Promise<void> {
  try {
    let experts = await prisma.expert.findMany({ orderBy: { id: 'asc' } });
    const expertHash = await bcrypt.hash('Expert@123!', 10);

    if (experts.length === 0) {
      const created = await prisma.expert.create({
        data: {
          expertCode: 'SAG-EXP-001',
          email: 'acharya@shivastro.in',
          passwordHash: expertHash,
          nameEn: 'Acharya Rajkumar Gaur',
          nameHi: 'आचार्य राजकुमार गौड़',
          specialityEn: 'Director & Specialist: Marriage, Mool Graha, Kaalsarp & Pitra Dosha',
          specialityHi: 'निदेशक एवं विशेषज्ञ: विवाह, मूल ग्रह शांति, कालसर्प व पितृ दोष निवारण',
          bioEn:
            'Director of Shiv Astro Group (The Astrologer Department Of Aryavart). Specialist in Kundli analysis, PDF Horoscope, Marriage, Mool Graha Shanti, Kaalsarp Dosha, Pitra Dosha, Sunderkand, Ramkatha & Shrimad Bhagwat Katha.',
          bioHi:
            'शिव एस्ट्रो ग्रुप (द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त) के निदेशक। जन्म कुंडली विश्लेषण, PDF कुंडली, विवाह, मूल ग्रह शांति, कालसर्प दोष, पितृ दोष, सुंदरकांड, रामकथा एवं श्रीमद्भागवत कथा के विशेषज्ञ।',
          photoUrl: '/images/expert-1.jpg',
          experienceYears: 13,
          languages: 'Hindi, English, Sanskrit',
          whatsapp: '919027120851',
          rating: 4.9,
          featured: true,
          active: true,
          sortOrder: 1
        }
      });
      experts = [created];
    } else {
      for (let i = 0; i < experts.length; i++) {
        const ex = experts[i];
        const needsCode = !ex.expertCode;
        const isFirstMissingLogin = i === 0 && (!ex.email || !ex.passwordHash);
        if (needsCode || isFirstMissingLogin) {
          await prisma.expert.update({
            where: { id: ex.id },
            data: {
              ...(needsCode ? { expertCode: `SAG-EXP-${String(i + 1).padStart(3, '0')}` } : {}),
              ...(isFirstMissingLogin
                ? {
                    email: ex.email || 'acharya@shivastro.in',
                    passwordHash: ex.passwordHash || expertHash
                  }
                : {})
            }
          });
        }
      }
    }

    // Ensure at least 1 Customer account exists
    const customerCount = await prisma.customer.count();
    if (customerCount === 0) {
      const custHash = await bcrypt.hash('Customer@123!', 10);
      await prisma.customer.create({
        data: {
          name: 'Rohan Sharma',
          email: 'customer@shivastro.in',
          mobile: '9876543210',
          passwordHash: custHash
        }
      });
    }

    // Ensure at least 1 Upcoming Event exists
    const evCount = await prisma.event.count();
    if (evCount === 0 && experts.length > 0) {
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
  } catch (err) {
    console.error('[Bootstrap] Portal seed check skipped:', err instanceof Error ? err.message : err);
  }
}
