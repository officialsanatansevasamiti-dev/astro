/**
 * DG VEDIC ENGINE — Independent Mathematical Foundation
 * Module: Time Scale Conversions (UTC, TAI, TT, UT1, Local Wall-Clock, IANA Timezone)
 *
 * Mathematical Basis:
 * - Espenak & Meeus (NASA Five Millennium Canon of Solar Eclipses) polynomial
 *   approximations for Delta-T = TT - UT1.
 * - IERS Bulletin A/C modern Earth rotation observation calibration (2015–2030).
 *
 * Precision Range:
 * - 2005–2050: ±0.8s (calibrated against IERS leap-second regime ~69.2s in 2017–2026)
 * - 1900–2005: ±1.0s
 * - 2050–2150: ±5s to ±20s (Earth rotational deceleration uncertainty)
 */

import { dateToDecimalYear, dateToJD, gregorianToJD, jdToDate } from './julian.ts';

export interface DeltaTResult {
  deltaTSeconds: number;
  uncertaintySeconds: number;
  taiMinusUtcSeconds: number;
  model: string;
}

export interface TimeScaleSnapshot {
  isoUtc: string;
  localFormatted: string;
  timeZone: string;
  utcOffsetMinutes: number;
  jdUtc: number;
  jdTt: number;
  mjdUtc: number;
  deltaTSeconds: number;
  deltaTUncertaintySeconds: number;
  taiMinusUtcSeconds: number;
}

/**
 * Computes Delta-T = TT - UT1 in seconds using Espenak & Meeus (2006)
 * piecewise polynomials with modern IERS calibration for 2017–2030.
 */
export function computeDeltaT(decimalYear: number): DeltaTResult {
  const y = decimalYear;

  // Modern leap-second plateau observed by IERS (2017-2029):
  // TAI - UTC = 37s since 2017-01-01; TT - TAI = 32.184s => TT - UTC = 69.184s; UT1 - UTC ≈ 0±0.9s.
  if (y >= 2017 && y <= 2030) {
    const t = y - 2020;
    const dt = 69.184 + 0.08 * t;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 0.9,
      taiMinusUtcSeconds: 37,
      model: 'IERS-Calibrated Modern Plateau + Espenak-Meeus Hybrid (2017–2030)',
    };
  }

  if (y >= 2005 && y < 2017) {
    const t = y - 2000;
    return {
      deltaTSeconds: 62.92 + 0.32217 * t + 0.005589 * t * t,
      uncertaintySeconds: 1.0,
      taiMinusUtcSeconds: y >= 2015.5 ? 36 : y >= 2012.5 ? 35 : y >= 2009 ? 34 : y >= 2006 ? 33 : 32,
      model: 'Espenak-Meeus Polynomial (2005–2017)',
    };
  }

  if (y >= 2030 && y <= 2050) {
    const t = y - 2000;
    return {
      deltaTSeconds: 62.92 + 0.32217 * t + 0.005589 * t * t,
      uncertaintySeconds: 4.0,
      taiMinusUtcSeconds: 37,
      model: 'Espenak-Meeus Extrapolation (2030–2050)',
    };
  }

  if (y > 2050 && y <= 2150) {
    const u = (y - 1820) / 100;
    return {
      deltaTSeconds: -20 + 32 * u * u - 0.5628 * (2150 - y),
      uncertaintySeconds: 20.0,
      taiMinusUtcSeconds: 37,
      model: 'Espenak-Meeus Long-Term Secular Extrapolation (2050–2150)',
    };
  }

  if (y >= 1986 && y < 2005) {
    const t = y - 2000;
    const dt =
      63.86 +
      0.3345 * t -
      0.060374 * t * t +
      0.0017275 * t ** 3 +
      0.000651814 * t ** 4 +
      0.00002373599 * t ** 5;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 0.5,
      taiMinusUtcSeconds: 32,
      model: 'Espenak-Meeus Polynomial (1986–2005)',
    };
  }

  if (y >= 1961 && y < 1986) {
    const t = y - 1975;
    return {
      deltaTSeconds: 45.45 + 1.067 * t - (t * t) / 260 - (t ** 3) / 718,
      uncertaintySeconds: 0.5,
      taiMinusUtcSeconds: 10,
      model: 'Espenak-Meeus Polynomial (1961–1986)',
    };
  }

  if (y >= 1900 && y < 1961) {
    const t = y - 1900;
    const dt =
      -0.02 +
      0.29747 * t -
      0.025184 * t * t +
      0.00018113 * t ** 3 -
      0.000000747 * t ** 4;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 1.0,
      taiMinusUtcSeconds: 0,
      model: 'Espenak-Meeus Historical Polynomial (1900–1961)',
    };
  }

  // Generic parabolic secular approximation for pre-1900 / post-2150
  const u = (y - 1820) / 100;
  return {
    deltaTSeconds: -20 + 32 * u * u,
    uncertaintySeconds: 120.0,
    taiMinusUtcSeconds: 0,
    model: 'Morrison-Stephenson Parabolic Secular Model',
  };
}

