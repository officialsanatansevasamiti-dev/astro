/**
 * DG VEDIC ENGINE — Independent Mathematical Foundation
 * Module: Julian Day, Julian Centuries & Angle Utilities
 *
 * Mathematical Basis:
 * - Jean Meeus, "Astronomical Algorithms", 2nd Ed., Ch. 7 (Julian Day).
 * - IAU SOFA / Explanatory Supplement to the Astronomical Almanac (J2000.0 epoch).
 *
 * Precision Range:
 * - Exact calendar conversion for all Gregorian dates (1582-10-15 onwards) and
 *   proleptic Julian/Gregorian dates to double-precision floating point (~0.1 ms).
 */

export const J2000_JD = 2451545.0;
export const MJD_OFFSET = 2400000.5;
export const DAYS_PER_JULIAN_CENTURY = 36525.0;
export const DAYS_PER_JULIAN_MILLENNIUM = 365250.0;
export const MS_PER_DAY = 86400000.0;
export const DEG_TO_RAD = Math.PI / 180.0;
export const RAD_TO_DEG = 180.0 / Math.PI;
export const ARCSEC_TO_DEG = 1.0 / 3600.0;

export interface DMS {
  sign: 1 | -1;
  degrees: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

/**
 * Normalizes an angle in degrees to [0, 360).
 */
export function normalizeDeg(deg: number): number {
  const r = deg % 360.0;
  return r < 0 ? r + 360.0 : r;
}

/**
 * Normalizes an angle difference in degrees to [-180, +180).
 */
export function normalizeSignedDeg(deg: number): number {
  const r = normalizeDeg(deg + 180.0) - 180.0;
  return r;
}

/**
 * Converts decimal degrees into Degrees, Minutes, Seconds.
 */
export function degToDMS(deg: number, isUnsigned = true): DMS {
  const sign: 1 | -1 = deg < 0 && !isUnsigned ? -1 : 1;
  const abs = isUnsigned ? normalizeDeg(deg) : Math.abs(deg);
  let d = Math.floor(abs);
  const minFloat = (abs - d) * 60.0;
  let m = Math.floor(minFloat);
  let s = (minFloat - m) * 60.0;

  if (s >= 59.995) {
    s = 0;
    m += 1;
  }
  if (m >= 60) {
    m = 0;
    d += 1;
  }
  const prefix = sign < 0 ? '-' : '';
  const formatted = `${prefix}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${s.toFixed(2).padStart(5, '0')}"`;
  return { sign, degrees: d, minutes: m, seconds: s, formatted };
}

/**
 * Computes Julian Day (JD) from calendar date/time in UT/UTC.
 * Follows Meeus Ch. 7 algorithm with automatic Gregorian reform switch (1582-10-15).
 */
export function gregorianToJD(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0
): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }

  const dayFraction =
    (hour + (minute + (second + millisecond / 1000.0) / 60.0) / 60.0) / 24.0;
  const d = day + dayFraction;

  const isGregorian =
    year > 1582 ||
    (year === 1582 && (month > 10 || (month === 10 && day >= 15)));

  let b = 0;
  if (isGregorian) {
    const a = Math.floor(y / 100);
    b = 2 - a + Math.floor(a / 4);
  }

  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    b -
    1524.5
  );
}

/**
 * Converts a JavaScript Date (UTC instant) to Julian Day (JD UT/UTC).
 */
export function dateToJD(date: Date): number {
  return (
    gregorianToJD(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      date.getUTCDate(),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds()
    )
  );
}

/**
 * Converts a Julian Day (JD UT/UTC) back to a JavaScript Date.
 * Follows Meeus Ch. 7 inverse algorithm.
 */
export function jdToDate(jd: number): Date {
  const jdPlus = jd + 0.5;
  const z = Math.floor(jdPlus);
  const f = jdPlus - z;

  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }

  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);

  const dayExact = b - d - Math.floor(30.6001 * e) + f;
  const dayInt = Math.floor(dayExact);
  const fracDay = dayExact - dayInt;

  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;

  const totalMs = Math.round(fracDay * MS_PER_DAY);
  const ms = ((totalMs % 1000) + 1000) % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const second = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const minute = totalMin % 60;
  const hour = Math.floor(totalMin / 60);

  return new Date(Date.UTC(year, month - 1, dayInt, hour, minute, second, ms));
}

/**
 * Julian Centuries (T) elapsed since J2000.0 (2000-01-01 12:00:00 TT/UT).
 */
export function julianCenturies(jd: number): number {
  return (jd - J2000_JD) / DAYS_PER_JULIAN_CENTURY;
}

/**
 * Julian Millennia (tau) elapsed since J2000.0.
 */
export function julianMillennia(jd: number): number {
  return (jd - J2000_JD) / DAYS_PER_JULIAN_MILLENNIUM;
}

/**
 * Modified Julian Day (MJD).
 */
export function modifiedJD(jd: number): number {
  return jd - MJD_OFFSET;
}

/**
 * Decimal Gregorian year from a Date (for Delta-T polynomials).
 */
export function dateToDecimalYear(date: Date): number {
  const y = date.getUTCFullYear();
  const start = Date.UTC(y, 0, 1, 0, 0, 0, 0);
  const end = Date.UTC(y + 1, 0, 1, 0, 0, 0, 0);
  return y + (date.getTime() - start) / (end - start);
}
