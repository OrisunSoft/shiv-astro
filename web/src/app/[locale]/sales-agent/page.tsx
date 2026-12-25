import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import {
  Target,
  CheckCircle2,
  Users,
  Award,
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Heading } from '@/components/Heading';

export default async function SalesAgentPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const isHi = locale === 'hi';

  const expertCategories = isHi
    ? [
        'वैदिक ज्योतिषाचार्य',
        'कुंडली विशेषज्ञ',
        'वास्तु शास्त्री',
        'अंक ज्योतिष विशेषज्ञ',
        'हस्तरेखा विशेषज्ञ',
        'टैरो कार्ड रीडर',
        'कर्मकांड एवं पूजा-पाठ विशेषज्ञ',
        'रत्न एवं ग्रह शांति विशेषज्ञ'
      ]
    : [
        'Vedic Jyotishacharya',
        'Kundli Specialist',
        'Vastu Shastri',
        'Numerology Expert',
        'Palmistry Expert',
        'Tarot Card Reader',
        'Karmakand & Puja-Path Specialist',
        'Gemstone & Graha Shanti Specialist'
      ];

  const responsibilities = isHi
    ? [
        'प्रतिदिन नए योग्य ज्योतिष एवं आध्यात्मिक विशेषज्ञों से संपर्क करना।',
        'SHIV ASTRO GROUP की सेवाओं व डिजिटल प्लेटफॉर्म की सही जानकारी देना।',
        'विशेषज्ञों का ऑनलाइन रजिस्ट्रेशन एवं सुझाव पोर्टल से सबमिट कराना।',
        'विशेषज्ञ का सही नाम, मोबाइल नंबर एवं ईमेल विवरण भरना।',
        'विशेषज्ञ की योग्यता, अनुभव एवं प्रोफ़ाइल की जानकारी प्राप्त करना।',
        'प्रतिदिन की कार्य रिपोर्ट Admin को भेजना।'
      ]
    : [
        'Connect daily with qualified astrology and spiritual experts.',
        'Introduce SHIV ASTRO GROUP services and our digital platform.',
        'Complete online registration of experts via the Sales Portal.',
        'Enter accurate name, mobile number, email, and location details.',
        'Collect qualification, experience, and profile photo details.',
        'Submit the daily performance report to Admin.'
      ];

  const benefits = isHi
    ? [
        'श्रेष्ठ प्रदर्शन करने वाले Sales Agents को विशेष प्रोत्साहन एवं सम्मान।',
        'आगे बढ़ने और टीम लीडर बनने का सुनहरा अवसर।',
        'शिव एस्ट्रो ग्रुप परिवार का आधिकारिक हिस्सा (Digital ID Card व Certificate) बनने का गौरव।',
        'प्रत्येक सफल विशेषज्ञ जोड़ने और ग्राहक रेफरल पर वॉलेट पॉइंट्स।'
      ]
    : [
        'Special incentives, recognition, and rewards for top-performing Sales Agents.',
        'Golden opportunity for career growth within Shiv Astro Group.',
        'Official Digital ID Card & Certificate as a Shiv Astro Group team member.',
        'Earn wallet points on every accepted expert registration and customer referral.'
      ];

  const waHref = `https://wa.me/919027120851?text=${encodeURIComponent(
    isHi
      ? 'नमस्ते आचार्य जी, मैं SHIV ASTRO GROUP के Sales Agent Recruitment Program से जुड़ना चाहता/चाहती हूँ।'
      : 'Namaste, I would like to join the SHIV ASTRO GROUP Sales Agent Recruitment Program.'
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#991B1B]/10 text-[#991B1B] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          {isHi ? 'शिव एस्ट्रो ग्रुप • आर्यावर्त' : 'SHIV ASTRO GROUP • ARYAVART'}
        </span>
        <Heading as="h1" locale={locale} className="text-3xl sm:text-5xl font-bold">
          {isHi ? 'Sales Agent Recruitment Program' : 'Sales Agent Recruitment Program'}
        </Heading>
        <p className="text-base sm:text-lg font-semibold text-[#991B1B]">
          {isHi ? 'ज्योतिष विशेषज्ञ जोड़ें – शिव एस्ट्रो ग्रुप से जुड़ें' : 'Onboard Astrology Experts – Join Shiv Astro Group'}
        </p>
        <p className="text-sm text-navy/80">
          {isHi
            ? 'देशभर के योग्य ज्योतिषाचार्यों, वास्तु, अंक ज्योतिष, हस्तरेखा व कर्मकांड विशेषज्ञों को SHIV ASTRO GROUP के डिजिटल मंच से जोड़ें।'
            : 'Connect qualified Vedic astrologers, Vastu, Numerology, Palmistry, and Karmakand experts across India to SHIV ASTRO GROUP.'}
        </p>
      </div>

      {/* 3 Recruitment Posters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { src: '/images/sales/sales-agent-1.jpg', alt: 'Shiv Astro Group Sales Agent Recruitment Poster 1' },
          { src: '/images/sales/sales-agent-2.jpg', alt: 'Shiv Astro Group Sales Agent Recruitment Poster 2' },
          { src: '/images/sales/sales-agent-3.jpg', alt: 'Shiv Astro Group Sales Agent Recruitment Poster 3' }
        ].map((img) => (
          <div key={img.src} className="bg-pearl border border-gold/45 rounded-2xl overflow-hidden shadow-soft">
            <Image
              src={img.src}
              alt={img.alt}
              width={1200}
              height={800}
              className="w-full h-auto object-cover"
            />
          </div>
        ))}
      </div>

      {/* Targets Strip */}
      <div className="bg-[#141413] text-[#FBF9F6] rounded-2xl p-6 sm:p-8 border-2 border-[#991B1B] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/15 pb-4">
          <div className="flex items-center gap-2">
            <Target className="w-6 h-6 text-amber-400" />
            <h2 className="font-heading text-2xl font-bold">
              {isHi ? 'लक्ष्य विवरण (Daily, Weekly & Monthly Targets)' : 'Daily, Weekly & Monthly Targets'}
            </h2>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#991B1B] text-white">
            {isHi ? '1 सफल विशेषज्ञ = 1 पॉइंट' : '1 Accepted Expert = 1 Point'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-white/5 border border-amber-400/35 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
              {isHi ? 'दैनिक लक्ष्य (Daily Target)' : 'Daily Target'}
            </p>
            <p className="font-heading text-4xl font-bold text-white mt-1">
              {isHi ? '4 पॉइंट' : '4 Points'}
            </p>
            <p className="text-xs text-[#E7E5E4] mt-1">
              {isHi ? 'प्रतिदिन 4 सफल विशेषज्ञ जोड़ें (अनिवार्य)' : '4 valid expert registrations daily (Mandatory)'}
            </p>
          </div>
          <div className="bg-white/5 border border-amber-400/35 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
              {isHi ? 'साप्ताहिक लक्ष्य (7 दिन)' : 'Weekly Target (7 Days)'}
            </p>
            <p className="font-heading text-4xl font-bold text-white mt-1">
              {isHi ? '28 पॉइंट' : '28 Points'}
            </p>
            <p className="text-xs text-[#E7E5E4] mt-1">
              {isHi ? '7 दिनों में 28 सफल रजिस्ट्रेशन' : '28 valid expert registrations in 7 days'}
            </p>
          </div>
          <div className="bg-white/5 border border-amber-400/35 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
              {isHi ? 'मासिक लक्ष्य (30 दिन)' : 'Monthly Target (30 Days)'}
            </p>
            <p className="font-heading text-4xl font-bold text-white mt-1">
              {isHi ? '120 पॉइंट' : '120 Points'}
            </p>
            <p className="text-xs text-[#E7E5E4] mt-1">
              {isHi ? '30 दिनों में 120 सफल रजिस्ट्रेशन' : '120 valid expert registrations in 30 days'}
            </p>
          </div>
        </div>
        <p className="text-xs text-amber-200 text-center font-semibold">
          {isHi
            ? '★ नोट: अधूरे या फर्जी रजिस्ट्रेशन पर पॉइंट नहीं मिलेगा। केवल Admin द्वारा स्वीकृत रजिस्ट्रेशन ही मान्य होंगे।'
            : '★ Note: Incomplete or fake registrations will not earn points. Only Admin-approved registrations count.'}
        </p>
      </div>

      {/* Mission, Categories, Responsibilities & Benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-pearl border border-gold/40 rounded-2xl p-6 space-y-4 shadow-soft">
          <h2 className="font-heading text-2xl font-bold text-navy flex items-center gap-2">
            <Users className="w-5 h-5 text-[#991B1B]" />
            <span>{isHi ? 'किन विशेषज्ञों को जोड़ना है?' : 'Which Experts to Onboard?'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {expertCategories.map((cat) => (
              <div key={cat} className="flex items-center gap-2 p-2.5 rounded-xl bg-ivory border border-gold/25 text-sm font-medium text-navy">
                <CheckCircle2 className="w-4 h-4 text-emerald shrink-0" />
                <span>{cat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-pearl border border-gold/40 rounded-2xl p-6 space-y-4 shadow-soft">
          <h2 className="font-heading text-2xl font-bold text-navy flex items-center gap-2">
            <Award className="w-5 h-5 text-[#991B1B]" />
            <span>{isHi ? 'Sales Agent की जिम्मेदारियाँ' : 'Sales Agent Responsibilities'}</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-navy/85">
            {responsibilities.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Benefits & Apply CTA */}
      <div className="bg-pearl border border-gold/45 rounded-2xl p-6 sm:p-8 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-heading text-2xl font-bold text-navy">
            {isHi ? 'विशेष सुविधाएँ, लाभ एवं सूचना' : 'Special Benefits & Notice'}
          </h2>
          <ul className="space-y-2 text-sm text-navy/85">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">★</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs font-bold text-[#991B1B] pt-1">
            {isHi
              ? 'निदेशक: आचार्य राजकुमार गौड़ • SHIV ASTRO GROUP (ज्ञान, ज्योतिष और सनातन संस्कृति की सेवा में समर्पित)'
              : 'Director: Acharya Rajkumar Gaur • SHIV ASTRO GROUP (Dedicated to Jyotish & Sanatan Culture)'}
          </p>
        </div>

        <div className="lg:col-span-5 bg-ivory border border-gold/35 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-navy text-base">
            {isHi ? 'आज ही जुड़ें – संपर्क करें' : 'Apply & Contact Now'}
          </h3>
          <div className="space-y-1.5 text-xs sm:text-sm text-navy/85">
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald shrink-0" />
              <a href="tel:9027120851" className="font-bold hover:underline">9027120851</a> /{' '}
              <a href="tel:9456017613" className="font-bold hover:underline">9456017613</a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#991B1B] shrink-0" />
              <a href="mailto:shivrajgruop9037@gmail.com" className="font-semibold hover:underline break-all">
                shivrajgruop9037@gmail.com
              </a>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isHi ? 'WhatsApp पर आवेदन करें' : 'Apply via WhatsApp'}</span>
            </a>
            <Link
              href="/login"
              className="flex-1 gold-btn py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <span>{isHi ? 'सेल्स पोर्टल लॉगिन' : 'Sales Login'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
