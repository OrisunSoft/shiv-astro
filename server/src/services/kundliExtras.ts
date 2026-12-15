import type { PlanetPlacement, HouseInfo, MahadashaItem } from './kundliEngine.js';

export type GenderType = 'male' | 'female' | 'other';

export interface AvakahadaInfo {
  rashi_en: string;
  rashi_hi: string;
  rashi_lord_en: string;
  rashi_lord_hi: string;
  nakshatra_en: string;
  nakshatra_hi: string;
  pada: number;
  nama_akshara: string;
  all_padas_akshara: string[];
  gana_en: string;
  gana_hi: string;
  nadi_en: string;
  nadi_hi: string;
  varna_en: string;
  varna_hi: string;
  yoni_en: string;
  yoni_hi: string;
}

export interface KarakaItem {
  karak_en: string;
  karak_hi: string;
  sthir_en: string;
  sthir_hi: string;
  chara_en: string;
  chara_hi: string;
  chara_deg: string;
}

export interface AvasthaItem {
  planet_en: string;
  planet_hi: string;
  jagrat_en: string;
  jagrat_hi: string;
  baladi_en: string;
  baladi_hi: string;
  deeptadi_en: string;
  deeptadi_hi: string;
}

export interface TransitPlanet {
  id: string;
  name_en: string;
  name_hi: string;
  sign: number;
  sign_en: string;
  sign_hi: string;
  house_from_moon: number;
  house_from_lagna: number;
  degree_in_sign: number;
  dms: string;
  is_retrograde: boolean;
  effect_en: string;
  effect_hi: string;
}

export interface ReportTileContent {
  key: string;
  title_en: string;
  title_hi: string;
  summary_en: string;
  summary_hi: string;
  points_en: string[];
  points_hi: string[];
}

const SIGN_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'
];

const FRIENDS: Record<string, string[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
  Rahu: ['Venus', 'Saturn', 'Mercury'],
  Ketu: ['Mars', 'Jupiter', 'Venus']
};

const ENEMIES: Record<string, string[]> = {
  Sun: ['Venus', 'Saturn'],
  Moon: [],
  Mars: ['Mercury'],
  Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
  Rahu: ['Sun', 'Moon', 'Mars'],
  Ketu: ['Sun', 'Moon']
};

export function getPlanetaryRelation(
  planetId: string,
  sign: number,
  baseDignity: 'Exalted' | 'Debilitated' | 'Own' | 'Neutral'
): { en: string; hi: string } {
  if (baseDignity === 'Exalted') return { en: 'Exalted', hi: 'उच्च' };
  if (baseDignity === 'Debilitated') return { en: 'Debilitated', hi: 'नीच' };
  if (baseDignity === 'Own') return { en: 'Own', hi: 'स्वराशि' };
  if (planetId === 'Rahu' || planetId === 'Ketu') {
    const lord = SIGN_LORDS[sign - 1];
    if (FRIENDS[planetId]?.includes(lord)) return { en: 'Friendly', hi: 'मित्र' };
    if (ENEMIES[planetId]?.includes(lord)) return { en: 'Enemy', hi: 'शत्रु' };
    return { en: 'Neutral', hi: 'सम' };
  }
  const lord = SIGN_LORDS[sign - 1];
  if (lord === planetId) return { en: 'Own', hi: 'स्वराशि' };
  if (FRIENDS[planetId]?.includes(lord)) return { en: 'Friendly', hi: 'मित्र' };
  if (ENEMIES[planetId]?.includes(lord)) return { en: 'Enemy', hi: 'शत्रु' };
  return { en: 'Neutral', hi: 'सम' };
}

