/**
 * DG VEDIC ENGINE — Lagna (Ascendant) Engine
 * Module: True Astronomical Sidereal Ascendant & Non-Uniform Transition Intervals
 *
 * Mathematical Basis:
 * - Meeus Eq. 14.1 / Spherical Horizon-Ecliptic Intersection:
 *     tan(λ_asc) = cos(θ) / -(sin(θ) * cos(ε) + tan(φ) * sin(ε))
 *   where θ = Local Apparent Sidereal Time (LAST), ε = True Obliquity of Ecliptic,
 *   φ = Observer Geodetic Latitude.
 * - Sidereal Lagna = normalizeDeg(λ_asc_tropical - Ayanamsha(jdTt)).
 * - Uses Brent root-finding for exact Lagna sign transitions (never equal 2-hour splits!).
 */

import { computeEarthRotation, localSiderealTimeDeg } from '../math/earthRotation.ts';
import {
  DEG_TO_RAD,
  RAD_TO_DEG,
  dateToJD,
  degToDMS,
  jdToDate,
  normalizeDeg,
} from '../math/julian.ts';
import { computeSunDayEvents } from '../math/riseSet.ts';
import {
  findAllGridCrossings,
  findNextAngleCrossing,
  findPrevAngleCrossing,
} from '../math/rootFinding.ts';
import {
  formatInTimezone,
  getLocalMidnightUtc,
  jdUtcToTt,
  localDateTimeToUtcDate,
} from '../math/timeScales.ts';
import { NAKSHATRAS, RASHIS, type NakshatraMeta, type RashiMeta } from '../panchang/constants.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import { tropicalToSidereal, type AyanamshaId } from './ayanamsha.ts';

export interface LagnaSnapshot {
  tropicalAscendantDeg: number;
  siderealAscendantDeg: number;
  siderealAscendantDms: string;
  currentRashi: RashiMeta;
  degreeInRashi: number;
  degreeInRashiDms: string;
  nakshatra: NakshatraMeta;
  pada: number;
  padaSyllable: string;
  previousRashi: RashiMeta;
  nextRashi: RashiMeta;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  completionPercent: number;
  ghatiSpan: GhatiPalaSpan;
}

export interface LagnaInterval {
  rashi: RashiMeta;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  durationFormatted: string;
  ghatiSpan: GhatiPalaSpan;
  isActiveAtReference?: boolean;
}

export interface SunriseLagnaSummary {
  sunriseUtcIso: string | null;
  sunriseLocalFormatted: string;
  rashi: RashiMeta;
  siderealAscendantDeg: number;
  siderealAscendantDms: string;
  degreeInRashiDms: string;
  nakshatra: NakshatraMeta;
  pada: number;
}

/**
 * Computes Tropical Ascendant (degrees [0, 360)) at jdUtc for observer (lat, lon).
 */
export function computeTropicalAscendantDeg(
  jdUtc: number,
  latitudeDeg: number,
  longitudeDeg: number
): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const theta = localSiderealTimeDeg(jdUtc, jdTt, longitudeDeg) * DEG_TO_RAD;
  const eps = rot.trueObliquityDeg * DEG_TO_RAD;
  const safeLat = Math.max(-89.5, Math.min(89.5, latitudeDeg));
  const phi = safeLat * DEG_TO_RAD;

  const y = Math.cos(theta);
  const x = -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  return normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
}

/**
 * Computes Sidereal Ascendant (Lagna) longitude in degrees [0, 360).
 */
export function computeSiderealAscendantDeg(
  jdUtc: number,
  latitudeDeg: number,
  longitudeDeg: number,
  ayanamshaId: AyanamshaId = 'LAHIRI'
): number {
  const trop = computeTropicalAscendantDeg(jdUtc, latitudeDeg, longitudeDeg);
  const { jdTt } = jdUtcToTt(jdUtc);
  return tropicalToSidereal(trop, jdTt, ayanamshaId);
}

/**
 * Computes complete Lagna state at an arbitrary moment `date`.
 */
