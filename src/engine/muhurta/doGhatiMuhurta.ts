/**
 * DG VEDIC ENGINE — Do-Ghati (30-Muhurta) Engine
 *
 * Divides the Vedic Ahoratra into 30 classical Muhurtas (2 Ghatis each):
 * - 15 Daytime Muhurtas (Sunrise -> Sunset, scaled to Dinamana / 15)
 * - 15 Nighttime Muhurtas (Sunset -> Next Sunrise, scaled to Ratrimana / 15)
 *
 * Follows classical Muhurta Chintamani / Rigvedic-Puranic 30-Muhurta naming
 * grouped by Prahara (Pratah, Sangava, Madhyahna, Aparahna, Sayahna, Ratri, Nishita, Arunodaya).
 */

import { dateToJD, jdToDate } from '../math/julian.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import { formatInTimezone } from '../math/timeScales.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';

export interface DoGhatiMuhurtaMeta {
  index: number; // 1..30
  english: string;
  sanskrit: string;
  hindi: string;
  praharaEn: string;
  praharaHi: string;
  natureEn: 'Auspicious' | 'Inauspicious' | 'Mixed / Fiery';
  natureHi: string;
}

export interface DoGhatiMuhurtaInterval {
  meta: DoGhatiMuhurtaMeta;
  period: 'Day' | 'Night';
  periodHi: 'दिन' | 'रात्रि';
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

export interface DoGhatiReport {
  muhurtas: DoGhatiMuhurtaInterval[];
  current: DoGhatiMuhurtaInterval;
  next: DoGhatiMuhurtaInterval;
}

const MUHURTAS_30: readonly DoGhatiMuhurtaMeta[] = [
  // 15 Daytime Muhurtas
  { index: 1, english: 'Raudra', sanskrit: 'Raudra', hindi: 'रौद्र', praharaEn: 'Pratah', praharaHi: 'प्रातः', natureEn: 'Inauspicious', natureHi: 'अशुभ (रौद्र)' },
  { index: 2, english: 'Sita (Shweta)', sanskrit: 'Śveta', hindi: 'सित', praharaEn: 'Pratah', praharaHi: 'प्रातः', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 3, english: 'Maitra', sanskrit: 'Maitra', hindi: 'मैत्र', praharaEn: 'Pratah', praharaHi: 'प्रातः', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 4, english: 'Charabhata (Sarabhata)', sanskrit: 'Sārabhaṭa', hindi: 'चारभट', praharaEn: 'Sangava', praharaHi: 'संगव', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
  { index: 5, english: 'Savitra', sanskrit: 'Sāvitra', hindi: 'सावित्र', praharaEn: 'Sangava', praharaHi: 'संगव', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 6, english: 'Vairaja', sanskrit: 'Vairāja', hindi: 'वैराज', praharaEn: 'Sangava', praharaHi: 'संगव', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 7, english: 'Vishwavasu', sanskrit: 'Viśvāvasu', hindi: 'विश्वावसु', praharaEn: 'Madhyahna', praharaHi: 'मध्याह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 8, english: 'Abhijit', sanskrit: 'Abhijit', hindi: 'अभिजित', praharaEn: 'Madhyahna', praharaHi: 'मध्याह्न', natureEn: 'Auspicious', natureHi: 'अति शुभ' },
  { index: 9, english: 'Rohini', sanskrit: 'Rohiṇī', hindi: 'रोहिणी', praharaEn: 'Madhyahna', praharaHi: 'मध्याह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 10, english: 'Bala', sanskrit: 'Bala', hindi: 'बल', praharaEn: 'Aparahna', praharaHi: 'अपराह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 11, english: 'Vijaya', sanskrit: 'Vijaya', hindi: 'विजय', praharaEn: 'Aparahna', praharaHi: 'अपराह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 12, english: 'Nairrita', sanskrit: 'Nairṛta', hindi: 'नैर्ऋत', praharaEn: 'Aparahna', praharaHi: 'अपराह्न', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
  { index: 13, english: 'Varuna', sanskrit: 'Varuṇa', hindi: 'वरुण', praharaEn: 'Sayahna', praharaHi: 'सायाह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 14, english: 'Aryama', sanskrit: 'Aryamā', hindi: 'अर्यमा', praharaEn: 'Sayahna', praharaHi: 'सायाह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 15, english: 'Bhaga', sanskrit: 'Bhaga', hindi: 'भग', praharaEn: 'Sayahna', praharaHi: 'सायाह्न', natureEn: 'Auspicious', natureHi: 'शुभ' },

  // 15 Nighttime Muhurtas
  { index: 16, english: 'Girisha (Shiva)', sanskrit: 'Girīśa', hindi: 'गिरीश', praharaEn: 'Ratri (Pradosh)', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 17, english: 'Ajapada', sanskrit: 'Ajapāda', hindi: 'अजपाद', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
  { index: 18, english: 'Ahirbudhnya', sanskrit: 'Ahirbudhnya', hindi: 'अहिर्बुध्न्य', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 19, english: 'Pushan (Paitra)', sanskrit: 'Pūṣan', hindi: 'पूषण', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 20, english: 'Ashwini', sanskrit: 'Aśvinī', hindi: 'अश्विनी', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 21, english: 'Yama', sanskrit: 'Yama', hindi: 'यम', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
  { index: 22, english: 'Agni', sanskrit: 'Agni', hindi: 'अग्नि', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Mixed / Fiery', natureHi: 'अग्नि (रात्रि)' },
  { index: 23, english: 'Rakshasa (Vidhatri)', sanskrit: 'Rākṣasa', hindi: 'राक्षस', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
  { index: 24, english: 'Brahma (Nishita)', sanskrit: 'Brāhma', hindi: 'ब्रह्म', praharaEn: 'Nishita', praharaHi: 'निशीथ', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 25, english: 'Saumya (Chandra)', sanskrit: 'Saumya', hindi: 'सौम्य', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 26, english: 'Kamalaja (Aditi)', sanskrit: 'Kamalaja', hindi: 'कमलज', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 27, english: 'Guru (Brihaspati)', sanskrit: 'Guru', hindi: 'गुरु', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 28, english: 'Paushna (Vaikuntha)', sanskrit: 'Vaikuṇṭha', hindi: 'वैकुंठ', praharaEn: 'Ratri', praharaHi: 'रात्रि', natureEn: 'Auspicious', natureHi: 'शुभ' },
  { index: 29, english: 'Samira (Brahma Window)', sanskrit: 'Samīra', hindi: 'समीर', praharaEn: 'Arunodaya', praharaHi: 'अरुणोदय', natureEn: 'Auspicious', natureHi: 'शुभ (ब्राह्म)' },
  { index: 30, english: 'Nirriti', sanskrit: 'Nirṛti', hindi: 'निर्ऋति', praharaEn: 'Arunodaya', praharaHi: 'अरुणोदय', natureEn: 'Inauspicious', natureHi: 'अशुभ' },
];

export function computeDoGhatiMuhurtaAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): DoGhatiReport {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);

  const dayStep = (bounds.sunsetJd - bounds.prevSunriseJd) / 15.0;
  const nightStep = (bounds.nextSunriseJd - bounds.sunsetJd) / 15.0;

  const muhurtas: DoGhatiMuhurtaInterval[] = MUHURTAS_30.map((meta, idx) => {
    const isDay = idx < 15;
    const sJd = isDay
      ? bounds.prevSunriseJd + idx * dayStep
      : bounds.sunsetJd + (idx - 15) * nightStep;
    const eJd = isDay
      ? bounds.prevSunriseJd + (idx + 1) * dayStep
      : bounds.sunsetJd + (idx - 14) * nightStep;

    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();
    const durSec = Math.max(0, (eJd - sJd) * 86400);
    const mins = Math.round(durSec / 60);
    const isCurrent = jdUtc >= sJd && jdUtc < eJd;

    return {
      meta,
      period: isDay ? 'Day' : 'Night',
      periodHi: isDay ? 'दिन' : 'रात्रि',
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      durationSeconds: durSec,
      durationFormatted: `${mins}m`,
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, convention),
      isCurrent,
      remainingSeconds: isCurrent ? Math.max(0, (eJd - jdUtc) * 86400) : null,
    };
  });

  const currIdx = Math.max(0, muhurtas.findIndex((m) => m.isCurrent));
  return {
    muhurtas,
    current: muhurtas[currIdx],
    next: muhurtas[(currIdx + 1) % 30],
  };
}
