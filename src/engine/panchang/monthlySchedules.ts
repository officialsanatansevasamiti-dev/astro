/**
 * DG VEDIC ENGINE — Weekly & Monthly Schedules
 *
 * Modules:
 * - Weekly Rahu Kaal (7-day rolling schedule from any start date)
 * - Monthly Panchak Calculator (exact Moon 300°–360° sidereal intervals in any month)
 * - Monthly Bhadra (Vishti Karana) Calculator (exact Bhadra intervals in any month)
 *
 * Every schedule includes BOTH Local Clock timestamps AND Ghati-Pala values.
 */

import { dateToJD, jdToDate, normalizeDeg } from '../math/julian.ts';
import { computeLunarApparentLongitude } from '../math/lunar.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import { findAllGridCrossings, findNextAngleCrossing, findPrevAngleCrossing } from '../math/rootFinding.ts';
import { computeSolarApparentLongitude } from '../math/solar.ts';
import { formatInTimezone, getLocalMidnightUtc, jdUtcToTt, localDateTimeToUtcDate } from '../math/timeScales.ts';
import { getKaranaMetaForHalfTithi, RASHIS } from '../panchang/constants.ts';
import { computeVaarForSunrise } from '../panchang/panchangCore.ts';
import { computePanchak } from '../panchang/specialYogas.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import { tropicalToSidereal, type AyanamshaId } from '../vedic/ayanamsha.ts';

export interface WeeklyRahuKaalEntry {
  date: string;
  vaarEnglish: string;
  vaarHindi: string;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  ghatiSpan: GhatiPalaSpan;
}

export interface MonthlyPanchakEntry {
  startUtcIso: string;
  startLocalFormatted: string;
  startWeekdayEn: string;
  startWeekdayHi: string;
  endUtcIso: string;
  endLocalFormatted: string;
  endWeekdayEn: string;
  endWeekdayHi: string;
  panchakType: string;
  ghatiSpan: GhatiPalaSpan;
}

export interface MonthlyBhadraEntry {
  startUtcIso: string;
  startLocalFormatted: string;
  startWeekdayEn: string;
  startWeekdayHi: string;
  endUtcIso: string;
  endLocalFormatted: string;
  endWeekdayEn: string;
  endWeekdayHi: string;
  bhadraLoka: 'Swarga' | 'Mrityu (Earth)' | 'Patala';
  ghatiSpan: GhatiPalaSpan;
}

export function computeWeeklyRahuKaal(
  startDateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): WeeklyRahuKaalEntry[] {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const baseUtc = Date.UTC(y, m - 1, d, 12, 0, 0);
  const out: WeeklyRahuKaalEntry[] = [];

  for (let i = 0; i < 7; i++) {
    const dt = new Date(baseUtc + i * 86400000);
    const dateStr = dt.toISOString().slice(0, 10);
    const noonUtc = localDateTimeToUtcDate(dateStr, '12:00:00', timeZone);
    const jdUtc = dateToJD(noonUtc);
    const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
    const vaar = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);
    const day8 = (bounds.sunsetJd - bounds.prevSunriseJd) / 8.0;
    const slot = [8, 2, 7, 5, 6, 4, 3][vaar.index] - 1;
    const sJd = bounds.prevSunriseJd + slot * day8;
    const eJd = bounds.prevSunriseJd + (slot + 1) * day8;
    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();

    out.push({
      date: dateStr,
      vaarEnglish: vaar.english,
      vaarHindi: vaar.hindi,
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, convention),
    });
  }
  return out;
}

function moonSiderealAtJd(jdUtc: number, ayanamshaId: AyanamshaId): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  return tropicalToSidereal(computeLunarApparentLongitude(jdTt), jdTt, ayanamshaId);
}

/**
 * Finds all Panchak windows (Moon sidereal longitude 300°..360°) in a calendar month.
 */