export function computeLagnaAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): LagnaSnapshot {
  const jdUtc = dateToJD(date);
  const tropAsc = computeTropicalAscendantDeg(jdUtc, latitudeDeg, longitudeDeg);
  const { jdTt } = jdUtcToTt(jdUtc);
  const sidAsc = tropicalToSidereal(tropAsc, jdTt, ayanamshaId);

  const rashiIdx = Math.floor(sidAsc / 30.0) % 12;
  const degInRashi = sidAsc - rashiIdx * 30.0;
  const nakSpan = 360.0 / 27.0;
  const nakIdx = Math.floor(sidAsc / nakSpan) % 27;
  const padaIdx = Math.floor((sidAsc - nakIdx * nakSpan) / (nakSpan / 4.0)) % 4;

  const lagnaFn = (jd: number) =>
    computeSiderealAscendantDeg(jd, latitudeDeg, longitudeDeg, ayanamshaId);

  const startBoundaryDeg = rashiIdx * 30.0;
  const endBoundaryDeg = ((rashiIdx + 1) % 12) * 30.0;

  const startJd =
    findPrevAngleCrossing(lagnaFn, startBoundaryDeg, jdUtc, 0.35, 0.01, 1e-7) ??
    jdUtc - 1 / 12;
  const endJd =
    findNextAngleCrossing(lagnaFn, endBoundaryDeg, jdUtc, 0.35, 0.01, 1e-7) ??
    jdUtc + 1 / 12;

  const startDate = jdToDate(startJd);
  const endDate = jdToDate(endJd);
  const startIso = startDate.toISOString();
  const endIso = endDate.toISOString();
  const durationSeconds = Math.max(1, (endJd - startJd) * 86400);
  const elapsedSeconds = Math.max(0, (jdUtc - startJd) * 86400);
  const remainingSeconds = Math.max(0, (endJd - jdUtc) * 86400);

  return {
    tropicalAscendantDeg: tropAsc,
    siderealAscendantDeg: sidAsc,
    siderealAscendantDms: degToDMS(sidAsc, true).formatted,
    currentRashi: RASHIS[rashiIdx],
    degreeInRashi: degInRashi,
    degreeInRashiDms: degToDMS(degInRashi, true).formatted,
    nakshatra: NAKSHATRAS[nakIdx],
    pada: padaIdx + 1,
    padaSyllable: NAKSHATRAS[nakIdx].padas[padaIdx],
    previousRashi: RASHIS[(rashiIdx + 11) % 12],
    nextRashi: RASHIS[(rashiIdx + 1) % 12],
    startUtcIso: startIso,
    startLocalFormatted: formatInTimezone(startDate, timeZone, true),
    endUtcIso: endIso,
    endLocalFormatted: formatInTimezone(endDate, timeZone, true),
    durationSeconds,
    elapsedSeconds,
    remainingSeconds,
    completionPercent: Math.min(100, Math.max(0, (elapsedSeconds / durationSeconds) * 100)),
    ghatiSpan: computeGhatiPalaSpan(startIso, endIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
  };
}

/**
 * Computes the Sunrise Lagna ("सूर्योदय के समय लग्न") for a given local date.
 */
export function computeSunriseLagna(
  dateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI'
): SunriseLagnaSummary {
  const sunEvents = computeSunDayEvents(dateStr, latitudeDeg, longitudeDeg, timeZone);
  const sunriseDate = sunEvents.sunrise.utcIso
    ? new Date(sunEvents.sunrise.utcIso)
    : localDateTimeToUtcDate(dateStr, '06:00:00', timeZone);

  const jdUtc = dateToJD(sunriseDate);
  const sidAsc = computeSiderealAscendantDeg(jdUtc, latitudeDeg, longitudeDeg, ayanamshaId);
  const rashiIdx = Math.floor(sidAsc / 30.0) % 12;
  const degInRashi = sidAsc - rashiIdx * 30.0;
  const nakSpan = 360.0 / 27.0;
  const nakIdx = Math.floor(sidAsc / nakSpan) % 27;
  const padaIdx = Math.floor((sidAsc - nakIdx * nakSpan) / (nakSpan / 4.0)) % 4;

  return {
    sunriseUtcIso: sunEvents.sunrise.utcIso,
    sunriseLocalFormatted:
      sunEvents.sunrise.localFormatted ?? formatInTimezone(sunriseDate, timeZone, true),
    rashi: RASHIS[rashiIdx],
    siderealAscendantDeg: sidAsc,
    siderealAscendantDms: degToDMS(sidAsc, true).formatted,
    degreeInRashiDms: degToDMS(degInRashi, true).formatted,
    nakshatra: NAKSHATRAS[nakIdx],
    pada: padaIdx + 1,
  };
}

/**
 * Computes all chronological Sidereal Lagna intervals covering a 24-hour local date.
 */
export function computeDailyLagnaIntervals(
  dateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  referenceDate?: Date,
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): LagnaInterval[] {
  const midnight = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnight);
  const endJd = startJd + 1.0;

  const lagnaFn = (jd: number) =>
    computeSiderealAscendantDeg(jd, latitudeDeg, longitudeDeg, ayanamshaId);

  const crossings = findAllGridCrossings(lagnaFn, 30.0, 12, startJd, endJd, 1 / 72);
  const refJd = referenceDate ? dateToJD(referenceDate) : null;

  const intervals: LagnaInterval[] = [];
  let cursorJd = startJd;

  const pushSeg = (sJd: number, eJd: number, rashiIdx: number) => {
    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const sIso = sD.toISOString();
    const eIso = eD.toISOString();
    const dur = Math.max(0, (eJd - sJd) * 86400);
    const mins = Math.round(dur / 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    intervals.push({
      rashi: RASHIS[((rashiIdx % 12) + 12) % 12],
      startUtcIso: sIso,
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eIso,
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      durationSeconds: dur,
      durationFormatted: `${h}h ${String(m).padStart(2, '0')}m`,
      ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
      isActiveAtReference: refJd !== null ? refJd >= sJd && refJd < eJd : undefined,
    });
  };

  for (const c of crossings) {
    if (c.jd > cursorJd) {
      pushSeg(cursorJd, c.jd, c.fromIndex);
      cursorJd = c.jd;
    }
  }
  if (cursorJd < endJd) {
    const midLon = lagnaFn(0.5 * (cursorJd + endJd));
    pushSeg(cursorJd, endJd, Math.floor(midLon / 30.0) % 12);
  }

  return intervals;
}
