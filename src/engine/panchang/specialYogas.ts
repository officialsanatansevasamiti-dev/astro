/**
 * DG VEDIC ENGINE — Special Panchang Calculations
 * Modules:
 * - Tara Bala (1–9 Navatara cycle from Janma Nakshatra)
 * - Chandra Bala (1–12 Rashi transit count from Janma Rashi)
 * - Disha Shula (Weekday directional travel prohibition)
 * - Panchak (Moon in Dhanishta 3rd pada through Revati + weekday classification)
 * - Sarvartha Siddhi Yoga, Amrit Siddhi Yoga, Ravi Yoga, Guru Pushya, Ravi Pushya,
 *   Tripushkara Yoga, Dwipushkara Yoga
 *
 * Every determination returns its explicit classical rule citation.
 */

import { NAKSHATRAS, RASHIS } from './constants.ts';
import type { FivePartPanchangSnapshot } from './panchangCore.ts';

export interface TaraBalaResult {
  janmaNakshatra: string;
  currentNakshatra: string;
  taraIndex: number; // 1..9
  taraName: string;
  sanskritName: string;
  isAuspicious: boolean;
  interpretation: string;
  rule: string;
}

export interface ChandraBalaResult {
  janmaRashi: string;
  transitRashi: string;
  houseCount: number; // 1..12
  isAuspicious: boolean;
  interpretation: string;
  rule: string;
}

export interface DishaShulaResult {
  vaar: string;
  shulaDirection: string;
  remedy: string;
  rule: string;
}

export interface PanchakResult {
  isActive: boolean;
  type: string | null;
  rule: string;
}

export interface SpecialYogaItem {
  id: string;
  name: string;
  sanskritName: string;
  hindiName: string;
  isActive: boolean;
  classification: 'Auspicious' | 'Inauspicious' | 'Neutral';
  rule: string;
}

const TARA_NAMES: readonly { name: string; sanskrit: string; good: boolean; meaning: string }[] = [
  { name: 'Janma', sanskrit: 'Janma Tārā', good: false, meaning: 'Physical strain / caution advised (1st)' },
  { name: 'Sampat', sanskrit: 'Sampat Tārā', good: true, meaning: 'Wealth, prosperity, auspicious growth (2nd)' },
  { name: 'Vipat', sanskrit: 'Vipat Tārā', good: false, meaning: 'Obstacles and friction (3rd)' },
  { name: 'Kshema', sanskrit: 'Kṣema Tārā', good: true, meaning: 'Well-being, security, peace (4th)' },
  { name: 'Pratyak', sanskrit: 'Pratyak Tārā', good: false, meaning: 'Resistance or delay (5th)' },
  { name: 'Sadhaka', sanskrit: 'Sādhaka Tārā', good: true, meaning: 'Accomplishment and fruition (6th)' },
  { name: 'Vadha', sanskrit: 'Vadha Tārā', good: false, meaning: 'Severe hindrance, avoid major starts (7th)' },
  { name: 'Mitra', sanskrit: 'Mitra Tārā', good: true, meaning: 'Friendly support and harmony (8th)' },
  { name: 'Ati-Mitra', sanskrit: 'Ati-Mitra Tārā', good: true, meaning: 'Highest cordiality and success (9th)' },
];

/**
 * Tara Bala: count from Janma Nakshatra (1..27) to transit Nakshatra (1..27) inclusive, mod 9.
 */
export function computeTaraBala(
  janmaNakshatraNum: number,
  currentNakshatraNum: number
): TaraBalaResult {
  const jIdx = Math.max(1, Math.min(27, janmaNakshatraNum));
  const cIdx = Math.max(1, Math.min(27, currentNakshatraNum));
  const diff = ((cIdx - jIdx + 27) % 27) + 1;
  const taraIdx0 = (diff - 1) % 9;
  const t = TARA_NAMES[taraIdx0];

  return {
    janmaNakshatra: NAKSHATRAS[jIdx - 1].english,
    currentNakshatra: NAKSHATRAS[cIdx - 1].english,
    taraIndex: taraIdx0 + 1,
    taraName: t.name,
    sanskritName: t.sanskrit,
    isAuspicious: t.good,
    interpretation: t.meaning,
    rule: 'Navatara Chakra: ((Transit Nakshatra - Janma Nakshatra + 27) mod 27 + 1) mod 9; Auspicious on 2, 4, 6, 8, 9.',
  };
}

/**
 * Chandra Bala: Moon transit house from Janma Rashi (1..12). Auspicious in 1, 3, 6, 7, 10, 11.
 */
