/**
 * DG VEDIC ENGINE — Complete Ghati-Pala Time Engine
 *
 * Supports TWO explicit calculation conventions:
 * A. FIXED_TRADITIONAL:
 *    - 1 Ahoratra = 60 Ghati (1 Ghati = 24 min = 1440s)
 *    - 1 Ghati = 60 Pala (1 Pala = 24s)
 *    - 1 Pala = 60 Vipala (1 Vipala = 0.4s)
 *    - 1 Muhurta = 2 Ghati (48 min), 1 Prahara = 7.5 Ghati (3 hr)
 * B. PROPORTIONAL_DINAMANA:
 *    - Daytime (Sunrise to Sunset) = 30 Ghatis (15 Muhurtas, 4 Day Praharas)
 *    - Nighttime (Sunset to Next Sunrise) = 30 Ghatis (15 Muhurtas, 4 Night Praharas)
 *    - 1 Ghati = Dinamana/30 during day, Ratrimana/30 during night.
 *
 * Provides universal bidirectional conversion APIs:
 * - timestampToGhatiPala(date, lat, lon, timeZone, convention)
 * - ghatiPalaToTimestamp(dateStr, ghati, pala, vipala, lat, lon, timeZone, convention)
 */

import { dateToJD, jdToDate } from '../math/julian.ts';
import { computeSunDayEvents, findVedicSolarDayBounds } from '../math/riseSet.ts';
import { formatInTimezone, getLocalMidnightUtc } from '../math/timeScales.ts';

export type GhatiConvention = 'FIXED_TRADITIONAL' | 'PROPORTIONAL_DINAMANA';

export interface GhatiPalaReading {
  convention: GhatiConvention;
  conventionDescription: string;
  isDaytime: boolean;
  classification: 'Day (Divasa)' | 'Night (Ratri)';
  // Current 1-indexed traditional units (1..60 Ghati, 1..60 Pala, 1..60 Vipala)
  currentGhati: number;
  currentPala: number;
  currentVipala: number;
  // 0-indexed elapsed units from local Sunrise (whole day)
  elapsedGhati: number;
  elapsedPala: number;
  elapsedVipala: number;
  totalElapsedGhatisDecimal: number;
  // Remaining units until Next Sunrise (or end of current half in proportional)
  remainingGhati: number;
  remainingPala: number;
  remainingGhatisDecimal: number;
  formattedGhatiPala: string; // e.g. "14 Gh 28 Pa 42 Vi"
  muhurtaIndex: number; // 1..30 (1..15 day, 16..30 night)
  praharaIndex: number; // 1..4 within Day or Night
  praharaLabel: string;
  dinamanaSeconds: number;
  ratrimanaSeconds: number;
  dinamanaGhatis: number; // In fixed units: Dinamana / 1440s; in proportional: always 30.00
  ratrimanaGhatis: number;
  dinamanaFormatted: string;
  ratrimanaFormatted: string;
  sunriseRelativeSeconds: number;
  sunsetRelativeSeconds: number;
  localClockTime: string;
  utcTime: string;
  sunriseLocalTime: string;
  sunsetLocalTime: string;
  nextSunriseLocalTime: string;
}

function fmtHMS(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
}

function decomposeGhatis(totalGhatis: number): {
  ghati: number;
  pala: number;
  vipala: number;
} {
  const clamped = Math.max(0, Math.min(59.999999, totalGhatis));
  const ghati = Math.floor(clamped);
  const remPala = (clamped - ghati) * 60.0;
  const pala = Math.floor(remPala);
  const remVipala = (remPala - pala) * 60.0;
  const vipala = Math.floor(remVipala);
  return { ghati, pala, vipala };
}

/**
 * Universal Timestamp -> Ghati-Pala conversion.
 */
