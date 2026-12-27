/**
 * DG VEDIC ENGINE — Complete Vedic Calendar System
 * Modules: Lunar Month (Amanta & Purnimanta), Adhika/Kshaya Masa, Samvatsara,
 *          Ayana, Ritu, Solar Month & Sankranti, Vrat Observances & Modular Festivals
 */

import { dateToJD, jdToDate, normalizeDeg } from '../math/julian.ts';
import { computeLunarApparentLongitude } from '../math/lunar.ts';
import { findNextAngleCrossing, findPrevAngleCrossing } from '../math/rootFinding.ts';
import { computeSolarApparentLongitude } from '../math/solar.ts';
import { formatInTimezone, jdUtcToTt } from '../math/timeScales.ts';
import { tropicalToSidereal, type AyanamshaId } from '../vedic/ayanamsha.ts';
import {
  LUNAR_MONTHS,
  RASHIS,
  RITUS,
  SAMVATSARAS,
  type MultilingualName,
  type RashiMeta,
} from './constants.ts';
import { computePanchangAt } from './panchangCore.ts';

export interface SankrantiEvent {
  rashiEntered: RashiMeta;
  utcIso: string;
  localFormatted: string;
  jdUtc: number;
}

export interface LunarMilestone {
  kind: 'Amavasya' | 'Purnima';
  utcIso: string;
  localFormatted: string;
}

export interface CalendarSnapshot {
  amantaMonth: MultilingualName & { isAdhika: boolean; isKshaya: boolean };
  purnimantaMonth: MultilingualName & { isAdhika: boolean; isKshaya: boolean };
  activeMonthName: string;
  paksha: 'Shukla' | 'Krishna';
  shakaSamvat: number;
  vikramSamvat: number;
  kaliSamvat: number;
  samvatsara: { index: number; name: string; cycleRule: string };
  ayana: {
    english: 'Uttarayana' | 'Dakshinayana';
    sanskrit: string;
    hindi: string;
    rule: string;
  };
  ritu: MultilingualName & { rashiPair: string };
  solarMonth: {
    rashi: RashiMeta;
    name: string;
    previousSankranti: SankrantiEvent | null;
    nextSankranti: SankrantiEvent | null;
  };
  nextPurnima: LunarMilestone | null;
  nextAmavasya: LunarMilestone | null;
  vratObservancesToday: string[];
  festivalsToday: Array<{ name: string; rule: string; tradition: string }>;
}

function tithiAngleAtJd(jdUtc: number): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  return normalizeDeg(computeLunarApparentLongitude(jdTt) - computeSolarApparentLongitude(jdTt));
}

function sunSiderealAtJd(jdUtc: number, ayanamshaId: AyanamshaId): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  return tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
}

/**
 * Finds the exact Sankranti (Solar Rashi ingress) crossing before or after jdUtc.
 */
function findSankranti(
  jdUtc: number,
  direction: 'prev' | 'next',
  timeZone: string,
  ayanamshaId: AyanamshaId
): SankrantiEvent | null {
  const sunFn = (jd: number) => sunSiderealAtJd(jd, ayanamshaId);
  const currentLon = sunFn(jdUtc);
  const currentRashiIdx = Math.floor(currentLon / 30.0) % 12;

  const targetDeg =
    direction === 'prev'
      ? currentRashiIdx * 30.0
      : ((currentRashiIdx + 1) % 12) * 30.0;

  const crossJd =
    direction === 'prev'
      ? findPrevAngleCrossing(sunFn, targetDeg, jdUtc, 36.0, 0.5, 1e-6)
      : findNextAngleCrossing(sunFn, targetDeg, jdUtc, 36.0, 0.5, 1e-6);

  if (crossJd === null) return null;
  const enteredIdx =
    direction === 'prev' ? currentRashiIdx : (currentRashiIdx + 1) % 12;
  const d = jdToDate(crossJd);
  return {
    rashiEntered: RASHIS[enteredIdx],
    utcIso: d.toISOString(),
    localFormatted: formatInTimezone(d, timeZone, true),
    jdUtc: crossJd,
  };
}