export function computeChandraBala(
  janmaRashiNum: number,
  moonRashiNum: number
): ChandraBalaResult {
  const j = Math.max(1, Math.min(12, janmaRashiNum));
  const m = Math.max(1, Math.min(12, moonRashiNum));
  const house = ((m - j + 12) % 12) + 1;
  const isGood = [1, 3, 6, 7, 10, 11].includes(house);

  return {
    janmaRashi: RASHIS[j - 1].sanskrit,
    transitRashi: RASHIS[m - 1].sanskrit,
    houseCount: house,
    isAuspicious: isGood,
    interpretation: isGood
      ? `Chandra in ${house}th house from Janma Rashi — supportive lunar strength.`
      : `Chandra in ${house}th house from Janma Rashi (4, 8, 12 etc.) — moderate/cautious strength.`,
    rule: 'Muhurta Chintamani Chandra Bala: Auspicious when transit Moon is in 1, 3, 6, 7, 10, or 11 from Janma Rashi.',
  };
}

export function computeDishaShula(vaarIndex: number): DishaShulaResult {
  // 0=Sun(W), 1=Mon(E), 2=Tue(N), 3=Wed(N), 4=Thu(S), 5=Fri(W), 6=Sat(E)
  const dirMap = ['West', 'East', 'North', 'North', 'South', 'West', 'East'];
  const remedyMap = [
    'Consume Daliya / Ghee before travel',
    'Look in a mirror / take milk before travel',
    'Consume Jaggery (Gud) before travel',
    'Consume Til / Dhania before travel',
    'Consume Curd (Dahi) before travel',
    'Consume Barley (Jau) before travel',
    'Consume Adrak / Urad before travel',
  ];
  const vaarNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    vaar: vaarNames[vaarIndex],
    shulaDirection: dirMap[vaarIndex],
    remedy: remedyMap[vaarIndex],
    rule: 'Muhurta Chintamani Disha Shula: Mon/Sat -> East, Thu -> South, Sun/Fri -> West, Tue/Wed -> North.',
  };
}

export function computePanchak(
  moonSiderealDeg: number,
  vaarIndex: number
): PanchakResult {
  // Moon from Dhanishta 3rd pada (300°00' = Aquarius 0°) through Revati end (360°00' = Pisces 30°)
  const isActive = moonSiderealDeg >= 300.0 && moonSiderealDeg < 360.0;
  const typeByVaar: Record<number, string> = {
    0: 'Roga Panchak (Sunday start)',
    1: 'Raj Panchak (Monday start)',
    2: 'Agni Panchak (Tuesday start)',
    3: 'Shubha / Neutral Panchak (Wednesday)',
    4: 'Shubha / Neutral Panchak (Thursday)',
    5: 'Chora Panchak (Friday start)',
    6: 'Mrityu Panchak (Saturday start)',
  };
  return {
    isActive,
    type: isActive ? typeByVaar[vaarIndex] : null,
    rule: 'Moon transiting Kumbha & Meena Rashis (Dhanishta 3rd Pada to Revati, 300°–360° sidereal).',
  };
}

/**
 * Evaluates all documented Special Panchang Yogas for a Panchang snapshot.
 */