// 27 Nakshatras x 4 Padas = 108 Nama Akshara syllables
const NAKSHATRA_SYLLABLES: string[][] = [
  ['चू (Chu)', 'चे (Che)', 'चो (Cho)', 'ला (La)'],       // 0 Ashwini
  ['ली (Li)', 'लू (Lu)', 'ले (Le)', 'लो (Lo)'],           // 1 Bharani
  ['अ (A)', 'ई (I)', 'उ (U)', 'ए (E)'],                   // 2 Krittika
  ['ओ (O)', 'वा (Va)', 'वी (Vi)', 'वू (Vu)'],              // 3 Rohini
  ['वे (Ve)', 'वो (Vo)', 'का (Ka)', 'की (Ki)'],           // 4 Mrigashira
  ['कू (Ku)', 'घ (Gha)', 'ङ (Ng)', 'छ (Chha)'],           // 5 Ardra
  ['के (Ke)', 'को (Ko)', 'हा (Ha)', 'ही (Hi)'],           // 6 Punarvasu
  ['हू (Hu)', 'हे (He)', 'हो (Ho)', 'डा (Da)'],           // 7 Pushya
  ['डी (Di)', 'डू (Du)', 'डे (De)', 'डो (Do)'],           // 8 Ashlesha
  ['मा (Ma)', 'मी (Mi)', 'मू (Mu)', 'मे (Me)'],           // 9 Magha
  ['मो (Mo)', 'टा (Ta)', 'टी (Ti)', 'टू (Tu)'],           // 10 Purva Phalguni
  ['टे (Te)', 'टो (To)', 'पा (Pa)', 'पी (Pi)'],           // 11 Uttara Phalguni
  ['पू (Pu)', 'ष (Sha)', 'ण (Na)', 'ठ (Tha)'],            // 12 Hasta
  ['पे (Pe)', 'पो (Po)', 'रा (Ra)', 'री (Ri)'],           // 13 Chitra
  ['रू (Ru)', 'रे (Re)', 'रो (Ro)', 'ता (Ta)'],           // 14 Swati
  ['ती (Ti)', 'तू (Tu)', 'ते (Te)', 'तो (To)'],           // 15 Vishakha
  ['ना (Na)', 'नी (Ni)', 'नू (Nu)', 'ने (Ne)'],           // 16 Anuradha
  ['नो (No)', 'या (Ya)', 'यी (Yi)', 'यू (Yu)'],           // 17 Jyeshtha
  ['ये (Ye)', 'यो (Yo)', 'भा (Bha)', 'भी (Bhi)'],         // 18 Mula
  ['भू (Bhu)', 'धा (Dha)', 'फा (Pha)', 'ढा (Dha)'],       // 19 Purva Ashadha
  ['भे (Bhe)', 'भो (Bho)', 'जा (Ja)', 'जी (Ji)'],         // 20 Uttara Ashadha
  ['खी (Khi)', 'खू (Khu)', 'खे (Khe)', 'खो (Kho)'],       // 21 Shravana
  ['गा (Ga)', 'गी (Gi)', 'गू (Gu)', 'गे (Ge)'],           // 22 Dhanishta
  ['गो (Go)', 'सा (Sa)', 'सी (Si)', 'सू (Su)'],           // 23 Shatabhisha
  ['से (Se)', 'सो (So)', 'दा (Da)', 'दी (Di)'],           // 24 Purva Bhadrapada
  ['दू (Du)', 'थ (Tha)', 'झ (Jha)', 'ञ (Nya)'],          // 25 Uttara Bhadrapada
  ['दे (De)', 'दो (Do)', 'चा (Cha)', 'ची (Chi)']          // 26 Revati
];

const NAK_GANA: Array<[string, string]> = [
  ['Deva', 'देव'], ['Manushya', 'मनुष्य'], ['Rakshasa', 'राक्षस'],
  ['Manushya', 'मनुष्य'], ['Deva', 'देव'], ['Manushya', 'मनुष्य'],
  ['Deva', 'देव'], ['Deva', 'देव'], ['Rakshasa', 'राक्षस'],
  ['Rakshasa', 'राक्षस'], ['Manushya', 'मनुष्य'], ['Manushya', 'मनुष्य'],
  ['Deva', 'देव'], ['Rakshasa', 'राक्षस'], ['Deva', 'देव'],
  ['Rakshasa', 'राक्षस'], ['Deva', 'देव'], ['Rakshasa', 'राक्षस'],
  ['Rakshasa', 'राक्षस'], ['Manushya', 'मनुष्य'], ['Manushya', 'मनुष्य'],
  ['Deva', 'देव'], ['Rakshasa', 'राक्षस'], ['Rakshasa', 'राक्षस'],
  ['Manushya', 'मनुष्य'], ['Manushya', 'मनुष्य'], ['Deva', 'देव']
];

const NAK_NADI: Array<[string, string]> = [
  ['Adi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य'],
  ['Antya', 'अन्त्य'], ['Madhya', 'मध्य'], ['Adi', 'आदि'],
  ['Adi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य'],
  ['Antya', 'अन्त्य'], ['Madhya', 'मध्य'], ['Adi', 'आदि'],
  ['Adi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य'],
  ['Antya', 'अन्त्य'], ['Madhya', 'मध्य'], ['Adi', 'आदि'],
  ['Adi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य'],
  ['Antya', 'अन्त्य'], ['Madhya', 'मध्य'], ['Adi', 'आदि'],
  ['Adi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य']
];

