/**
 * DG VEDIC ENGINE — Ghati-Pala Span Formatting Utility
 *
 * Converts any arbitrary UTC timestamp or interval [startUtcIso, endUtcIso] into
 * exact Vedic Ghati-Pala-Vipala relative to the enclosing Vedic solar day (Sunrise -> Next Sunrise),
 * supporting both Proportional (30/30) and Fixed (24m) conventions.
 */

import { dateToJD } from '../math/julian.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';

export interface GhatiPalaPoint {
  ghati: number;
  pala: number;
  vipala: number;
  decimalGhatis: number;
  formattedEn: string;
  formattedHi: string;
}

export interface GhatiPalaSpan {
  start: GhatiPalaPoint;
  end: GhatiPalaPoint;
  durationGhatisDecimal: number;
  durationFormattedEn: string;
  durationFormattedHi: string;
}

function decompose(decimalGhatis: number): GhatiPalaPoint {
  const safe = ((decimalGhatis % 60) + 60) % 60;
  let g = Math.floor(safe);
  const pFloat = (safe - g) * 60.0;
  let p = Math.floor(pFloat);
  let v = Math.round((pFloat - p) * 60.0);
  if (v >= 60) {
    v = 0;
    p += 1;
  }
  if (p >= 60) {
    p = 0;
    g = (g + 1) % 60;
  }
  return {
    ghati: g,
    pala: p,
    vipala: v,
    decimalGhatis: safe,
    formattedEn: `${String(g).padStart(2, '0')} Gh ${String(p).padStart(2, '0')} Pa`,
    formattedHi: `${String(g).padStart(2, '0')} घटी ${String(p).padStart(2, '0')} पल`,
  };
}

export function formatDurationInGhatiPala(durationSeconds: number, convention: GhatiConvention, dayLengthSec = 43200): {
  decimalGhatis: number;
  formattedEn: string;
  formattedHi: string;
} {
  // For duration display, Fixed 1 Ghati = 1440s; Proportional averages 1440s across 24h or scales to Dinamana
  const secPerGhati =
    convention === 'FIXED_TRADITIONAL' ? 1440.0 : (dayLengthSec > 0 ? dayLengthSec / 30.0 : 1440.0);
  const dec = Math.max(0, durationSeconds / secPerGhati);
  let g = Math.floor(dec);
  let p = Math.round((dec - g) * 60.0);
  if (p >= 60) {
    p = 0;
    g += 1;
  }
  return {
    decimalGhatis: dec,
    formattedEn: `${g} Gh ${String(p).padStart(2, '0')} Pa`,
    formattedHi: `${g} घटी ${String(p).padStart(2, '0')} पल`,
  };
}

/**
 * Computes exact Ghati-Pala point for any UTC instant at (lat, lon, tz).
 */
export function timestampToGhatiPalaPoint(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): GhatiPalaPoint {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);

  if (convention === 'FIXED_TRADITIONAL') {
    const elapsedGhatis = ((jdUtc - bounds.prevSunriseJd) * 86400) / 1440.0;
    return decompose(elapsedGhatis);
  }

  if (jdUtc < bounds.sunsetJd) {
    const dina = Math.max(1e-6, bounds.sunsetJd - bounds.prevSunriseJd);
    return decompose(((jdUtc - bounds.prevSunriseJd) / dina) * 30.0);
  }
  const ratri = Math.max(1e-6, bounds.nextSunriseJd - bounds.sunsetJd);
  return decompose(30.0 + ((jdUtc - bounds.sunsetJd) / ratri) * 30.0);
}

/**
 * Computes Start, End, and Duration in Ghati-Pala for any [startUtcIso, endUtcIso] interval.
 */
export function computeGhatiPalaSpan(
  startUtcIso: string,
  endUtcIso: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  convention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): GhatiPalaSpan {
  const sDate = new Date(startUtcIso);
  const eDate = new Date(endUtcIso);
  const start = timestampToGhatiPalaPoint(sDate, latitudeDeg, longitudeDeg, timeZone, convention);
  const end = timestampToGhatiPalaPoint(eDate, latitudeDeg, longitudeDeg, timeZone, convention);
  const durSeconds = Math.max(0, (eDate.getTime() - sDate.getTime()) / 1000.0);
  const dur = formatDurationInGhatiPala(durSeconds, convention);

  return {
    start,
    end,
    durationGhatisDecimal: dur.decimalGhatis,
    durationFormattedEn: dur.formattedEn,
    durationFormattedHi: dur.formattedHi,
  };
}