export function timestampToGhatiPala(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): GhatiPalaReading {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);

  const dinamanaSeconds = (bounds.sunsetJd - bounds.prevSunriseJd) * 86400;
  const ratrimanaSeconds = (bounds.nextSunriseJd - bounds.sunsetJd) * 86400;
  const ahoratraSeconds = dinamanaSeconds + ratrimanaSeconds;

  const sunriseRelativeSeconds = (jdUtc - bounds.prevSunriseJd) * 86400;
  const sunsetRelativeSeconds = (jdUtc - bounds.sunsetJd) * 86400;

  let elapsedGhatisDecimal: number;
  let remainingGhatisDecimal: number;
  let dinamanaGhatis: number;
  let ratrimanaGhatis: number;
  let muhurtaIndex: number;
  let praharaIndex: number;

  if (convention === 'FIXED_TRADITIONAL') {
    // 1 Fixed Ghati = 1440s (24 min)
    elapsedGhatisDecimal = sunriseRelativeSeconds / 1440.0;
    const totalAhoratraGhatis = ahoratraSeconds / 1440.0;
    remainingGhatisDecimal = Math.max(0, totalAhoratraGhatis - elapsedGhatisDecimal);
    dinamanaGhatis = dinamanaSeconds / 1440.0;
    ratrimanaGhatis = ratrimanaSeconds / 1440.0;
    muhurtaIndex = Math.min(30, Math.floor(elapsedGhatisDecimal / 2.0) + 1);
    praharaIndex = bounds.isDaytime
      ? Math.min(4, Math.floor(sunriseRelativeSeconds / (dinamanaSeconds / 4)) + 1)
      : Math.min(4, Math.floor(sunsetRelativeSeconds / (ratrimanaSeconds / 4)) + 1);
  } else {
    // Proportional: Daytime = 30 Ghatis, Nighttime = 30 Ghatis
    dinamanaGhatis = 30.0;
    ratrimanaGhatis = 30.0;
    if (bounds.isDaytime) {
      const fracDay = Math.max(0, Math.min(1, sunriseRelativeSeconds / dinamanaSeconds));
      elapsedGhatisDecimal = fracDay * 30.0;
      remainingGhatisDecimal = 60.0 - elapsedGhatisDecimal;
      muhurtaIndex = Math.min(15, Math.floor(fracDay * 15) + 1);
      praharaIndex = Math.min(4, Math.floor(fracDay * 4) + 1);
    } else {
      const fracNight = Math.max(0, Math.min(1, sunsetRelativeSeconds / ratrimanaSeconds));
      elapsedGhatisDecimal = 30.0 + fracNight * 30.0;
      remainingGhatisDecimal = 60.0 - elapsedGhatisDecimal;
      muhurtaIndex = Math.min(30, 15 + Math.floor(fracNight * 15) + 1);
      praharaIndex = Math.min(4, Math.floor(fracNight * 4) + 1);
    }
  }

  const elapsed = decomposeGhatis(elapsedGhatisDecimal);
  const rem = decomposeGhatis(remainingGhatisDecimal);

  const sunriseD = jdToDate(bounds.prevSunriseJd);
  const sunsetD = jdToDate(bounds.sunsetJd);
  const nextSunriseD = jdToDate(bounds.nextSunriseJd);

  const praharaNamesDay = ['1st Prahara (Pratah)', '2nd Prahara (Sangava)', '3rd Prahara (Madhyahna)', '4th Prahara (Aparahna)'];
  const praharaNamesNight = ['1st Night Prahara (Sayahna)', '2nd Night Prahara (Pradosha/Nishita)', '3rd Night Prahara (Nishitha)', '4th Night Prahara (Brahma/Usha)'];

  return {
    convention,
    conventionDescription:
      convention === 'FIXED_TRADITIONAL'
        ? 'Fixed Traditional Units (1 Ghati = 24m, 1 Pala = 24s, 1 Vipala = 0.4s from local Sunrise)'
        : 'Proportional Dinamana/Ratrimana (Daytime = 30 Ghatis, Nighttime = 30 Ghatis scaled to local Sunrise/Sunset)',
    isDaytime: bounds.isDaytime,
    classification: bounds.isDaytime ? 'Day (Divasa)' : 'Night (Ratri)',
    currentGhati: Math.min(60, elapsed.ghati + 1),
    currentPala: Math.min(60, elapsed.pala + 1),
    currentVipala: Math.min(60, elapsed.vipala + 1),
    elapsedGhati: elapsed.ghati,
    elapsedPala: elapsed.pala,
    elapsedVipala: elapsed.vipala,
    totalElapsedGhatisDecimal: elapsedGhatisDecimal,
    remainingGhati: rem.ghati,
    remainingPala: rem.pala,
    remainingGhatisDecimal,
    formattedGhatiPala: `${String(elapsed.ghati).padStart(2, '0')} Gh ${String(elapsed.pala).padStart(2, '0')} Pa ${String(elapsed.vipala).padStart(2, '0')} Vi`,
    muhurtaIndex,
    praharaIndex,
    praharaLabel: bounds.isDaytime
      ? praharaNamesDay[praharaIndex - 1]
      : praharaNamesNight[praharaIndex - 1],
    dinamanaSeconds,
    ratrimanaSeconds,
    dinamanaGhatis,
    ratrimanaGhatis,
    dinamanaFormatted: fmtHMS(dinamanaSeconds),
    ratrimanaFormatted: fmtHMS(ratrimanaSeconds),
    sunriseRelativeSeconds,
    sunsetRelativeSeconds,
    localClockTime: formatInTimezone(date, timeZone, true),
    utcTime: date.toISOString(),
    sunriseLocalTime: formatInTimezone(sunriseD, timeZone, true),
    sunsetLocalTime: formatInTimezone(sunsetD, timeZone, true),
    nextSunriseLocalTime: formatInTimezone(nextSunriseD, timeZone, true),
  };
}