const NAK_YONI: Array<[string, string]> = [
  ['Horse', 'अश्व'], ['Elephant', 'गज'], ['Sheep', 'मेष'],
  ['Serpent', 'सर्प'], ['Serpent', 'सर्प'], ['Dog', 'श्वान'],
  ['Cat', 'मार्जार'], ['Sheep', 'मेष'], ['Cat', 'मार्जार'],
  ['Rat', 'मूषक'], ['Rat', 'मूषक'], ['Cow', 'गौ'],
  ['Buffalo', 'महिष'], ['Tiger', 'व्याघ्र'], ['Buffalo', 'महिष'],
  ['Tiger', 'व्याघ्र'], ['Deer', 'मृग'], ['Deer', 'मृग'],
  ['Dog', 'श्वान'], ['Monkey', 'वानर'], ['Mongoose', 'नकुल'],
  ['Monkey', 'वानर'], ['Lion', 'सिंह'], ['Horse', 'अश्व'],
  ['Lion', 'सिंह'], ['Cow', 'गौ'], ['Elephant', 'गज']
];

const SIGN_VARNA: Array<[string, string]> = [
  ['Kshatriya', 'क्षत्रिय'], ['Vaishya', 'वैश्य'], ['Shudra', 'शूद्र'], ['Brahmin', 'ब्राह्मण'],
  ['Kshatriya', 'क्षत्रिय'], ['Vaishya', 'वैश्य'], ['Shudra', 'शूद्र'], ['Brahmin', 'ब्राह्मण'],
  ['Kshatriya', 'क्षत्रिय'], ['Vaishya', 'वैश्य'], ['Shudra', 'शूद्र'], ['Brahmin', 'ब्राह्मण']
];

export function getAvakahada(
  moonSign: number,
  moonSignEn: string,
  moonSignHi: string,
  moonLordEn: string,
  moonLordHi: string,
  moonNakIdx: number,
  moonNakEn: string,
  moonNakHi: string,
  moonPada: number
): AvakahadaInfo {
  const syllables = NAKSHATRA_SYLLABLES[moonNakIdx % 27] || ['अ (A)', 'आ (Aa)', 'इ (I)', 'ई (Ee)'];
  const akshara = syllables[(moonPada - 1) % 4] || syllables[0];
  const gana = NAK_GANA[moonNakIdx % 27] || ['Deva', 'देव'];
  const nadi = NAK_NADI[moonNakIdx % 27] || ['Adi', 'आदि'];
  const yoni = NAK_YONI[moonNakIdx % 27] || ['Horse', 'अश्व'];
  const varna = SIGN_VARNA[(moonSign - 1) % 12] || ['Brahmin', 'ब्राह्मण'];

  return {
    rashi_en: moonSignEn,
    rashi_hi: moonSignHi,
    rashi_lord_en: moonLordEn,
    rashi_lord_hi: moonLordHi,
    nakshatra_en: moonNakEn,
    nakshatra_hi: moonNakHi,
    pada: moonPada,
    nama_akshara: akshara,
    all_padas_akshara: syllables,
    gana_en: gana[0],
    gana_hi: gana[1],
    nadi_en: nadi[0],
    nadi_hi: nadi[1],
    varna_en: varna[0],
    varna_hi: varna[1],
    yoni_en: yoni[0],
    yoni_hi: yoni[1]
  };
}

export function formatBalanceOfDasha(lordEn: string, lordHi: string, balanceYears: number): { en: string; hi: string } {
  const y = Math.floor(balanceYears);
  const remM = (balanceYears - y) * 12;
  const m = Math.floor(remM);
  const d = Math.round((remM - m) * 30);
  return {
    en: `${lordEn.toUpperCase()} ${y} Y ${m} M ${d} D`,
    hi: `${lordHi} ${y} वर्ष ${m} माह ${d} दिन`
  };
}

export function computeKarakas(planets: PlanetPlacement[]): KarakaItem[] {
  const sevenIds = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const seven = planets
    .filter((p) => sevenIds.includes(p.id))
    .sort((a, b) => b.degree_in_sign - a.degree_in_sign);

  const defs = [
    { karak_en: 'Atma', karak_hi: 'आत्मकारक', sthir_en: 'Sun', sthir_hi: 'सूर्य' },
    { karak_en: 'Amatya', karak_hi: 'अमात्यकारक', sthir_en: 'Mercury', sthir_hi: 'बुध' },
    { karak_en: 'Bhratru', karak_hi: 'भ्रातृकारक', sthir_en: 'Mars', sthir_hi: 'मंगल' },
    { karak_en: 'Matru', karak_hi: 'मातृकारक', sthir_en: 'Moon', sthir_hi: 'चंद्र' },
    { karak_en: 'Putra', karak_hi: 'पुत्रकारक', sthir_en: 'Jupiter', sthir_hi: 'गुरु' },
    { karak_en: 'Gnati', karak_hi: 'ज्ञातिकारक', sthir_en: 'Saturn', sthir_hi: 'शनि' },
    { karak_en: 'Dara', karak_hi: 'दारकारक', sthir_en: 'Venus', sthir_hi: 'शुक्र' }
  ];

  return defs.map((def, idx) => {
    const chara = seven[idx] || seven[0];
    return {
      ...def,
      chara_en: chara?.name_en || '',
      chara_hi: chara?.name_hi || '',
      chara_deg: chara ? `${chara.degree_in_sign.toFixed(2)}°` : ''
    };
  });
}