export function computeMonthlyPanchak(
  year: number,
  month: number,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): MonthlyPanchakEntry[] {
  const firstStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const startJd = dateToJD(getLocalMidnightUtc(firstStr, timeZone));
  const endJd = startJd + daysInMonth;

  const moonFn = (jd: number) => moonSiderealAtJd(jd, ayanamshaId);
  const results: MonthlyPanchakEntry[] = [];

  // Check if month starts inside Panchak (300..360)
  const startsInPanchak = moonFn(startJd) >= 300.0;
  const entries: Array<{ sJd: number; eJd: number }> = [];

  if (startsInPanchak) {
    const sJd = findPrevAngleCrossing(moonFn, 300.0, startJd, 6.0, 0.1, 1e-6);
    const eJd = findNextAngleCrossing(moonFn, 0.0, startJd, 6.0, 0.1, 1e-6);
    if (sJd !== null && eJd !== null) entries.push({ sJd, eJd });
  }

  let cursor = startsInPanchak && entries.length > 0 ? entries[0].eJd + 0.5 : startJd;
  while (cursor < endJd) {
    const sJd = findNextAngleCrossing(moonFn, 300.0, cursor, endJd - cursor + 0.1, 0.1, 1e-6);
    if (sJd === null || sJd >= endJd) break;
    const eJd = findNextAngleCrossing(moonFn, 0.0, sJd + 0.2, 6.5, 0.1, 1e-6);
    if (eJd !== null) {
      entries.push({ sJd, eJd });
      cursor = eJd + 0.5;
    } else {
      break;
    }
  }

  for (const item of entries) {
    const sD = jdToDate(item.sJd);
    const eD = jdToDate(item.eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();
    const sBounds = findVedicSolarDayBounds(item.sJd, latitudeDeg, longitudeDeg, timeZone);
    const eBounds = findVedicSolarDayBounds(item.eJd, latitudeDeg, longitudeDeg, timeZone);
    const sVaar = computeVaarForSunrise(sBounds.prevSunriseJd, timeZone);
    const eVaar = computeVaarForSunrise(eBounds.prevSunriseJd, timeZone);
    const pInfo = computePanchak(310, sVaar.index);

    results.push({
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      startWeekdayEn: sVaar.english,
      startWeekdayHi: sVaar.hindi,
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      endWeekdayEn: eVaar.english,
      endWeekdayHi: eVaar.hindi,
      panchakType: pInfo.type || 'Panchak',
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, convention),
    });
  }

  return results;
}

/**
 * Finds all Bhadra (Vishti Karana) intervals occurring in a calendar month.
 */
export function computeMonthlyBhadra(
  year: number,
  month: number,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): MonthlyBhadraEntry[] {
  const firstStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const startJd = dateToJD(getLocalMidnightUtc(firstStr, timeZone));
  const endJd = startJd + daysInMonth;

  const tithiFn = (jd: number) => {
    const { jdTt } = jdUtcToTt(jd);
    return normalizeDeg(computeLunarApparentLongitude(jdTt) - computeSolarApparentLongitude(jdTt));
  };

  const crossings = findAllGridCrossings(tithiFn, 6.0, 60, startJd, endJd, 1 / 24);
  const results: MonthlyBhadraEntry[] = [];

  for (let i = 0; i < crossings.length; i++) {
    const c = crossings[i];
    const enteredMeta = getKaranaMetaForHalfTithi(c.toIndex);
    if (!enteredMeta.isBhadra) continue;

    const sJd = c.jd;
    const nextCross = crossings[i + 1];
    const eJd =
      nextCross?.jd ??
      findNextAngleCrossing(tithiFn, ((c.toIndex + 1) % 60) * 6.0, sJd + 0.01, 1.0, 0.04, 1e-6);
    if (eJd === null) continue;

    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();

    const sBounds = findVedicSolarDayBounds(sJd, latitudeDeg, longitudeDeg, timeZone);
    const eBounds = findVedicSolarDayBounds(eJd, latitudeDeg, longitudeDeg, timeZone);
    const sVaar = computeVaarForSunrise(sBounds.prevSunriseJd, timeZone);
    const eVaar = computeVaarForSunrise(eBounds.prevSunriseJd, timeZone);

    const moonSid = moonSiderealAtJd(0.5 * (sJd + eJd), ayanamshaId);
    const rashiNum = RASHIS[Math.floor(moonSid / 30.0) % 12].number;
    const bhadraLoka: MonthlyBhadraEntry['bhadraLoka'] = [4, 5, 11, 12].includes(rashiNum)
      ? 'Mrityu (Earth)'
      : [1, 2, 3, 8].includes(rashiNum)
      ? 'Swarga'
      : 'Patala';

    results.push({
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      startWeekdayEn: sVaar.english,
      startWeekdayHi: sVaar.hindi,
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      endWeekdayEn: eVaar.english,
      endWeekdayHi: eVaar.hindi,
      bhadraLoka,
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, convention),
    });
  }

  return results;
}