/**
 * Universal Ghati-Pala -> Timestamp conversion for a given calendar date & location.
 */
export function ghatiPalaToTimestamp(
  dateStr: string,
  ghati: number,
  pala: number,
  vipala: number,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): {
  utcIso: string;
  localFormatted: string;
  totalGhatisDecimal: number;
  reading: GhatiPalaReading;
} {
  const totalGhatis = ghati + pala / 60.0 + vipala / 3600.0;
  const sunToday = computeSunDayEvents(dateStr, latitudeDeg, longitudeDeg, timeZone);

  let targetJd: number;
  if (sunToday.sunrise.jdUtc !== null) {
    const midJd = sunToday.sunrise.jdUtc + 0.01;
    const bounds = findVedicSolarDayBounds(midJd, latitudeDeg, longitudeDeg, timeZone);
    if (convention === 'FIXED_TRADITIONAL') {
      targetJd = bounds.prevSunriseJd + (totalGhatis * 1440.0) / 86400.0;
    } else {
      const dinaDays = bounds.sunsetJd - bounds.prevSunriseJd;
      const ratriDays = bounds.nextSunriseJd - bounds.sunsetJd;
      if (totalGhatis <= 30.0) {
        targetJd = bounds.prevSunriseJd + (totalGhatis / 30.0) * dinaDays;
      } else {
        targetJd = bounds.sunsetJd + ((totalGhatis - 30.0) / 30.0) * ratriDays;
      }
    }
  } else {
    const midnight = getLocalMidnightUtc(dateStr, timeZone);
    targetJd = dateToJD(midnight) + (totalGhatis * 1440.0) / 86400.0;
  }

  const targetDate = jdToDate(targetJd);
  return {
    utcIso: targetDate.toISOString(),
    localFormatted: formatInTimezone(targetDate, timeZone, true),
    totalGhatisDecimal: totalGhatis,
    reading: timestampToGhatiPala(targetDate, latitudeDeg, longitudeDeg, timeZone, convention),
  };
}