export function computeAvasthas(
  planets: Array<PlanetPlacement & { relation_en: string }>
): AvasthaItem[] {
  const sevenIds = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const seven = planets.filter((p) => sevenIds.includes(p.id));

  return seven.map((p) => {
    // Jagratadi
    let jagrat: [string, string] = ['Swapna', 'स्वप्न'];
    if (p.dignity === 'Exalted' || p.dignity === 'Own') {
      jagrat = ['Jaagrat', 'जाग्रत'];
    } else if (p.dignity === 'Debilitated' || p.relation_en === 'Enemy') {
      jagrat = ['Susupta', 'सुषुप्त'];
    }

    // Baladi (odd vs even sign)
    const isOdd = p.sign % 2 === 1;
    const deg = p.degree_in_sign;
    const baladiOrder: Array<[string, string]> = [
      ['Bala', 'बाल'],
      ['Kumar', 'कुमार'],
      ['Yuva', 'युवा'],
      ['Vriddha', 'वृद्ध'],
      ['Mrat', 'मृत']
    ];
    const bucket = Math.min(4, Math.floor(deg / 6));
    const baladi = isOdd ? baladiOrder[bucket] : baladiOrder[4 - bucket];

    // Deeptadi
    let deeptadi: [string, string] = ['Shanta', 'शांत'];
    if (p.dignity === 'Exalted') deeptadi = ['Deepta', 'दीप्त'];
    else if (p.dignity === 'Own') deeptadi = ['Swastha', 'स्वस्थ'];
    else if (p.relation_en === 'Friendly') deeptadi = ['Mudita', 'मुदित'];
    else if (p.is_combust) deeptadi = ['Vikala', 'विकल'];
    else if (p.dignity === 'Debilitated') deeptadi = ['Deena', 'दीन'];
    else if (p.relation_en === 'Enemy') deeptadi = ['Khal', 'खल'];

    return {
      planet_en: p.name_en,
      planet_hi: p.name_hi,
      jagrat_en: jagrat[0],
      jagrat_hi: jagrat[1],
      baladi_en: baladi[0],
      baladi_hi: baladi[1],
      deeptadi_en: deeptadi[0],
      deeptadi_hi: deeptadi[1]
    };
  });
}

export function computeMangalDosha(
  planets: PlanetPlacement[],
  lagnaSign: number,
  moonSign: number
) {
  const mars = planets.find((p) => p.id === 'Mars');
  if (!mars) {
    return {
      has_dosha: false,
      severity_en: 'None',
      severity_hi: 'नहीं',
      mars_house_lagna: 0,
      mars_house_moon: 0,
      cancelled: false,
      summary_en: 'No Mangal Dosha detected.',
      summary_hi: 'मंगल दोष नहीं है।'
    };
  }
  const hLagna = ((mars.sign - lagnaSign + 12) % 12) + 1;
  const hMoon = ((mars.sign - moonSign + 12) % 12) + 1;
  const doshaHouses = [1, 2, 4, 7, 8, 12];
  const inLagna = doshaHouses.includes(hLagna);
  const inMoon = doshaHouses.includes(hMoon);
  const jup = planets.find((p) => p.id === 'Jupiter');
  const jupHouse = jup ? ((jup.sign - lagnaSign + 12) % 12) + 1 : 0;
  const cancelled =
    mars.dignity === 'Own' ||
    mars.dignity === 'Exalted' ||
    (jup && (jup.sign === mars.sign || ((jup.sign - mars.sign + 12) % 12) === 6 || ((jup.sign - mars.sign + 12) % 12) === 4 || ((jup.sign - mars.sign + 12) % 12) === 8));

  const hasDosha = (inLagna || inMoon) && !cancelled;
  const severityEn = !inLagna && !inMoon ? 'None' : cancelled ? 'Cancelled (Mangal Parihara)' : inLagna && inMoon ? 'High (Anshik/Purna)' : 'Moderate';
  const severityHi = !inLagna && !inMoon ? 'कोई दोष नहीं' : cancelled ? 'दोष भंग (निरस्त)' : inLagna && inMoon ? 'प्रबल मांगलिक' : 'आंशिक मांगलिक';

  return {
    has_dosha: hasDosha,
    severity_en: severityEn,
    severity_hi: severityHi,
    mars_house_lagna: hLagna,
    mars_house_moon: hMoon,
    cancelled: Boolean(cancelled),
    summary_en: hasDosha
      ? `Mars is placed in House ${hLagna} from Lagna and House ${hMoon} from Moon (${mars.sign_en}), indicating Mangal Dosha.`
      : cancelled
      ? `Mars is in House ${hLagna} from Lagna, but Dosha is cancelled due to ${mars.dignity === 'Own' || mars.dignity === 'Exalted' ? 'strong dignity' : `benefic Jupiter (House ${jupHouse}) aspect`}.`
      : `Mars is in House ${hLagna} from Lagna and House ${hMoon} from Moon, which is free from Mangal Dosha.`,
    summary_hi: hasDosha
      ? `मंगल लग्न से ${hLagna}वें भाव और चंद्र से ${hMoon}वें भाव (${mars.sign_hi}) में स्थित है, जिससे मांगलिक योग बनता है।`
      : cancelled
      ? `मंगल लग्न से ${hLagna}वें भाव में है, परंतु ${mars.dignity === 'Own' || mars.dignity === 'Exalted' ? 'स्वराशि/उच्च होने' : `गुरु (भाव ${jupHouse}) की शुभ दृष्टि`} के कारण दोष भंग हो रहा है।`
      : `मंगल लग्न से ${hLagna}वें व चंद्र से ${hMoon}वें भाव में है — कुंडली मंगल दोष से मुक्त है।`
  };
}