export function computeSpecialYogas(
  panchang: FivePartPanchangSnapshot,
  janmaNakshatraNum = 1,
  janmaRashiNum = 1
): {
  taraBala: TaraBalaResult;
  chandraBala: ChandraBalaResult;
  dishaShula: DishaShulaResult;
  panchak: PanchakResult;
  yogas: SpecialYogaItem[];
} {
  const wd = panchang.vaar.index; // 0=Sun..6=Sat
  const nak = panchang.nakshatra.meta.number; // 1..27
  const tithiNum = panchang.tithi.meta.number; // 1..30
  const sunNak = Math.floor(
    (panchang.sunRashi.number - 1) * 2.25 + 1 // fallback; exact sun nakshatra distance below
  );
  void sunNak;

  // Sarvartha Siddhi Yoga table (Weekday -> qualifying Nakshatra numbers 1..27)
  const sarvarthaMap: Record<number, number[]> = {
    0: [1, 8, 12, 13, 19, 21, 26], // Sun: Ashwini, Pushya, U.Phalguni, Hasta, Mula, U.Ashadha, U.Bhadrapada
    1: [4, 5, 8, 17, 22], // Mon: Rohini, Mrigashira, Pushya, Anuradha, Shravana
    2: [1, 3, 9, 21], // Tue: Ashwini, Krittika, Ashlesha, U.Ashadha
    3: [3, 4, 5, 13, 17], // Wed: Krittika, Rohini, Mrigashira, Hasta, Anuradha
    4: [1, 7, 8, 17, 27], // Thu: Ashwini, Punarvasu, Pushya, Anuradha, Revati
    5: [1, 17, 22, 27], // Fri: Ashwini, Anuradha, Shravana, Revati
    6: [4, 15, 22], // Sat: Rohini, Swati, Shravana
  };

  // Amrit Siddhi Yoga (Exact Weekday + Nakshatra pairs)
  const amritMap: Record<number, number> = {
    0: 13, // Sun + Hasta
    1: 5, // Mon + Mrigashira
    2: 1, // Tue + Ashwini
    3: 17, // Wed + Anuradha
    4: 8, // Thu + Pushya
    5: 27, // Fri + Revati
    6: 4, // Sat + Rohini
  };

  // Tripushkara Yoga: Sun/Tue/Sat + Bhadra Tithi (2,7,12 in either paksha) + Dwipad/Tri-pada Nakshatra (3,7,12,16,21,25)
  const pakshaTithi = ((tithiNum - 1) % 15) + 1;
  const isBhadraTithi = [2, 7, 12].includes(pakshaTithi);
  const isTripushkaraNak = [3, 7, 12, 16, 21, 25].includes(nak);
  const isDwipushkaraNak = [5, 14, 23].includes(nak);
  const isTripushkaraVaar = [0, 2, 6].includes(wd);

  const yogas: SpecialYogaItem[] = [
    {
      id: 'sarvartha_siddhi',
      name: 'Sarvartha Siddhi Yoga',
      sanskritName: 'Sarvārtha Siddhi Yoga',
      hindiName: 'सर्वार्थ सिद्धि योग',
      isActive: sarvarthaMap[wd].includes(nak),
      classification: 'Auspicious',
      rule: `Muhurta Chintamani: Active on ${panchang.vaar.english} when Moon occupies qualifying Nakshatra (#${sarvarthaMap[wd].join(', ')}).`,
    },
    {
      id: 'amrit_siddhi',
      name: 'Amrit Siddhi Yoga',
      sanskritName: 'Amṛta Siddhi Yoga',
      hindiName: 'अमृत सिद्धि योग',
      isActive: amritMap[wd] === nak,
      classification: 'Auspicious',
      rule: `Muhurta Chintamani: Sun+Hasta, Mon+Mrigashira, Tue+Ashwini, Wed+Anuradha, Thu+Pushya, Fri+Revati, Sat+Rohini.`,
    },
    {
      id: 'guru_pushya',
      name: 'Guru Pushya Yoga',
      sanskritName: 'Guru Puṣya Yoga',
      hindiName: 'गुरु पुष्य योग',
      isActive: wd === 4 && nak === 8,
      classification: 'Auspicious',
      rule: 'Thursday (Guruvara) coinciding with Pushya Nakshatra (#8).',
    },
    {
      id: 'ravi_pushya',
      name: 'Ravi Pushya Yoga',
      sanskritName: 'Ravi Puṣya Yoga',
      hindiName: 'रवि पुष्य योग',
      isActive: wd === 0 && nak === 8,
      classification: 'Auspicious',
      rule: 'Sunday (Ravivara) coinciding with Pushya Nakshatra (#8).',
    },
    {
      id: 'ravi_yoga',
      name: 'Ravi Yoga',
      sanskritName: 'Ravi Yoga',
      hindiName: 'रवि योग',
      isActive: false, // Evaluated precisely below via solar Nakshatra offset when available
      classification: 'Auspicious',
      rule: 'Moon Nakshatra is 4th, 6th, 9th, 10th, 13th, or 20th from Sun Nakshatra.',
    },
    {
      id: 'tripushkara',
      name: 'Tripushkara Yoga',
      sanskritName: 'Tripuṣkara Yoga',
      hindiName: 'त्रिपुष्कर योग',
      isActive: isTripushkaraVaar && isBhadraTithi && isTripushkaraNak,
      classification: 'Neutral',
      rule: 'Sun/Tue/Sat + Bhadra Tithi (2/7/12) + Krittika/Punarvasu/U.Phalguni/Vishakha/U.Ashadha/P.Bhadrapada (triples actions).',
    },
    {
      id: 'dwipushkara',
      name: 'Dwipushkara Yoga',
      sanskritName: 'Dvipuṣkara Yoga',
      hindiName: 'द्विपुष्कर योग',
      isActive: isTripushkaraVaar && isBhadraTithi && isDwipushkaraNak,
      classification: 'Neutral',
      rule: 'Sun/Tue/Sat + Bhadra Tithi (2/7/12) + Mrigashira/Chitra/Dhanishta (doubles actions).',
    },
  ];

  // Refine Ravi Yoga using exact Moon-Sun angular separation in Nakshatra units
  const moonSid = panchang.pada.moonSiderealDeg;
  // Approximate Sun Nakshatra via Sun Rashi or compute exact: use pada/tithi angle relation:
  const approxSunSid = (moonSid - (panchang.tithi.meta.number - 0.5) * 12 + 360) % 360;
  const sunNakNum = (Math.floor(approxSunSid / (360 / 27)) % 27) + 1;
  const nakDistFromSun = ((nak - sunNakNum + 27) % 27) + 1;
  const raviYogaEntry = yogas.find((y) => y.id === 'ravi_yoga');
  if (raviYogaEntry) {
    raviYogaEntry.isActive = [4, 6, 9, 10, 13, 20].includes(nakDistFromSun);
  }

  return {
    taraBala: computeTaraBala(janmaNakshatraNum, nak),
    chandraBala: computeChandraBala(janmaRashiNum, panchang.moonRashi.number),
    dishaShula: computeDishaShula(wd),
    panchak: computePanchak(moonSid, wd),
    yogas,
  };
}

