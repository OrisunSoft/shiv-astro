import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');
const publicDir = path.join(uploadDir, 'public');
const privateDir = path.join(uploadDir, 'private');

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(privateDir, { recursive: true });

function writeSvg(filename: string, title: string, subtitle: string, accent = '#C9A24A', bg = '#FFFCF5') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="${bg}"/>
  <rect x="20" y="20" width="560" height="560" rx="24" fill="none" stroke="${accent}" stroke-width="3"/>
  <circle cx="300" cy="240" r="110" fill="none" stroke="#1E1A5A" stroke-width="2" opacity="0.25"/>
  <circle cx="300" cy="240" r="78" fill="none" stroke="${accent}" stroke-width="2" opacity="0.6"/>
  <polygon points="300,150 320,220 390,240 320,260 300,330 280,260 210,240 280,220" fill="#1E1A5A" opacity="0.85"/>
  <circle cx="300" cy="240" r="10" fill="${accent}"/>
  <text x="300" y="420" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="bold" fill="#1E1A5A">${title.replace(/&/g, '&amp;')}</text>
  <text x="300" y="460" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#1D5FA6">${subtitle.replace(/&/g, '&amp;')}</text>
  <text x="300" y="530" text-anchor="middle" font-family="sans-serif" font-size="14" fill="${accent}">SHIVASTRO • CELESTIAL ASTROLOGY</text>