export function computeSadeSati(moonSign: number, saturnTransitSign: number, saturnSignEn: string, saturnSignHi: string) {
  const diff = (saturnTransitSign - moonSign + 12) % 12; // 11 = 12th, 0 = 1st, 1 = 2nd
  const inSadeSati = diff === 11 || diff === 0 || diff === 1;
  let phaseEn = 'Not Active';
  let phaseHi = 'सक्रिय नहीं';
  if (diff === 11) {
    phaseEn = 'Rising Phase (1st Charan - 12th from Moon)';
    phaseHi = 'प्रथम चरण (उदय चरण - चंद्र से 12वां भाव)';
  } else if (diff === 0) {
    phaseEn = 'Peak Phase (2nd Charan - Over Moon Sign)';
    phaseHi = 'द्वितीय चरण (शिखर चरण - जन्म राशि पर)';
  } else if (diff === 1) {
    phaseEn = 'Setting Phase (3rd Charan - 2nd from Moon)';
    phaseHi = 'तृतीय चरण (अस्त चरण - चंद्र से द्वितीय भाव)';
  }

  return {
    in_sade_sati: inSadeSati,
    phase_en: phaseEn,
    phase_hi: phaseHi,
    saturn_sign_en: saturnSignEn,
    saturn_sign_hi: saturnSignHi,
    summary_en: inSadeSati
      ? `Saturn is currently transiting ${saturnSignEn}, placing you in ${phaseEn}. Focus on discipline, patience, and service.`
      : `Saturn is transiting ${saturnSignEn} (House ${diff + 1} from Moon). You are currently free from Shani Sade Sati.`,
    summary_hi: inSadeSati
      ? `वर्तमान में शनि ${saturnSignHi} राशि में गोचर कर रहे हैं, जिससे ${phaseHi} चल रहा है। धैर्य, अनुशासन और हनुमान चालीसा का पाठ शुभ रहेगा।`
      : `वर्तमान में शनि ${saturnSignHi} राशि (चंद्र से ${diff + 1}वें भाव) में हैं। अभी साढ़ेसाती प्रभावी नहीं है।`
  };
}

