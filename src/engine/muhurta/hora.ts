/**
 * DG VEDIC ENGINE — Planetary Hora Engine
 *
 * Implements the traditional 24-Hora cycle (12 Daytime Horas from Sunrise to Sunset,
 * 12 Nighttime Horas from Sunset to Next Sunrise) following the Chaldean/Vedic order:
 * Surya -> Shukra -> Budha -> Chandra -> Shani -> Guru -> Mangal.
 *
 * First Hora of the Vedic day (at Sunrise) is ruled by the Vaar Swami (Weekday Lord).
 */

import { dateToJD, jdToDate } from '../math/julian.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import { formatInTimezone } from '../math/timeScales.ts';
import { computeVaarForSunrise } from '../panchang/panchangCore.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';

export interface HoraPlanetMeta {
  key: 'surya' | 'shukra' | 'budha' | 'chandra' | 'shani' | 'guru' | 'mangal';
  english: string;
  sanskrit: string;
  hindi: string;
  natureEn: string;
  natureHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export interface HoraInterval {
  index: number; // 1..24
  period: 'Day' | 'Night';
  periodHi: 'दिन' | 'रात्रि';
  planet: HoraPlanetMeta;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  durationFormatted: string;
  ghatiSpan: GhatiPalaSpan;
  isCurrent: boolean;
  remainingSeconds: number | null;
}

export interface HoraReport {
  vaarEnglish: string;
  vaarHindi: string;
  horas: HoraInterval[];
  current: HoraInterval;
  next: HoraInterval;
}

// Traditional descending orbital speed order (Surya -> Shukra -> Budha -> Chandra -> Shani -> Guru -> Mangal)
const HORA_SEQUENCE: readonly HoraPlanetMeta[] = [
  {
    key: 'surya',
    english: 'Sun',
    sanskrit: 'Sūrya',
    hindi: 'सूर्य',
    natureEn: 'Vigorous',
    natureHi: 'उग्र / तेज',
    guidanceEn: 'Suitable for authority, government work, and leadership.',
    guidanceHi: 'राजकीय कार्य, प्रशासन और नेतृत्व के लिए उपयुक्त।',
  },
  {
    key: 'shukra',
    english: 'Venus',
    sanskrit: 'Śukra',
    hindi: 'शुक्र',
    natureEn: 'Auspicious',
    natureHi: 'शुभ',
    guidanceEn: 'Auspicious for arts, marriage, garments, and social harmony.',
    guidanceHi: 'कला, विवाह, वस्त्र, आभूषण और सामाजिक कार्यों के लिए शुभ।',
  },
  {
    key: 'budha',
    english: 'Mercury',
    sanskrit: 'Budha',
    hindi: 'बुध',
    natureEn: 'Auspicious',
    natureHi: 'शुभ',
    guidanceEn: 'Auspicious for trade, learning, writing, and accounts.',
    guidanceHi: 'व्यापार, अध्ययन, लेखन और सीखने के लिए शुभ।',
  },
  {
    key: 'chandra',
    english: 'Moon',
    sanskrit: 'Candra',
    hindi: 'चन्द्रमा',
    natureEn: 'Gentle',
    natureHi: 'सौम्य / शुभ',
    guidanceEn: 'Favorable for travel, public relations, and nurturing tasks.',
    guidanceHi: 'यात्रा, जनसंपर्क और सौम्य कार्यों के लिए अनुकूल।',
  },
  {
    key: 'shani',
    english: 'Saturn',
    sanskrit: 'Śani',
    hindi: 'शनि',
    natureEn: 'Strict',
    natureHi: 'कठोर / मंद',
    guidanceEn: 'Best for disciplined labor, agriculture, iron, and routine tasks.',
    guidanceHi: 'परिश्रम, कृषि, लौह-कर्म और नियमबद्ध कार्यों के लिए उपयुक्त।',
  },
  {
    key: 'guru',
    english: 'Jupiter',
    sanskrit: 'Guru',
    hindi: 'बृहस्पति',
    natureEn: 'Highly Auspicious',
    natureHi: 'अति शुभ',
    guidanceEn: 'Highly auspicious for rituals, education, finance, and counsel.',
    guidanceHi: 'धार्मिक अनुष्ठान, शिक्षा, धन और परामर्श के लिए अति शुभ।',
  },
  {
    key: 'mangal',
    english: 'Mars',
    sanskrit: 'Maṅgala',
    hindi: 'मंगल',
    natureEn: 'Dynamic / Fiery',
    natureHi: 'तीक्ष्ण / ऊर्जावान',
    guidanceEn: 'Suitable for courage, engineering, athletics, and property matters.',
    guidanceHi: 'साहस, अभियांत्रिकी, खेल और भूमि-संपत्ति कार्यों के लिए उपयुक्त।',
  },
];

// Weekday index (0=Sun..6=Sat) -> starting index in HORA_SEQUENCE
const VAAR_TO_HORA_START: readonly number[] = [0, 3, 6, 2, 5, 1, 4];

/**
 * Computes all 24 Planetary Horas for the Vedic solar day enclosing `date`.
 */
export function computeHoraAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): HoraReport {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const vaar = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);

  const dayStep = (bounds.sunsetJd - bounds.prevSunriseJd) / 12.0;
  const nightStep = (bounds.nextSunriseJd - bounds.sunsetJd) / 12.0;
  const startSeqIdx = VAAR_TO_HORA_START[vaar.index];

  const horas: HoraInterval[] = [];
  for (let i = 0; i < 24; i++) {
    const isDay = i < 12;
    const sJd = isDay
      ? bounds.prevSunriseJd + i * dayStep
      : bounds.sunsetJd + (i - 12) * nightStep;
    const eJd = isDay
      ? bounds.prevSunriseJd + (i + 1) * dayStep
      : bounds.sunsetJd + (i - 11) * nightStep;

    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();
    const durSec = Math.max(0, (eJd - sJd) * 86400);
    const mins = Math.round(durSec / 60);
    const isCurrent = jdUtc >= sJd && jdUtc < eJd;

    horas.push({
      index: i + 1,
      period: isDay ? 'Day' : 'Night',
      periodHi: isDay ? 'दिन' : 'रात्रि',
      planet: HORA_SEQUENCE[(startSeqIdx + i) % 7],
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      durationSeconds: durSec,
      durationFormatted: `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`,
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, convention),
      isCurrent,
      remainingSeconds: isCurrent ? Math.max(0, (eJd - jdUtc) * 86400) : null,
    });
  }

  const currIdx = Math.max(0, horas.findIndex((h) => h.isCurrent));
  return {
    vaarEnglish: vaar.english,
    vaarHindi: vaar.hindi,
    horas,
    current: horas[currIdx],
    next: horas[(currIdx + 1) % 24],
  };
}