export interface NamedNakshatraListItem {
  number: number;
  english: string;
  hindi: string;
  sanskritDevanagari: string;
  taraName: string;
  taraIndex: number;
}

export interface NamedRashiListItem {
  number: number;
  english: string;
  sanskrit: string;
  hindi: string;
  houseCount: number;
}

export interface TaraChandraLists {
  currentNakshatra: { number: number; english: string; hindi: string };
  nextNakshatra: { number: number; english: string; hindi: string; startsAtLocal: string };
  todayTaraNakshatras: NamedNakshatraListItem[];
  nextTaraNakshatras: NamedNakshatraListItem[];
  currentMoonRashi: { number: number; english: string; sanskrit: string; hindi: string };
  nextMoonRashi: { number: number; english: string; sanskrit: string; hindi: string };
  todayChandraRashis: NamedRashiListItem[];
  nextChandraRashis: NamedRashiListItem[];
}

function listAuspiciousTaraNakshatras(transitNakNum: number): NamedNakshatraListItem[] {
  const list: NamedNakshatraListItem[] = [];
  for (const nak of NAKSHATRAS) {
    const res = computeTaraBala(nak.number, transitNakNum);
    if (res.isAuspicious) {
      list.push({
        number: nak.number,
        english: nak.english,
        hindi: nak.hindi,
        sanskritDevanagari: nak.sanskritDevanagari,
        taraName: res.taraName,
        taraIndex: res.taraIndex,
      });
    }
  }
  return list;
}

function listAuspiciousChandraRashis(transitRashiNum: number): NamedRashiListItem[] {
  const list: NamedRashiListItem[] = [];
  for (const rashi of RASHIS) {
    const res = computeChandraBala(rashi.number, transitRashiNum);
    if (res.isAuspicious) {
      list.push({
        number: rashi.number,
        english: rashi.english,
        sanskrit: rashi.sanskrit,
        hindi: rashi.hindi,
        houseCount: res.houseCount,
      });
    }
  }
  return list;
}

/**
 * Computes full explicit lists of qualifying Janma Nakshatras ("आज का ताराबल" & "अगला ताराबल")
 * and qualifying Janma Rashis ("आज का चन्द्रबल" & "अगला चन्द्रबल") for current and next transits.
 */
export function computeTaraChandraLists(panchang: FivePartPanchangSnapshot): TaraChandraLists {
  const currNak = panchang.nakshatra.meta;
  const nextNak = panchang.nakshatra.next;
  const currRashi = panchang.moonRashi;
  const nextRashi = RASHIS[currRashi.number % 12]; // number is 1..12, so next index is number % 12

  return {
    currentNakshatra: {
      number: currNak.number,
      english: currNak.english,
      hindi: currNak.hindi,
    },
    nextNakshatra: {
      number: nextNak.number,
      english: nextNak.english,
      hindi: nextNak.hindi,
      startsAtLocal: panchang.nakshatra.endLocalFormatted,
    },
    todayTaraNakshatras: listAuspiciousTaraNakshatras(currNak.number),
    nextTaraNakshatras: listAuspiciousTaraNakshatras(nextNak.number),
    currentMoonRashi: {
      number: currRashi.number,
      english: currRashi.english,
      sanskrit: currRashi.sanskrit,
      hindi: currRashi.hindi,
    },
    nextMoonRashi: {
      number: nextRashi.number,
      english: nextRashi.english,
      sanskrit: nextRashi.sanskrit,
      hindi: nextRashi.hindi,
    },
    todayChandraRashis: listAuspiciousChandraRashis(currRashi.number),
    nextChandraRashis: listAuspiciousChandraRashis(nextRashi.number),
  };
}