export function build12Reports(params: {
  name: string;
  gender: GenderType;
  lagnaSignEn: string;
  lagnaSignHi: string;
  lagnaLordEn: string;
  lagnaLordHi: string;
  avakahada: AvakahadaInfo;
  balanceStr: { en: string; hi: string };
  currentMaha: { lord_en: string; lord_hi: string; start: string; end: string } | null;
  currentAntar: { lord_en: string; lord_hi: string; start: string; end: string } | null;
  mangalDosha: ReturnType<typeof computeMangalDosha>;
  sadeSati: ReturnType<typeof computeSadeSati>;
  transits: TransitPlanet[];
  planets: Array<PlanetPlacement & { relation_en: string; relation_hi: string }>;
  houses: HouseInfo[];
  dashas: MahadashaItem[];
}): Record<string, ReportTileContent> {
  const { name, gender, lagnaSignEn, lagnaSignHi, lagnaLordEn, lagnaLordHi, avakahada, currentMaha, currentAntar, mangalDosha, sadeSati, transits, planets, houses } = params;
  const gPronounEn = gender === 'female' ? 'her' : gender === 'male' ? 'his' : 'their';
  const seventhHouse = houses.find((h) => h.house === 7);
  const tenthHouse = houses.find((h) => h.house === 10);
  const sun = planets.find((p) => p.id === 'Sun');
  const moon = planets.find((p) => p.id === 'Moon');
  const ven = planets.find((p) => p.id === 'Venus');
  const jup = planets.find((p) => p.id === 'Jupiter');

  const exalted = planets.filter((p) => p.dignity === 'Exalted' || p.dignity === 'Own');
  const retro = planets.filter((p) => p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu');

  return {
    ascendant: {
      key: 'ascendant',
      title_en: 'Ascendant (Lagna) Report',
      title_hi: 'लग्न फल विश्लेषण',
      summary_en: `${name}'s Ascendant is ${lagnaSignEn} ruled by ${lagnaLordEn}. This shapes ${gPronounEn} core vitality, appearance, and life approach.`,
      summary_hi: `${name} का जन्म लग्न ${lagnaSignHi} है, जिसके स्वामी ${lagnaLordHi} हैं। यह व्यक्तित्व, स्वास्थ्य और जीवन की दिशा निर्धारित करता है।`,
      points_en: [
        `Lagna Sign: ${lagnaSignEn} (Lord: ${lagnaLordEn})`,
        `Strength Planets: ${exalted.length ? exalted.map((p) => `${p.name_en} (${p.dignity})`).join(', ') : 'Balanced planetary placements'}`,
        `Career Axis (10th House): ${tenthHouse?.sign_en} ruled by ${tenthHouse?.lord_en}`
      ],
      points_hi: [
        `लग्न राशि: ${lagnaSignHi} (स्वामी: ${lagnaLordHi})`,
        `बलवान ग्रह: ${exalted.length ? exalted.map((p) => `${p.name_hi} (${p.relation_hi})`).join(', ') : 'संतुलित ग्रह स्थिति'}`,
        `कर्म भाव (दशम भाव): ${tenthHouse?.sign_hi} (स्वामी: ${tenthHouse?.lord_hi})`
      ]
    },
    lal_kitab: {
      key: 'lal_kitab',
      title_en: 'Lal Kitab Horoscope & Remedies',
      title_hi: 'लाल किताब कुंडली एवं उपाय',
      summary_en: `Practical Karma-based Lal Kitab insights derived from ${lagnaSignEn} Lagna and planetary houses.`,
      summary_hi: `${lagnaSignHi} लग्न और भाव स्थितियों पर आधारित व्यावहारिक लाल किताब मार्गदर्शन एवं सरल उपाय।`,
      points_en: [
        `Sun in House ${sun?.house}: Offer water (Arghya) to rising Sun for clarity and authority.`,
        `Moon in House ${moon?.house} (${avakahada.rashi_en}): Respect motherly figures and keep silver nearby.`,
        `Jupiter in House ${jup?.house}: Apply saffron/turmeric tilak on forehead for wisdom.`
      ],
      points_hi: [
        `सूर्य भाव ${sun?.house} में: प्रातः तांबे के पात्र से सूर्य को अर्घ्य देना अत्यंत शुभ रहेगा।`,
        `चंद्र भाव ${moon?.house} (${avakahada.rashi_hi}) में: माता का सम्मान करें और चांदी का प्रयोग करें।`,
        `गुरु भाव ${jup?.house} में: मस्तक पर केसर या हल्दी का तिलक लगाने से ज्ञान व भाग्य में वृद्धि होगी।`
      ]
    },
    sade_sati: {
      key: 'sade_sati',
      title_en: 'Sade Sati Life Report',
      title_hi: 'शनि साढ़ेसाती रिपोर्ट',
      summary_en: sadeSati.summary_en,
      summary_hi: sadeSati.summary_hi,
      points_en: [
        `Current Saturn Transit: ${sadeSati.saturn_sign_en}`,
        `Birth Moon Rashi: ${avakahada.rashi_en}`,
        `Status: ${sadeSati.phase_en}`
      ],
      points_hi: [
        `वर्तमान शनि गोचर: ${sadeSati.saturn_sign_hi}`,
        `जन्म चंद्र राशि: ${avakahada.rashi_hi}`,
        `स्थिति: ${sadeSati.phase_hi}`
      ]
    },
    varshphal: {
      key: 'varshphal',
      title_en: 'Year Analysis (Varshphal)',
      title_hi: 'वार्षिक फल (वर्षफल)',
      summary_en: `Annual outlook combining your ${currentMaha?.lord_en || 'active'} Mahadasha with current Jupiter and Saturn transits.`,
      summary_hi: `वर्तमान ${currentMaha?.lord_hi || 'सक्रिय'} महादशा और गुरु-शनि के गोचर पर आधारित वार्षिक फल।`,
      points_en: [
        `Active Period: ${currentMaha?.lord_en || '-'} / ${currentAntar?.lord_en || '-'}`,
        `Jupiter Transit: ${transits.find((t) => t.id === 'Jupiter')?.sign_en || '-'} (House ${transits.find((t) => t.id === 'Jupiter')?.house_from_moon || '-'} from Moon)`,
        `Focus Area: Steady execution in career (10th: ${tenthHouse?.sign_en}) and disciplined savings.`
      ],
      points_hi: [
        `सक्रिय दशा: ${currentMaha?.lord_hi || '-'} / ${currentAntar?.lord_hi || '-'}`,
        `गुरु गोचर: ${transits.find((t) => t.id === 'Jupiter')?.sign_hi || '-'} (चंद्र से ${transits.find((t) => t.id === 'Jupiter')?.house_from_moon || '-'}वें भाव में)`,
        `मुख्य संकेत: कार्यक्षेत्र (${tenthHouse?.sign_hi}) में निरंतर प्रयास और संचय पर ध्यान दें।`
      ]
    },
    baby_names: {
      key: 'baby_names',
      title_en: 'Auto Rashi & Nama Akshara',
      title_hi: 'स्वतः राशि एवं नामाक्षर सुझाव',
      summary_en: `Calculated strictly from birth Moon degree: ${avakahada.rashi_en} Rashi, ${avakahada.nakshatra_en} Nakshatra (Pada ${avakahada.pada}).`,
      summary_hi: `जन्म चंद्र अंश से स्वतः गणना: ${avakahada.rashi_hi} राशि, ${avakahada.nakshatra_hi} नक्षत्र (चरण ${avakahada.pada})।`,
      points_en: [
        `Primary Nama Akshara: ${avakahada.nama_akshara}`,
        `All 4 Pada Syllables: ${avakahada.all_padas_akshara.join(' | ')}`,
        `Gana: ${avakahada.gana_en} | Nadi: ${avakahada.nadi_en} | Varna: ${avakahada.varna_en}`
      ],
      points_hi: [
        `प्रमुख नामाक्षर: ${avakahada.nama_akshara}`,
        `चारों चरणों के अक्षर: ${avakahada.all_padas_akshara.join(' | ')}`,
        `गण: ${avakahada.gana_hi} | नाड़ी: ${avakahada.nadi_hi} | वर्ण: ${avakahada.varna_hi}`
      ]
    },
    gochar: {
      key: 'gochar',
      title_en: 'Gochar Phal (Live Transit Report)',
      title_hi: 'गोचर फल (वर्तमान ग्रह स्थिति)',
      summary_en: `Live Swiss Ephemeris planetary transits evaluated from ${name}'s Moon Sign (${avakahada.rashi_en}).`,
      summary_hi: `${name} की जन्म चंद्र राशि (${avakahada.rashi_hi}) से वर्तमान लाइव ग्रह गोचर विश्लेषण।`,
      points_en: transits.map((t) => `${t.name_en} in ${t.sign_en} (${t.house_from_moon}th from Moon): ${t.effect_en}`),
      points_hi: transits.map((t) => `${t.name_hi} ${t.sign_hi} में (चंद्र से ${t.house_from_moon}वां भाव): ${t.effect_hi}`)
    },
    general: {
      key: 'general',
      title_en: 'General Prediction',
      title_hi: 'सामान्य जीवन फलादेश',
      summary_en: `Holistic personality, temperament, and fortune summary for ${name} (${gender}).`,
      summary_hi: `${name} के स्वभाव, प्रतिभा और भाग्योदय का समग्र ज्योतिषीय सारांश।`,
      points_en: [
        `Sun (${sun?.sign_en}, H${sun?.house}) gives core purpose; Moon (${moon?.sign_en}, H${moon?.house}) governs mind.`,
        `Retrograde Planets: ${retro.length ? retro.map((r) => r.name_en).join(', ') : 'None (all direct)'}`,
        `Yoni: ${avakahada.yoni_en} | Rashi Lord: ${avakahada.rashi_lord_en}`
      ],
      points_hi: [
        `सूर्य (${sun?.sign_hi}, भाव ${sun?.house}) आत्मबल और चंद्र (${moon?.sign_hi}, भाव ${moon?.house}) मन का कारक है।`,
        `वक्री ग्रह: ${retro.length ? retro.map((r) => r.name_hi).join(', ') : 'कोई नहीं (सभी मार्गी)'}`,
        `योनि: ${avakahada.yoni_hi} | राशि स्वामी: ${avakahada.rashi_lord_hi}`
      ]
    },
    mangal_dosha: {
      key: 'mangal_dosha',
      title_en: 'Mangal Dosha (Kuja Dosha)',
      title_hi: 'मंगल दोष विचार',
      summary_en: mangalDosha.summary_en,
      summary_hi: mangalDosha.summary_hi,
      points_en: [
        `Severity: ${mangalDosha.severity_en}`,
        `Mars House from Lagna: ${mangalDosha.mars_house_lagna} | From Moon: ${mangalDosha.mars_house_moon}`,
        `Recommendation: ${mangalDosha.has_dosha ? 'Perform Kumbh Vivah / Mangal Shanti Puja before marriage.' : 'Normal match-making (Ashtakoot Milan) is sufficient.'}`
      ],
      points_hi: [
        `स्थिति: ${mangalDosha.severity_hi}`,
        `लग्न से मंगल भाव: ${mangalDosha.mars_house_lagna} | चंद्र से: ${mangalDosha.mars_house_moon}`,
        `परामर्श: ${mangalDosha.has_dosha ? 'विवाह से पूर्व मंगल शांति पूजा व उचित कुंडली मिलान अवश्य कराएं।' : 'सामान्य अष्टकूट गुण मिलान पर्याप्त है।'}`
      ]
    },
    dasha_phal: {
      key: 'dasha_phal',
      title_en: 'Dasha Phal Analysis',
      title_hi: 'दशा फल विश्लेषण',
      summary_en: `Birth Dasha Balance: ${params.balanceStr.en}. Currently running ${currentMaha?.lord_en || '-'} Mahadasha & ${currentAntar?.lord_en || '-'} Antardasha.`,
      summary_hi: `जन्म दशा शेष: ${params.balanceStr.hi}। वर्तमान में ${currentMaha?.lord_hi || '-'} महादशा व ${currentAntar?.lord_hi || '-'} अंतर्दशा चल रही है।`,
      points_en: [
        `Current Mahadasha: ${currentMaha?.lord_en || '-'} (${currentMaha?.start} to ${currentMaha?.end})`,
        `Current Antardasha: ${currentAntar?.lord_en || '-'} (${currentAntar?.start} to ${currentAntar?.end})`,
        `Focus on the house owned and occupied by ${currentMaha?.lord_en || 'the Dasha lord'} for best results.`
      ],
      points_hi: [
        `वर्तमान महादशा: ${currentMaha?.lord_hi || '-'} (${currentMaha?.start} से ${currentMaha?.end})`,
        `वर्तमान अंतर्दशा: ${currentAntar?.lord_hi || '-'} (${currentAntar?.start} से ${currentAntar?.end})`,
        `${currentMaha?.lord_hi || 'दशा स्वामी'} की भाव स्थिति के अनुसार कार्य करने से उत्तम फल प्राप्त होंगे।`
      ]
    },
    love: {
      key: 'love',
      title_en: 'Love & Marriage Horoscope',
      title_hi: 'प्रेम एवं विवाह फल',
      summary_en: `Evaluated from 7th House (${seventhHouse?.sign_en}, Lord ${seventhHouse?.lord_en}), Venus (${ven?.sign_en}, House ${ven?.house}), and Jupiter (${jup?.sign_en}) tailored for ${gender}.`,
      summary_hi: `${gender === 'female' ? 'कन्या' : gender === 'male' ? 'वर' : 'जातक'} की कुंडली में सप्तम भाव (${seventhHouse?.sign_hi}, स्वामी ${seventhHouse?.lord_hi}), शुक्र (${ven?.sign_hi}, भाव ${ven?.house}) व गुरु (${jup?.sign_hi}) के आधार पर विवाह व संबंध विश्लेषण।`,
      points_en: [
        `7th House Sign: ${seventhHouse?.sign_en} (Lord: ${seventhHouse?.lord_en})`,
        `Venus Placement: ${ven?.sign_en} in House ${ven?.house} (${ven?.relation_en})`,
        `Mangal Dosha Status: ${mangalDosha.severity_en}`
      ],
      points_hi: [
        `सप्तम (विवाह) भाव: ${seventhHouse?.sign_hi} (स्वामी: ${seventhHouse?.lord_hi})`,
        `शुक्र स्थिति: ${ven?.sign_hi}, भाव ${ven?.house} (${ven?.relation_hi})`,
        `मांगलिक स्थिति: ${mangalDosha.severity_hi}`
      ]
    }
  };
}
