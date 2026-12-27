/**
 * DG VEDIC ENGINE — Choghadiya Engine
 * Module: Dynamic Astronomical Day (8 segments) & Night (8 segments) Choghadiya
 *
 * Traditional Basis:
 * - Divides actual local Dinamana (Sunrise -> Sunset) into 8 equal segments
 *   and Ratrimana (Sunset -> Next Sunrise) into 8 equal segments.
 * - Never uses hardcoded fixed clock timetables.
 */

import { dateToJD, jdToDate } from '../math/julian.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import { formatInTimezone } from '../math/timeScales.ts';
import { computeVaarForSunrise } from '../panchang/panchangCore.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';

export type ChoghadiyaName =
  | 'Amrit'
  | 'Shubh'
  | 'Labh'
  | 'Chal'
  | 'Rog'
  | 'Kaal'
  | 'Udveg';

export type ChoghadiyaClass = 'Auspicious' | 'Neutral' | 'Inauspicious';

export interface ChoghadiyaMeta {
  name: ChoghadiyaName;
  sanskrit: string;
  hindi: string;
  lord: string;
  classification: ChoghadiyaClass;
}

export interface ChoghadiyaInterval {
  index: number; // 1..8
  period: 'Day' | 'Night';
  meta: ChoghadiyaMeta;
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

export interface ChoghadiyaReport {
  vaarEnglish: string;
  day: ChoghadiyaInterval[];
  night: ChoghadiyaInterval[];
  current: ChoghadiyaInterval;
  next: ChoghadiyaInterval;
}

const CHOGHADIYA_META: Record<ChoghadiyaName, ChoghadiyaMeta> = {
  Amrit: { name: 'Amrit', sanskrit: 'Amṛta', hindi: 'अमृत', lord: 'Chandra', classification: 'Auspicious' },
  Shubh: { name: 'Shubh', sanskrit: 'Śubha', hindi: 'शुभ', lord: 'Guru', classification: 'Auspicious' },
  Labh: { name: 'Labh', sanskrit: 'Lābha', hindi: 'लाभ', lord: 'Budha', classification: 'Auspicious' },
  Chal: { name: 'Chal', sanskrit: 'Cala', hindi: 'चल', lord: 'Shukra', classification: 'Neutral' },
  Rog: { name: 'Rog', sanskrit: 'Roga', hindi: 'रोग', lord: 'Mangal', classification: 'Inauspicious' },
  Kaal: { name: 'Kaal', sanskrit: 'Kāla', hindi: 'काल', lord: 'Shani', classification: 'Inauspicious' },
  Udveg: { name: 'Udveg', sanskrit: 'Udvega', hindi: 'उद्वेग', lord: 'Surya', classification: 'Inauspicious' },
};

// Traditional sequence by weekday index (0=Sun..6=Sat)
const DAY_SEQUENCE_BY_VAAR: readonly (readonly ChoghadiyaName[])[] = [
  ['Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg'], // Sunday
  ['Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Chal', 'Labh', 'Amrit'], // Monday
  ['Rog', 'Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'], // Tuesday
  ['Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Chal', 'Labh'], // Wednesday
  ['Shubh', 'Rog', 'Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh'], // Thursday
  ['Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Chal'], // Friday
  ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal'], // Saturday
];

const NIGHT_SEQUENCE_BY_VAAR: readonly (readonly ChoghadiyaName[])[] = [
  ['Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh'], // Sunday
  ['Chal', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Chal'], // Monday
  ['Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal'], // Tuesday
  ['Udveg', 'Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal', 'Labh', 'Udveg'], // Wednesday
  ['Amrit', 'Chal', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit'], // Thursday
  ['Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Chal', 'Rog'], // Friday
  ['Labh', 'Udveg', 'Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal', 'Labh'], // Saturday
];

function fmtDur(seconds: number): string {
  const m = Math.round(seconds / 60);
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h}h ${String(min).padStart(2, '0')}m` : `${min}m`;
}

/**
 * Computes Day & Night Choghadiya for the Vedic solar day containing `date`.
 */
export function computeChoghadiyaAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): ChoghadiyaReport {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const vaar = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);

  const dayStep = (bounds.sunsetJd - bounds.prevSunriseJd) / 8.0;
  const nightStep = (bounds.nextSunriseJd - bounds.sunsetJd) / 8.0;

  const dayNames = DAY_SEQUENCE_BY_VAAR[vaar.index];
  const nightNames = NIGHT_SEQUENCE_BY_VAAR[vaar.index];

  const buildSegments = (
    names: readonly ChoghadiyaName[],
    baseJd: number,
    stepJd: number,
    period: 'Day' | 'Night'
  ): ChoghadiyaInterval[] =>
    names.map((name, i) => {
      const sJd = baseJd + i * stepJd;
      const eJd = baseJd + (i + 1) * stepJd;
      const sD = jdToDate(sJd);
      const eD = jdToDate(eJd);
      const sIso = sD.toISOString();
      const eIso = eD.toISOString();
      const isCurrent = jdUtc >= sJd && jdUtc < eJd;
      const durSec = (eJd - sJd) * 86400;
      return {
        index: i + 1,
        period,
        meta: CHOGHADIYA_META[name],
        startUtcIso: sIso,
        startLocalFormatted: formatInTimezone(sD, timeZone, true),
        endUtcIso: eIso,
        endLocalFormatted: formatInTimezone(eD, timeZone, true),
        durationSeconds: durSec,
        durationFormatted: fmtDur(durSec),
        ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
        isCurrent,
        remainingSeconds: isCurrent ? Math.max(0, (eJd - jdUtc) * 86400) : null,
      };
    });

  const day = buildSegments(dayNames, bounds.prevSunriseJd, dayStep, 'Day');
  const night = buildSegments(nightNames, bounds.sunsetJd, nightStep, 'Night');
  const all = [...day, ...night];
  const currIdx = Math.max(0, all.findIndex((c) => c.isCurrent));
  const current = all[currIdx];
  const next = all[(currIdx + 1) % all.length];

  return {
    vaarEnglish: vaar.english,
    day,
    night,
    current,
    next,
  };
}
