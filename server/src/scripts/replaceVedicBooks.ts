import 'dotenv/config';
import { prisma } from '../lib/prisma.js';

const VEDIC_BOOKS = [
  {
    slug: 'rigveda',
    titleEn: 'Rigveda (Complete Samhita)',
    titleHi: 'ऋग्वेद (संपूर्ण संहिता)',
    authorEn: 'Vedic Tradition (Sanatan Shastra)',
    authorHi: 'वैदिक ऋषि परंपरा (सनातन शास्त्र)',
    descEn: 'The oldest and foundational Veda containing sacred Suktas, Gayatri Mantra, Surya & Agni hymns, and cosmic philosophy. Free full PDF download.',
    descHi: 'सृष्टि का प्राचीनतम और प्रथम वेद — जिसमें पवित्र सूक्त, गायत्री मंत्र, सूर्य व अग्नि स्तुति एवं वैदिक ज्ञान का भंडार है। निःशुल्क पूर्ण PDF डाउनलोड करें।',
    coverUrl: '/images/books/rigveda.svg',
    pdfPath: '/uploads/private/rigved.pdf',
    previewPdfPath: '/uploads/private/rigved.pdf',
    language: 'hi',
    price: 0,
    isFree: true,
    hasHardCopy: false,
    stock: 0,
    featured: true,
    active: true
  },
  {
    slug: 'yajurveda',
    titleEn: 'Yajurveda (Complete Samhita)',
    titleHi: 'यजुर्वेद (संपूर्ण संहिता)',
    authorEn: 'Vedic Tradition (Sanatan Shastra)',
    authorHi: 'वैदिक ऋषि परंपरा (सनातन शास्त्र)',
    descEn: 'The sacred Veda of Yajna, Karma-Kanda, Vedic rituals, Havan mantras, and spiritual discipline. Free full PDF download.',
    descHi: 'यज्ञ, हवन, कर्मकांड, वैदिक अनुष्ठान एवं आध्यात्मिक साधना का प्रमुख वेद। निःशुल्क पूर्ण PDF डाउनलोड करें।',
    coverUrl: '/images/books/yajurveda.svg',
    pdfPath: '/uploads/private/yajurved.pdf',
    previewPdfPath: '/uploads/private/yajurved.pdf',
    language: 'hi',
    price: 0,
    isFree: true,
    hasHardCopy: false,
    stock: 0,
    featured: true,
    active: true
  },
  {
    slug: 'samaveda',
    titleEn: 'Samaveda (Complete Samhita)',
    titleHi: 'सामवेद (संपूर्ण संहिता)',
    authorEn: 'Vedic Tradition (Sanatan Shastra)',
    authorHi: 'वैदिक ऋषि परंपरा (सनातन शास्त्र)',
    descEn: 'The Veda of sacred melodies, Vedic Chhanda, musical chanting, and devotion. Free full PDF download.',
    descHi: 'संगीत, छंद, मंत्रोच्चार एवं भक्ति-उपासना का पावन वेद। निःशुल्क पूर्ण PDF डाउनलोड करें।',
    coverUrl: '/images/books/samaveda.jpg',
    pdfPath: '/uploads/private/samved.pdf',
    previewPdfPath: '/uploads/private/samved.pdf',
    language: 'hi',
    price: 0,
    isFree: true,
    hasHardCopy: false,
    stock: 0,
    featured: true,
    active: true
  },
  {
    slug: 'atharvaveda-part-1',
    titleEn: 'Atharvaveda — Part 1',
    titleHi: 'अथर्ववेद — भाग 1',
    authorEn: 'Vedic Tradition (Sanatan Shastra)',
    authorHi: 'वैदिक ऋषि परंपरा (सनातन शास्त्र)',
    descEn: 'Part 1 of the Atharvaveda covering Ayurveda, healing mantras, household welfare, peace, and protective hymns. Free full PDF download.',
    descHi: 'अथर्ववेद भाग 1 — आयुर्वेद, आरोग्य, शांति, रक्षा मंत्र एवं लोक-कल्याण के ज्ञान से परिपूर्ण। निःशुल्क पूर्ण PDF डाउनलोड करें।',
    coverUrl: '/images/books/atharvaveda-1.jpg',
    pdfPath: '/uploads/private/arthved-part-1.pdf',
    previewPdfPath: '/uploads/private/arthved-part-1.pdf',
    language: 'hi',
    price: 0,
    isFree: true,
    hasHardCopy: false,
    stock: 0,
    featured: true,
    active: true
  },
  {
    slug: 'atharvaveda-part-2',
    titleEn: 'Atharvaveda — Part 2',
    titleHi: 'अथर्ववेद — भाग 2',
    authorEn: 'Vedic Tradition (Sanatan Shastra)',
    authorHi: 'वैदिक ऋषि परंपरा (सनातन शास्त्र)',
    descEn: 'Part 2 of the Atharvaveda covering spiritual wisdom, cosmic hymns, Prithvi Sukta, and Sanatan philosophy. Free full PDF download.',
    descHi: 'अथर्ववेद भाग 2 — अध्यात्म, पृथ्वी सूक्त, ब्रह्मविद्या एवं सनातन दर्शन का दिव्य ग्रंथ। निःशुल्क पूर्ण PDF डाउनलोड करें।',
    coverUrl: '/images/books/atharvaveda-2.jpg',
    pdfPath: '/uploads/private/atharva-2.pdf',
    previewPdfPath: '/uploads/private/atharva-2.pdf',
    language: 'hi',
    price: 0,
    isFree: true,
    hasHardCopy: false,
    stock: 0,
    featured: true,
    active: true
  }
];

async function main() {
  await prisma.order.updateMany({ where: { bookId: { not: null } }, data: { bookId: null } });
  const deleted = await prisma.book.deleteMany({});
  console.log(`Deleted ${deleted.count} old books.`);

  for (const b of VEDIC_BOOKS) {
    await prisma.book.create({ data: b });
    console.log(`Created free Vedic book: ${b.slug} -> ${b.pdfPath}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