</svg>`;
  fs.writeFileSync(path.join(publicDir, filename), svg, 'utf8');
  return `/uploads/public/${filename}`;
}

function writeMinimalPdf(targetPath: string, title: string, lines: string[]) {
  // Valid minimal single/multi-line PDF 1.4
  const contentLines = [
    'BT',
    '/F1 18 Tf',
    '50 750 Td',
    `(${title.replace(/[()\\]/g, '')}) Tj`,
    '/F1 12 Tf',
    ...lines.map((l, i) => `0 ${i === 0 ? -36 : -22} Td (${l.replace(/[()\\]/g, '')}) Tj`),
    'ET'
  ].join('\n');

  const objects: string[] = [];
  objects.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
  objects.push('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj');
  objects.push('3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj');
  objects.push(`4 0 obj << /Length ${Buffer.byteLength(contentLines, 'utf8')} >> stream\n${contentLines}\nendstream endobj`);
  objects.push('5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj');

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  fs.writeFileSync(targetPath, pdf, 'utf8');
}

async function main() {
  console.log('Seeding ShivAstro database...');

  // 1. Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shivastro.in').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(adminPass, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'ShivAstro Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN'
    }
  });

  // 2. Settings
  const qrUrl = writeSvg('upi-qr-sample.svg', 'UPI QR CODE', 'Scan with any UPI App', '#1E1A5A', '#FFFFFF');
  const settingsData = [
    { key: 'whatsapp_number', value: '919876543210' },
    { key: 'call_number', value: '+919876543210' },
    { key: 'upi_id', value: 'shivastro@upi' },
    { key: 'upi_qr_url', value: qrUrl },
    {
      key: 'address',
      valueEn: '24, Vishwanath Marg, Varanasi, Uttar Pradesh 221001',
      valueHi: '24, विश्वनाथ मार्ग, वाराणसी, उत्तर प्रदेश 221001'
    },
    { key: 'map_link', value: 'https://maps.google.com/?q=Varanasi,Uttar+Pradesh' },
    {
      key: 'hours',
      valueEn: 'Mon – Sat: 9:30 AM – 7:30 PM IST',
      valueHi: 'सोमवार – शनिवार: प्रातः 9:30 – सायं 7:30'
    },
    { key: 'social_instagram', value: 'https://instagram.com' },
    { key: 'social_youtube', value: 'https://youtube.com' },
    { key: 'social_facebook', value: 'https://facebook.com' },
    { key: 'trust_years', value: '25+', valueEn: 'Years of Lineage', valueHi: 'वर्षों की परंपरा' },
    { key: 'trust_consultations', value: '18,500+', valueEn: 'Consultations Guided', valueHi: 'परामर्श पूर्ण' },
    { key: 'trust_languages', value: 'Hindi & English', valueEn: 'Languages Spoken', valueHi: 'हिंदी एवं अंग्रेजी' },
    { key: 'trust_gems', value: '100% Lab', valueEn: 'Certified Gemstones', valueHi: 'प्रमाणित रत्न' },
    {
      key: 'hero_headline',
      valueEn: 'Clarity Through Authentic Vedic Jyotish',
      valueHi: 'प्रामाणिक वैदिक ज्योतिष से जीवन में स्पष्टता'
    },
    {
      key: 'hero_subline',
      valueEn: 'Consult experienced Jyotish acharyas for Kundli, Muhurta, Vastu, and certified Vedic remedies.',
      valueHi: 'कुंडली, मुहूर्त, वास्तु और प्रमाणित वैदिक मार्गदर्शन के लिए अनुभवी ज्योतीषाचार्यों से परामर्श लें।'
    },
    { key: 'hero_video_url', value: '/assets/hero-video.mp4' },
    { key: 'logo_en_url', value: '/assets/logo-en.jpg' },
    { key: 'logo_hi_url', value: '/assets/logo-hi.jpg' },
    {
      key: 'about_story',
      valueEn: 'Founded in the sacred tradition of Kashi, ShivAstro brings classical Parashari and Jaimini Jyotish to modern families with honesty and clarity.',
      valueHi: 'काशी की पावन परंपरा से प्रेरित शिव एस्ट्रो, आधुनिक परिवारों तक शास्त्रीय पाराशरी एवं जैमिनी ज्योतिष को सरल और प्रामाणिक रूप में पहुंचाता है।'
    },
    {
      key: 'about_mission',
      valueEn: 'Our mission is to offer calm, fear-free astrological guidance rooted in scripture—never superstition or false promises.',
      valueHi: 'हमारा उद्देश्य भय-मुक्त, शास्त्र-सम्मत और शांत ज्योतिषीय मार्गदर्शन प्रदान करना है—बिना किसी अंधविश्वास या झूठे दावों के।'
    },
    {
      key: 'about_lineage',
      valueEn: 'Three generations of Sanskrit scholars and Jyotishacharyas trained in Varanasi.',
      valueHi: 'वाराणसी में प्रशिक्षित संस्कृत विद्वानों और ज्योतिषाचार्यों की तीन पीढ़ियों की परंपरा।'
    },
    {
      key: 'policy_privacy',
      valueEn: 'We respect your privacy under India’s Digital Personal Data Protection (DPDP) Act. Your name, mobile number, and birth details are used solely to prepare your astrological chart and contact you regarding your consultation. We never sell or share your personal data with third parties.',
      valueHi: 'हम भारत के डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) अधिनियम के तहत आपकी गोपनीयता का सम्मान करते हैं। आपका नाम, मोबाइल नंबर और जन्म विवरण केवल आपकी कुंडली तैयार करने और परामर्श हेतु संपर्क करने के लिए उपयोग किए जाते हैं।'
    },
    {
      key: 'policy_terms',
      valueEn: 'All consultations, books, and spiritual items offered on ShivAstro are for traditional cultural and spiritual guidance. Astrology is guidance, not a guarantee, and not a substitute for medical, legal, or financial advice.',
      valueHi: 'शिव एस्ट्रो पर उपलब्ध सभी परामर्श, पुस्तकें और आध्यात्मिक सामग्री पारंपरिक और आध्यात्मिक मार्गदर्शन के लिए हैं। ज्योतिष केवल मार्गदर्शन है, कोई गारंटी नहीं, और यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।'
    },
    {
      key: 'policy_refund',
      valueEn: 'Digital book PDFs are non-refundable once the download link is issued. Physical books and certified gemstones may be exchanged within 7 days if damaged in transit.',
      valueHi: 'डाउनलोड लिंक जारी होने के बाद डिजिटल पुस्तक पीडीएफ पर रिफंड लागू नहीं होता। भौतिक पुस्तकें या प्रमाणित रत्न मार्ग में क्षतिग्रस्त होने पर 7 दिनों के भीतर बदले जा सकते हैं।'
    },
    {
      key: 'policy_disclaimer',
      valueEn: 'Astrology is guidance, not a guarantee, and not a substitute for medical, legal or financial advice.',
      valueHi: 'ज्योतिष केवल मार्गदर्शन है, कोई गारंटी नहीं, और यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।'
    }
  ];

  for (const s of settingsData) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s
    });
  }

  // 3. Experts (3)
  const existingExperts = await prisma.expert.count();
  if (existingExperts === 0) {
    await prisma.expert.createMany({
      data: [
        {
          nameEn: 'Acharya Shivprasad Shastri',
          nameHi: 'आचार्य शिवप्रसाद शास्त्री',
          specialityEn: 'Kundli, Career & Marriage Matching',
          specialityHi: 'कुंडली विश्लेषण, करियर एवं विवाह मिलान',
          bioEn: '24 years of experience in Parashari Jyotish and Kashi Panchang traditions.',
          bioHi: 'पाराशरी ज्योतिष और काशी पंचांग परंपरा में 24 वर्षों का गहन अनुभव।',
          photoUrl: writeSvg('expert-1.svg', 'Acharya Shivprasad', 'Vedic Kundli & Muhurta'),
          experienceYears: 24,
          languages: 'Hindi, English, Sanskrit',
          whatsapp: '919876543210',
          rating: 4.9,
          featured: true,
          active: true,
          sortOrder: 1
        },
        {
          nameEn: 'Dr. Meenakshi Joshi',
          nameHi: 'डॉ. मीनाक्षी जोशी',
          specialityEn: 'Vastu Shastra & Gemstone Guidance',
          specialityHi: 'वास्तु शास्त्र एवं रत्न परामर्श',
          bioEn: 'Ph.D. in Jyotish Shastra with 16 years guiding residential and office Vastu.',
          bioHi: 'ज्योतिष शास्त्र में पीएच.डी., गृह एवं कार्यस्थल वास्तु में 16 वर्षों का अनुभव।',
          photoUrl: writeSvg('expert-2.svg', 'Dr. Meenakshi Joshi', 'Vastu & Ratna Vigyan'),
          experienceYears: 16,
          languages: 'Hindi, English',
          whatsapp: '919876543210',
          rating: 4.9,
          featured: true,
          active: true,
          sortOrder: 2
        },
        {
          nameEn: 'Pandit Raghavendra Mishra',
          nameHi: 'पंडित राघवेंद्र मिश्र',
          specialityEn: 'Prashna Kundli, Dasha & Remedies',
          specialityHi: 'प्रश्न कुंडली, दशा एवं वैदिक उपाय',
          bioEn: 'Specialist in Prashna Shastra and planetary transit analysis for 14 years.',
          bioHi: 'प्रश्न शास्त्र और ग्रह गोचर विश्लेषण में 14 वर्षों के विशेषज्ञ।',
          photoUrl: writeSvg('expert-3.svg', 'Pt. Raghavendra Mishra', 'Prashna & Gochar'),
          experienceYears: 14,
          languages: 'Hindi, English',
          whatsapp: '919876543210',
          rating: 4.8,
          featured: true,
          active: true,
          sortOrder: 3
        }
      ]
    });
  }

  // 4. Books (6)
  const existingBooks = await prisma.book.count();
  if (existingBooks === 0) {
    const booksSeed = [
      {
        slug: 'vedic-kundli-parichay',
        titleEn: 'Introduction to Vedic Kundli',
        titleHi: 'वैदिक कुंडली परिचय',
        authorEn: 'Acharya Shivprasad Shastri',
        authorHi: 'आचार्य शिवप्रसाद शास्त्री',
        descEn: 'A clear beginner-friendly guide to houses, planets, and reading your own birth chart.',
        descHi: 'भाव, ग्रह और अपनी जन्म कुंडली समझने की सरल व प्रामाणिक मार्गदर्शिका।',
        tocEn: '1. Twelve Houses\n2. Nine Grahas\n3. Ascendant & Rashi\n4. Basic Dasha Reading',
        tocHi: '1. द्वादश भाव\n2. नवग्रह परिचय\n3. लग्न और राशि\n4. दशा पठन की मूल बातें',
        pages: 148,
        previewPages: 12,
        language: 'hi',
        price: 0,
        isFree: true,
        hasHardCopy: false,
        stock: 0,
        featured: true
      },
      {
        slug: 'nakshatra-rahasya',
        titleEn: 'Mysteries of the 27 Nakshatras',
        titleHi: '२७ नक्षत्रों का रहस्य',
        authorEn: 'Acharya Shivprasad Shastri',
        authorHi: 'आचार्य शिवप्रसाद शास्त्री',
        descEn: 'Explore the deities, symbols, and personality nuances of all 27 lunar mansions.',
        descHi: 'सभी 27 नक्षत्रों के देवता, प्रतीक और सूक्ष्म स्वभाव का विस्तृत अध्ययन।',
        tocEn: '1. Ashwini to Bharani\n2. Pada & Navamsa\n3. Nakshatra Compatibility',
        tocHi: '1. अश्विनी से रेवती तक\n2. चरण और नवांश\n3. नक्षत्र मिलान',
        pages: 220,
        previewPages: 10,
        language: 'hi',
        price: 299,
        isFree: false,
        hasHardCopy: true,
        stock: 35,
        featured: true
      },
      {
        slug: 'graha-shanti-paddhati',
        titleEn: 'Classical Graha Shanti Handbook',
        titleHi: 'शास्त्रीय ग्रह शांति पद्धति',
        authorEn: 'Pandit Raghavendra Mishra',
        authorHi: 'पंडित राघवेंद्र मिश्र',
        descEn: 'Traditional mantra, dana, and simple daily practices for planetary harmony.',
        descHi: 'ग्रह सामंजस्य के लिए पारंपरिक मंत्र, दान और सरल दैनिक आचरण।',
        tocEn: '1. Surya & Chandra\n2. Mangala & Budha\n3. Guru & Shukra\n4. Shani, Rahu & Ketu',
        tocHi: '1. सूर्य एवं चंद्र\n2. मंगल एवं बुध\n3. गुरु एवं शुक्र\n4. शनि, राहु एवं केतु',
        pages: 184,
        previewPages: 8,
        language: 'hi',
        price: 249,
        isFree: false,
        hasHardCopy: true,
        stock: 20,
        featured: true
      },
      {
        slug: 'vastu-for-modern-homes',
        titleEn: 'Vastu for Peaceful Modern Homes',
        titleHi: 'आधुनिक घरों के लिए सरल वास्तु',
        authorEn: 'Dr. Meenakshi Joshi',
        authorHi: 'डॉ. मीनाक्षी जोशी',
        descEn: 'Practical directional principles for apartments and independent homes without structural demolition.',
        descHi: 'बिना तोड़-फोड़ के फ्लैट और स्वतंत्र घरों के लिए व्यावहारिक वास्तु सिद्धांत।',
        tocEn: '1. Five Elements\n2. Entrance & Kitchen\n3. Bedroom & Study',
        tocHi: '1. पंचतत्व संतुलन\n2. मुख्य द्वार व रसोई\n3. शयनकक्ष व अध्ययन कक्ष',
        pages: 160,
        previewPages: 10,
        language: 'en',
        price: 349,
        isFree: false,
        hasHardCopy: true,
        stock: 25,
        featured: false
      },
      {
        slug: 'panchang-basics-free',
        titleEn: 'Understanding the Hindu Panchang',
        titleHi: 'हिंदू पंचांग कैसे देखें',
        authorEn: 'ShivAstro Research',
        authorHi: 'शिव एस्ट्रो शोध संस्थान',
        descEn: 'Learn Tithi, Vara, Nakshatra, Yoga, and Karana in everyday life.',
        descHi: 'दैनिक जीवन में तिथि, वार, नक्षत्र, योग और करण को समझने की संक्षिप्त पुस्तिका।',
        tocEn: '1. Tithi System\n2. Shukla & Krishna Paksha\n3. Auspicious Muhurta',
        tocHi: '1. तिथि व्यवस्था\n2. शुक्ल व कृष्ण पक्ष\n3. शुभ मुहूर्त विचार',
        pages: 72,
        previewPages: 10,
        language: 'hi',
        price: 0,
        isFree: true,
        hasHardCopy: false,
        stock: 0,
        featured: false
      },
      {
        slug: 'ratna-pariksha-guide',
        titleEn: 'Authentic Ratna Pariksha Guide',
        titleHi: 'प्रामाणिक रत्न परीक्षा मार्गदर्शिका',
        authorEn: 'Dr. Meenakshi Joshi',
        authorHi: 'डॉ. मीनाक्षी जोशी',
        descEn: 'How to evaluate natural gemstones, lab certificates, and planetary suitability.',
        descHi: 'प्राकृतिक रत्नों, लैब प्रमाणपत्रों और ग्रह अनुकूलता की जांच कैसे करें।',
        tocEn: '1. Navratna Overview\n2. Lab Testing\n3. Wearing Vidhi',
        tocHi: '1. नवरत्न परिचय\n2. लैब परीक्षण\n3. धारण विधि',
        pages: 196,
        previewPages: 10,
        language: 'en',
        price: 399,
        isFree: false,
        hasHardCopy: false,
        stock: 0,
        featured: false
      }
    ];

    for (let i = 0; i < booksSeed.length; i++) {
      const b = booksSeed[i];
      const coverUrl = writeSvg(`book-${i + 1}.svg`, b.titleEn.slice(0, 24), b.authorEn || 'ShivAstro');
      const previewName = `book-preview-${i + 1}.pdf`;
      const fullName = `book-full-${i + 1}.pdf`;
      writeMinimalPdf(path.join(publicDir, previewName), `${b.titleEn} (Preview)`, [
        `Author: ${b.authorEn}`,
        `Preview Edition - First ${b.previewPages} Pages Sample`,
        'Published by ShivAstro Celestial Astrology, Varanasi.',
        'Astrology is guidance, not a guarantee.'
      ]);
      writeMinimalPdf(path.join(privateDir, fullName), `${b.titleEn} (Full Edition)`, [
        `Author: ${b.authorEn}`,
        `Complete ${b.pages} Pages Digital Edition`,
        'Thank you for supporting ShivAstro.',
        'Table of Contents:',
        ...(b.tocEn ? b.tocEn.split('\n') : [])
      ]);

      await prisma.book.create({
        data: {
          ...b,
          coverUrl,
          previewPdfPath: `/uploads/public/${previewName}`,
          pdfPath: `/private/${fullName}`
        }
      });
    }
  }

  // 5. Products (8 Gems & Spiritual Items)
  const existingProducts = await prisma.product.count();
  if (existingProducts === 0) {
    const certUrl = writeSvg('cert-sample.svg', 'GEM LAB CERTIFICATE', 'Verified Natural Gemstone', '#2E8B3E', '#FFFFFF');
    const productsSeed = [
      {
        slug: 'natural-burmese-ruby',
        nameEn: 'Natural Certified Ruby (Manikya)',
        nameHi: 'प्रामाणिक माणिक्य (रूबी)',
        descEn: 'Lab-certified natural Ruby associated with Surya (Sun). Consult an astrologer before wearing.',
        descHi: 'सूर्य ग्रह से संबंधित लैब-प्रमाणित प्राकृतिक माणिक्य। धारण करने से पूर्व परामर्श लें।',
        category: 'Ruby',
        planet: 'Sun',
        rashi: 'Leo',
        carat: 4.25,
        price: 12500,
        stock: 6,
        certified: true,
        featured: true
      },
      {
        slug: 'south-sea-pearl-moti',
        nameEn: 'Natural Basra-Style Pearl (Moti)',
        nameHi: 'प्राकृतिक मोती (पर्ल)',
        descEn: 'Lustrous certified natural Pearl associated with Chandra (Moon).',
        descHi: 'चंद्र ग्रह से संबंधित चमकदार प्रमाणित प्राकृतिक मोती।',
        category: 'Pearl',
        planet: 'Moon',
        rashi: 'Cancer',
        carat: 5.5,
        price: 4800,
        stock: 10,
        certified: true,
        featured: true
      },
      {
        slug: 'zambian-emerald-panna',
        nameEn: 'Zambian Emerald (Panna)',
        nameHi: 'जाम्बियन पन्ना (एमराल्ड)',
        descEn: 'Rich green lab-tested Emerald associated with Budha (Mercury).',
        descHi: 'बुध ग्रह से संबंधित लैब-परीक्षित हरा पन्ना।',
        category: 'Emerald',
        planet: 'Mercury',
        rashi: 'Gemini',
        carat: 3.75,
        price: 14900,
        stock: 5,
        certified: true,
        featured: true
      },
      {
        slug: 'ceylon-yellow-sapphire-pukhraj',
        nameEn: 'Ceylon Yellow Sapphire (Pukhraj)',
        nameHi: 'सीलोनी पुखराज (येलो सफायर)',
        descEn: 'Untreated Ceylon Yellow Sapphire associated with Guru (Jupiter).',
        descHi: 'बृहस्पति ग्रह से संबंधित अनट्रीटेड सीलोनी पुखराज।',
        category: 'Yellow Sapphire',
        planet: 'Jupiter',
        rashi: 'Sagittarius',
        carat: 4.5,
        price: 18500,
        stock: 4,
        certified: true,
        featured: true
      },
      {
        slug: 'nepali-5-mukhi-rudraksha',
        nameEn: 'Nepali 5 Mukhi Rudraksha Mala',
        nameHi: 'नेपाली ५ मुखी रुद्राक्ष माला',
        descEn: 'Authentic 108+1 bead Nepali 5 Mukhi Rudraksha mala for daily meditation.',
        descHi: 'दैनिक जप और ध्यान के लिए प्रामाणिक 108+1 मनकों की नेपाली ५ मुखी रुद्राक्ष माला।',
        category: 'Rudraksha',
        planet: 'Jupiter',
        rashi: 'All',
        carat: null,
        price: 1800,
        stock: 25,
        certified: true,
        featured: false
      },
      {
        slug: 'shri-yantra-copper-energized',
        nameEn: 'Hand-Engraved Copper Shri Yantra',
        nameHi: 'ताम्र श्री यंत्र',
        descEn: 'Traditional geometric Shri Yantra crafted in pure copper for altar placement.',
        descHi: 'पूजा स्थान हेतु शुद्ध तांबे में निर्मित पारंपरिक श्री यंत्र।',
        category: 'Yantra',
        planet: 'Venus',
        rashi: 'Taurus',
        carat: null,
        price: 2200,
        stock: 15,
        certified: false,
        featured: false
      },
      {
        slug: 'red-coral-moonga-italian',
        nameEn: 'Italian Red Coral (Moonga)',
        nameHi: 'इटालियन लाल मूंगा',
        descEn: 'Certified natural Red Coral associated with Mangala (Mars).',
        descHi: 'मंगल ग्रह से संबंधित प्रमाणित प्राकृतिक लाल मूंगा।',
        category: 'Others',
        planet: 'Mars',
        rashi: 'Aries',
        carat: 6.0,
        price: 6400,
        stock: 8,
        certified: true,
        featured: false
      },
      {
        slug: 'gomed-hessonite-ceylon',
        nameEn: 'Ceylon Hessonite (Gomed)',
        nameHi: 'सीलोनी गोमेद',
        descEn: 'Honey-toned lab-certified Hessonite associated with Rahu.',
        descHi: 'राहु ग्रह से संबंधित लैब-प्रमाणित सीलोनी गोमेद।',
        category: 'Others',
        planet: 'Rahu',
        rashi: 'Aquarius',
        carat: 5.2,
        price: 5900,
        stock: 7,
        certified: true,
        featured: false
      }
    ];

    for (let i = 0; i < productsSeed.length; i++) {
      const p = productsSeed[i];
      const imgUrl = writeSvg(`gem-${i + 1}.svg`, p.category, `${p.planet} • ${p.rashi}`);
      await prisma.product.create({
        data: {
          ...p,
          certificateUrl: p.certified ? certUrl : null,
          images: [imgUrl]
        }
      });
    }
  }

  // 6. Blog Posts (3)
  const existingPosts = await prisma.blogPost.count();
  if (existingPosts === 0) {
    const blogSeed = [
      {
        slug: 'understanding-shani-sade-sati-calmly',
        titleEn: 'Understanding Shani Sade Sati Without Fear',
        titleHi: 'शनि की साढ़ेसाती को बिना भय के समझें',
        excerptEn: 'Why Saturn’s 7.5-year transit is a period of discipline and maturity rather than fear.',
        excerptHi: 'शनि का साढ़े सात वर्षों का गोचर भय का नहीं, बल्कि अनुशासन और परिपक्वता का समय क्यों है।',
        bodyEn:
          '<p>In Vedic Jyotish, Shani (Saturn) is the karaka of discipline, patience, and honest effort. Sade Sati is often misunderstood due to fear-based myths.</p><h2>What Sade Sati Really Means</h2><p>When Saturn transits the 12th, 1st, and 2nd houses from your natal Moon, it encourages reflection and steady responsibility. Simple ethical living, service, and patience bring balance.</p>',
        bodyHi:
          '<p>वैदिक ज्योतिष में शनि देव को अनुशासन, धैर्य और सत्यनिष्ठ कर्म का कारक माना गया है। साढ़ेसाती को लेकर अक्सर अनावश्यक भय फैलाया जाता है।</p><h2>साढ़ेसाती का वास्तविक अर्थ</h2><p>जब शनि जन्म चंद्र से द्वादश, प्रथम और द्वितीय भाव में गोचर करते हैं, तो यह आत्म-चिंतन और जिम्मेदारी सीखने का समय होता है। संयम और सेवाभाव से जीवन संतुलित रहता है।</p>',
        tags: 'Shani,Transit,Jyotish',
        seoTitleEn: 'Understanding Shani Sade Sati Calmly | ShivAstro',
        seoTitleHi: 'शनि साढ़ेसाती का सही अर्थ | शिव एस्ट्रो',
        published: true,
        publishAt: new Date()
      },
      {
        slug: 'how-to-check-gemstone-authenticity',
        titleEn: '5 Things to Check Before Wearing Any Gemstone',
        titleHi: 'कोई भी रत्न धारण करने से पहले 5 जरूरी बातें',
        excerptEn: 'From birth-chart suitability to independent gemological lab reports—what actually matters.',
        excerptHi: 'कुंडली की अनुकूलता से लेकर स्वतंत्र लैब रिपोर्ट तक—रत्न चुनते समय क्या देखें।',
        bodyEn:
          '<p>Gemstones are traditional Vedic adjuncts, never magic shortcuts. Always consult a qualified astrologer to verify whether a planet needs strengthening in your Kundli.</p><ul><li>Check independent lab certification</li><li>Verify carat/ratti weight</li><li>Avoid treated or synthetic stones</li></ul>',
        bodyHi:
          '<p>रत्न पारंपरिक वैदिक सहयोगी हैं, कोई चमत्कारी शॉर्टकट नहीं। रत्न पहनने से पहले हमेशा योग्य ज्योतिषी से अपनी कुंडली के अनुसार सलाह लें।</p><ul><li>स्वतंत्र लैब प्रमाणपत्र जांचें</li><li>सही रत्ती या कैरेट वजन देखें</li><li>सिंथेटिक या ट्रीटेड रत्न से बचें</li></ul>',
        tags: 'Gemstones,Ratna,Guidance',
        seoTitleEn: 'Gemstone Authenticity Checklist | ShivAstro',
        seoTitleHi: 'रत्न जांच मार्गदर्शिका | शिव एस्ट्रो',
        published: true,
        publishAt: new Date()
      },
      {
        slug: 'panchang-muhurta-daily-life',
        titleEn: 'Using Panchang & Muhurta in Everyday Decisions',
        titleHi: 'दैनिक जीवन में पंचांग और मुहूर्त का महत्व',
        excerptEn: 'A gentle introduction to Tithi, Nakshatra, and Abhijit Muhurta.',
        excerptHi: 'तिथि, नक्षत्र और अभिजीत मुहूर्त का सरल परिचय।',
        bodyEn:
          '<p>The Vedic Panchang harmonizes human activity with natural lunar and solar rhythms. Knowing the day’s Tithi and Nakshatra helps plan auspicious beginnings peacefully.</p>',
        bodyHi:
          '<p>वैदिक पंचांग हमारे दैनिक कार्यों को सूर्य और चंद्र की प्राकृतिक लय के साथ जोड़ता है। तिथि और नक्षत्र की जानकारी से शुभ कार्यों की योजना शांत मन से बनाई जा सकती है।</p>',
        tags: 'Panchang,Muhurta,Tradition',
        seoTitleEn: 'Panchang & Muhurta Basics | ShivAstro',
        seoTitleHi: 'पंचांग और मुहूर्त का परिचय | शिव एस्ट्रो',
        published: true,
        publishAt: new Date()
      }
    ];

    for (let i = 0; i < blogSeed.length; i++) {
      const p = blogSeed[i];
      const coverUrl = writeSvg(`blog-${i + 1}.svg`, 'SHIVASTRO JOURNAL', p.tags);
      await prisma.blogPost.create({ data: { ...p, coverUrl } });
    }
  }

  // 7. Testimonials (4)
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: 'Ananya Verma',
          city: 'Lucknow',
          textEn: 'Acharya ji explained my Kundli with such patience and zero fear-mongering. Truly grounding guidance.',
          textHi: 'आचार्य जी ने मेरी कुंडली को बहुत धैर्य और बिना किसी डर के समझाया। अत्यंत शांत और सटीक मार्गदर्शन।',
          rating: 5,
          featured: true,
          active: true
        },
        {
          name: 'Rajesh Kulkarni',
          city: 'Pune',
          textEn: 'Ordered the Nakshatra book and consulted Dr. Meenakshi for home Vastu. Very authentic and transparent.',
          textHi: 'नक्षत्र पुस्तक मंगवाई और गृह वास्तु के लिए डॉ. मीनाक्षी से परामर्श लिया। अत्यंत प्रामाणिक अनुभव।',
          rating: 5,
          featured: true,
          active: true
        },
        {
          name: 'Priya Sharma',
          city: 'Jaipur',
          textEn: 'Quick WhatsApp follow-up and clear explanation of our daughter’s chart. Grateful to the ShivAstro team.',
          textHi: 'व्हाट्सएप पर त्वरित संपर्क और बहुत ही स्पष्ट कुंडली विश्लेषण। शिव एस्ट्रो टीम का आभार।',
          rating: 5,
          featured: true,
          active: true
        },
        {
          name: 'Vikramaditya Nair',
          city: 'Bengaluru',
          textEn: 'Certified Yellow Sapphire came with a proper lab certificate and clear wearing instructions.',
          textHi: 'प्रमाणित पुखराज सही लैब सर्टिफिकेट और स्पष्ट धारण विधि के साथ प्राप्त हुआ।',
          rating: 5,
          featured: true,
          active: true
        }
      ]
    });
  }

  console.log('ShivAstro database seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