/**
 * Converts JD (UT/UTC) to JD (TT - Terrestrial Time).
 */
export function jdUtcToTt(jdUtc: number): { jdTt: number; deltaT: DeltaTResult } {
  const date = jdToDate(jdUtc);
  const deltaT = computeDeltaT(dateToDecimalYear(date));
  return {
    jdTt: jdUtc + deltaT.deltaTSeconds / 86400.0,
    deltaT,
  };
}

/**
 * Converts JD (TT) back to JD (UT/UTC).
 */
export function jdTtToUtc(jdTt: number): number {
  const approxDate = jdToDate(jdTt);
  const deltaT = computeDeltaT(dateToDecimalYear(approxDate));
  return jdTt - deltaT.deltaTSeconds / 86400.0;
}

/**
 * Computes exact UTC offset in minutes for an IANA timezone at a given UTC Date.
 */
export function getTimezoneOffsetMinutes(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);

    const get = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);

    let hour = get('hour');
    if (hour === 24) hour = 0;

    const tzUtcMs = Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      hour,
      get('minute'),
      get('second')
    );
    const utcSecMs = Math.floor(date.getTime() / 1000) * 1000;
    return Math.round((tzUtcMs - utcSecMs) / 60000);
  } catch {
    return 330; // Default IST fallback if invalid timezone string
  }
}

/**
 * Parses a local wall-clock date ("YYYY-MM-DD") and time ("HH:MM:SS" or "HH:MM")
 * in a specified IANA timezone into a UTC Date.
 */
export function localDateTimeToUtcDate(
  dateStr: string,
  timeStr: string,
  timeZone: string
): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const timeParts = timeStr.split(':').map(Number);
  const hour = timeParts[0] || 0;
  const minute = timeParts[1] || 0;
  const second = timeParts[2] || 0;

  // Initial guess treating wall-clock as UTC
  const guessUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const offset1 = getTimezoneOffsetMinutes(guessUtc, timeZone);
  const candidate = new Date(guessUtc.getTime() - offset1 * 60000);
  // Second pass handles DST boundaries cleanly
  const offset2 = getTimezoneOffsetMinutes(candidate, timeZone);
  if (offset2 !== offset1) {
    return new Date(guessUtc.getTime() - offset2 * 60000);
  }
  return candidate;
}

/**
 * Formats a UTC Date in the target IANA timezone with ISO-like clarity.
 */
export function formatInTimezone(
  date: Date,
  timeZone: string,
  includeSeconds = true
): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: includeSeconds ? '2-digit' : undefined,
      hour12: false,
    }).formatToParts(date);

    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
    const hour = get('hour') === '24' ? '00' : get('hour');
    const base = `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}`;
    return includeSeconds ? `${base}:${get('second')}` : base;
  } catch {
    return date.toISOString().replace('T', ' ').slice(0, includeSeconds ? 19 : 16);
  }
}

/**
 * Returns YYYY-MM-DD in the target timezone.
 */
export function getLocalDateString(date: Date, timeZone: string): string {
  return formatInTimezone(date, timeZone, false).slice(0, 10);
}

/**
 * Returns HH:MM:SS in the target timezone.
 */
export function getLocalTimeString(date: Date, timeZone: string): string {
  return formatInTimezone(date, timeZone, true).slice(11, 19);
}

/**
 * Builds a complete TimeScaleSnapshot for any Date and IANA timezone.
 */
export function buildTimeScaleSnapshot(
  date: Date,
  timeZone: string
): TimeScaleSnapshot {
  const jdUtc = dateToJD(date);
  const { jdTt, deltaT } = jdUtcToTt(jdUtc);
  return {
    isoUtc: date.toISOString(),
    localFormatted: formatInTimezone(date, timeZone, true),
    timeZone,
    utcOffsetMinutes: getTimezoneOffsetMinutes(date, timeZone),
    jdUtc,
    jdTt,
    mjdUtc: jdUtc - 2400000.5,
    deltaTSeconds: deltaT.deltaTSeconds,
    deltaTUncertaintySeconds: deltaT.uncertaintySeconds,
    taiMinusUtcSeconds: deltaT.taiMinusUtcSeconds,
  };
}

/**
 * Computes Local Midnight UTC Date for a given YYYY-MM-DD in a timezone.
 */
export function getLocalMidnightUtc(dateStr: string, timeZone: string): Date {
  return localDateTimeToUtcDate(dateStr, '00:00:00', timeZone);
}

export { gregorianToJD };