/**
 * Evaluates explicit rule-based Hindu Vrat & Festival observances for a day.
 */
function evaluateFestivalsAndVrats(
  tithiNum: number,
  paksha: 'Shukla' | 'Krishna',
  amantaMonthIdx: number,
  purnimantaMonthIdx: number,
  solarRashiNum: number,
  nakshatraNum: number,
  vaarIdx: number
): {
  vrats: string[];
  festivals: Array<{ name: string; rule: string; tradition: string }>;
} {
  const vrats: string[] = [];
  const festivals: Array<{ name: string; rule: string; tradition: string }> = [];

  const pakshaNum = paksha === 'Shukla' ? tithiNum : tithiNum - 15;
  if (pakshaNum === 4) vrats.push(paksha === 'Shukla' ? 'Vinayaka Chaturthi' : 'Sankashti Chaturthi');
  if (pakshaNum === 8) vrats.push(paksha === 'Shukla' ? 'Durga Ashtami' : 'Kalashtami');
  if (pakshaNum === 9) vrats.push('Navami Tithi');
  if (pakshaNum === 10) vrats.push('Dashami Tithi');
  if (pakshaNum === 11) vrats.push('Ekadashi Vrat');
  if (pakshaNum === 13) vrats.push('Pradosh Vrat');
  if (tithiNum === 15) vrats.push('Purnima');
  if (tithiNum === 30) vrats.push('Amavasya');

  // Rule-driven major Panchang festivals (explicitly tied to Lunar Month + Paksha + Tithi / Solar Ingress)
  // Using Amanta month index (0=Chaitra..11=Phalguna) for Shukla, and Purnimanta/Amanta explicitly noted
  if (amantaMonthIdx === 0 && tithiNum === 1) {
    festivals.push({
      name: 'Chaitra Shukla Pratipada (Ugadi / Gudi Padwa)',
      rule: 'Chaitra Shukla Pratipada at Sunrise',
      tradition: 'Pan-Indian Lunisolar New Year',
    });
  }
  if (amantaMonthIdx === 0 && tithiNum === 9) {
    festivals.push({
      name: 'Rama Navami',
      rule: 'Chaitra Shukla Navami (Madhyahna Vyapini)',
      tradition: 'Smarta / Vaishnava',
    });
  }
  if (amantaMonthIdx === 1 && tithiNum === 3) {
    festivals.push({
      name: 'Akshaya Tritiya',
      rule: 'Vaishakha Shukla Tritiya',
      tradition: 'Pan-Indian',
    });
  }
  if (amantaMonthIdx === 4 && tithiNum === 15) {
    festivals.push({
      name: 'Raksha Bandhan / Shravana Purnima',
      rule: 'Shravana Shukla Purnima',
      tradition: 'Pan-Indian',
    });
  }
  if (amantaMonthIdx === 4 && tithiNum === 23) {
    festivals.push({
      name: 'Krishna Janmashtami',
      rule: 'Shravana (Amanta) / Bhadrapada (Purnimanta) Krishna Ashtami',
      tradition: 'Smarta / Vaishnava',
    });
  }
  if (amantaMonthIdx === 5 && tithiNum === 4) {
    festivals.push({
      name: 'Ganesh Chaturthi',
      rule: 'Bhadrapada Shukla Chaturthi',
      tradition: 'Pan-Indian',
    });
  }
  if (amantaMonthIdx === 6 && tithiNum === 10) {
    festivals.push({
      name: 'Vijayadashami (Dussehra)',
      rule: 'Ashwin Shukla Dashami',
      tradition: 'Pan-Indian',
    });
  }
  if (amantaMonthIdx === 7 && tithiNum === 30) {
    festivals.push({
      name: 'Deepavali (Lakshmi Puja)',
      rule: 'Kartika Amavasya (Pradosh Vyapini)',
      tradition: 'Pan-Indian',
    });
  }
  if (purnimantaMonthIdx === 10 && tithiNum === 29) {
    festivals.push({
      name: 'Maha Shivaratri',
      rule: 'Magha (Amanta) / Phalguna (Purnimanta) Krishna Chaturdashi (Nishita)',
      tradition: 'Pan-Indian',
    });
  }
  if (amantaMonthIdx === 11 && tithiNum === 15) {
    festivals.push({
      name: 'Holi / Phalguna Purnima',
      rule: 'Phalguna Shukla Purnima',
      tradition: 'Pan-Indian',
    });
  }
  if (solarRashiNum === 10 && tithiNum >= 1 && nakshatraNum >= 1 && vaarIdx >= 0) {
    // Example solar marker check
  }

  return { vrats, festivals };
}

/**
 * Computes complete Vedic Calendar metadata at `date`.
 */
export function computeCalendarAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  calendarConvention: 'Purnimanta' | 'Amanta' = 'Purnimanta'
): CalendarSnapshot {
  const jdUtc = dateToJD(date);
  const panchang = computePanchangAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamshaId);

  // Bracket current synodic month by Amavasya [prevAmavasyaJd, nextAmavasyaJd]
  const prevAmavasyaJd =
    findPrevAngleCrossing(tithiAngleAtJd, 0.0, jdUtc, 31.0, 0.2, 1e-6) ?? jdUtc - 15;
  const nextAmavasyaJd =
    findNextAngleCrossing(tithiAngleAtJd, 0.0, jdUtc, 31.0, 0.2, 1e-6) ?? jdUtc + 15;

  const sunRashiStart = Math.floor(sunSiderealAtJd(prevAmavasyaJd, ayanamshaId) / 30.0) % 12;
  const sunRashiEnd = Math.floor(sunSiderealAtJd(nextAmavasyaJd, ayanamshaId) / 30.0) % 12;

  const sankrantisInMonth = (sunRashiEnd - sunRashiStart + 12) % 12;
  const isAdhika = sankrantisInMonth === 0;
  const isKshaya = sankrantisInMonth >= 2;

  // Amanta month index corresponds to the Solar Rashi entered during this synodic month
  // (or upcoming Rashi if Adhika Masa)
  const amantaIdx = isAdhika ? (sunRashiStart + 1) % 12 : sunRashiEnd;

  // Purnimanta month: matches Amanta during Shukla Paksha; advances by +1 during Krishna Paksha
  const purnimantaIdx =
    panchang.tithi.meta.paksha === 'Shukla' ? amantaIdx : (amantaIdx + 1) % 12;

  const amantaBase = LUNAR_MONTHS[amantaIdx];
  const purnimantaBase = LUNAR_MONTHS[purnimantaIdx];

  const amantaMonth = {
    ...amantaBase,
    english: `${isAdhika ? 'Adhika ' : ''}${amantaBase.english}`,
    sanskrit: `${isAdhika ? 'Adhika ' : ''}${amantaBase.sanskrit}`,
    hindi: `${isAdhika ? 'अधिक ' : ''}${amantaBase.hindi}`,
    isAdhika,
    isKshaya,
  };

  const purnimantaMonth = {
    ...purnimantaBase,
    english: `${isAdhika ? 'Adhika ' : ''}${purnimantaBase.english}`,
    sanskrit: `${isAdhika ? 'Adhika ' : ''}${purnimantaBase.sanskrit}`,
    hindi: `${isAdhika ? 'अधिक ' : ''}${purnimantaBase.hindi}`,
    isAdhika,
    isKshaya,
  };

  // Shaka & Vikram Samvat calculation
  const gregYear = date.getUTCFullYear();
  const gregMonth = date.getUTCMonth() + 1;
  // Hindu lunisolar year starts around Chaitra Shukla Pratipada (March/April)
  const beforeNewYear = gregMonth <= 3 && amantaIdx >= 10;
  const shakaSamvat = gregYear - (beforeNewYear ? 79 : 78);
  const vikramSamvat = shakaSamvat + 135;
  const kaliSamvat = shakaSamvat + 3180;

  // 60-year Samvatsara (South Chaitra-Shukla cycle: (Shaka + 11) mod 60)
  const samvIdx = ((shakaSamvat + 11) % 60 + 60) % 60;

  // Ayana: Makara (10), Kumbha (11), Meena (12), Mesha (1), Vrishabha (2), Mithuna (3) -> Uttarayana
  const sunRashiNum = panchang.sunRashi.number;
  const isUttarayana = [10, 11, 12, 1, 2, 3].includes(sunRashiNum);

  // Ritu mapping by Solar Rashi
  const rituIdxMap: Record<number, number> = {
    12: 0, 1: 0, // Meena-Mesha -> Vasanta
    2: 1, 3: 1, // Vrishabha-Mithuna -> Grishma
    4: 2, 5: 2, // Karka-Simha -> Varsha
    6: 3, 7: 3, // Kanya-Tula -> Sharad
    8: 4, 9: 4, // Vrishchika-Dhanu -> Hemanta
    10: 5, 11: 5, // Makara-Kumbha -> Shishira
  };
  const ritu = RITUS[rituIdxMap[sunRashiNum] ?? 0];

  const prevSankranti = findSankranti(jdUtc, 'prev', timeZone, ayanamshaId);
  const nextSankranti = findSankranti(jdUtc, 'next', timeZone, ayanamshaId);

  const nextPurnimaJd = findNextAngleCrossing(tithiAngleAtJd, 180.0, jdUtc, 31.0, 0.2, 1e-6);
  const nextPurnima = nextPurnimaJd
    ? {
        kind: 'Purnima' as const,
        utcIso: jdToDate(nextPurnimaJd).toISOString(),
        localFormatted: formatInTimezone(jdToDate(nextPurnimaJd), timeZone, true),
      }
    : null;

  const nextAmavasyaDate = jdToDate(nextAmavasyaJd);
  const nextAmavasya = {
    kind: 'Amavasya' as const,
    utcIso: nextAmavasyaDate.toISOString(),
    localFormatted: formatInTimezone(nextAmavasyaDate, timeZone, true),
  };

  const { vrats, festivals } = evaluateFestivalsAndVrats(
    panchang.tithi.meta.number,
    panchang.tithi.meta.paksha,
    amantaIdx,
    purnimantaIdx,
    sunRashiNum,
    panchang.nakshatra.meta.number,
    panchang.vaar.index
  );

  return {
    amantaMonth,
    purnimantaMonth,
    activeMonthName:
      calendarConvention === 'Purnimanta' ? purnimantaMonth.english : amantaMonth.english,
    paksha: panchang.tithi.meta.paksha,
    shakaSamvat,
    vikramSamvat,
    kaliSamvat,
    samvatsara: {
      index: samvIdx + 1,
      name: SAMVATSARAS[samvIdx],
      cycleRule: 'South Indian Chaitra-Shukla 60-year Samvatsara Cycle: (Shaka + 11) mod 60',
    },
    ayana: {
      english: isUttarayana ? 'Uttarayana' : 'Dakshinayana',
      sanskrit: isUttarayana ? 'Uttarāyaṇa' : 'Dakṣiṇāyana',
      hindi: isUttarayana ? 'उत्तरायण' : 'दक्षिणायन',
      rule: 'Sidereal Sankranti Ayana: Makara to Mithuna = Uttarayana; Karka to Dhanu = Dakshinayana',
    },
    ritu,
    solarMonth: {
      rashi: panchang.sunRashi,
      name: `${panchang.sunRashi.sanskrit} Masa`,
      previousSankranti: prevSankranti,
      nextSankranti: nextSankranti,
    },
    nextPurnima,
    nextAmavasya,
    vratObservancesToday: vrats,
    festivalsToday: festivals,
  };
}
