/**
 * DG VEDIC ENGINE — Independent Astronomical Ephemeris
 * Module: Solar, Lunar & Planetary Horizon Events (Rise, Set, Transit & Twilights)
 *
 * Mathematical Basis:
 * - Direct altitude-root-finding over local solar day [00:00, 24:00] using
 *   exact ecliptic -> equatorial -> horizontal coordinates.
 * - Sunrise/Sunset target geometric altitude: h0 = -0.833333° (-50 arcmin: 34' refraction + 16' semidiameter).
 * - Civil / Nautical / Astronomical twilight targets: -6°, -12°, -18°.
 * - Moonrise/Moonset target geometric altitude: h0 = 0.7275 * pi - 0.566667° (parallax + refraction).
 * - Planetary rise/set geometric altitude: h0 = -0.566667° (-34' standard horizon refraction).
 *
 * Edge-Case Compliance:
 * - Properly handles dates with NO rise or NO set (e.g. Moon's 24h50m cycle or Arctic Circle).
 * - Properly distinguishes midnight-crossing events.
 */

import { eclipticToEquatorial, equatorialToHorizontal } from './coordinates.ts';
import { computeEarthRotation, localSiderealTimeDeg } from './earthRotation.ts';
import { dateToJD, jdToDate } from './julian.ts';
import { computeLunarPosition } from './lunar.ts';
import { computePlanetPosition, type PlanetKey } from './planets.ts';
import { findRootBrent } from './rootFinding.ts';
import { computeSolarPosition } from './solar.ts';
import {
  formatInTimezone,
  getLocalMidnightUtc,
  jdUtcToTt,
} from './timeScales.ts';

export type HorizonEventStatus = 'normal' | 'always_above' | 'always_below' | 'no_event_today';

export interface RiseSetMoment {
  status: HorizonEventStatus;
  utcIso: string | null;
  localFormatted: string | null;
  jdUtc: number | null;
  azimuthDeg: number | null;
}

export interface SunDayEvents {
  date: string;
  timeZone: string;
  latitudeDeg: number;
  longitudeDeg: number;
  sunrise: RiseSetMoment;
  sunset: RiseSetMoment;
  solarNoon: RiseSetMoment & { maxAltitudeDeg: number };
  solarMidnight: RiseSetMoment & { minAltitudeDeg: number };
  civilDawn: RiseSetMoment;
  civilDusk: RiseSetMoment;
  nauticalDawn: RiseSetMoment;
  nauticalDusk: RiseSetMoment;
  astronomicalDawn: RiseSetMoment;
  astronomicalDusk: RiseSetMoment;
  dayLengthSeconds: number | null;
  nightLengthSeconds: number | null;
  dayLengthFormatted: string;
  nightLengthFormatted: string;
}

export interface MoonDayEvents {
  date: string;
  timeZone: string;
  moonrise: RiseSetMoment;
  moonset: RiseSetMoment;
  lunarTransit: RiseSetMoment & { maxAltitudeDeg: number };
}

function formatDurationHMS(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '—';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function sunHorizontalAt(jdUtc: number, latDeg: number, lonDeg: number) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sun = computeSolarPosition(jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(sun.apparentLongitudeDeg, sun.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  return equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
}

function moonHorizontalAt(jdUtc: number, latDeg: number, lonDeg: number) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const moon = computeLunarPosition(jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(moon.apparentLongitudeDeg, moon.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  const hz = equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
  // Target geometric altitude for upper-limb Moon at horizon: 0.7275 * parallax - 34'
  const targetAltDeg = 0.7275 * moon.horizontalParallaxDeg - 34.0 / 60.0;
  return { ...hz, targetAltDeg };
}

function planetHorizontalAt(key: PlanetKey, jdUtc: number, latDeg: number, lonDeg: number) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const pl = computePlanetPosition(key, jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(pl.apparentLongitudeDeg, pl.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  return equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
}

/**
 * Finds rise or set crossing of (alt(jd) - targetAlt) within [startJd, endJd].
 */
function findHorizonCrossingInWindow(
  altFn: (jd: number) => { altitudeDeg: number; azimuthDeg: number; targetAlt?: number },
  fixedTargetAltDeg: number | null,
  direction: 'rise' | 'set',
  startJd: number,
  endJd: number,
  timeZone: string,
  steps = 48,
  pick: 'first' | 'last' = 'first'
): RiseSetMoment {
  const dt = (endJd - startJd) / steps;
  const evalFn = (jd: number) => {
    const r = altFn(jd);
    const target = fixedTargetAltDeg !== null ? fixedTargetAltDeg : (r.targetAlt ?? -0.5667);
    return r.altitudeDeg - target;
  };

  let prevJd = startJd;
  let prevVal = evalFn(prevJd);
  let minVal = prevVal;
  let maxVal = prevVal;
  let lastMatch: RiseSetMoment | null = null;

  for (let i = 1; i <= steps; i++) {
    const currJd = startJd + i * dt;
    const currVal = evalFn(currJd);
    if (currVal < minVal) minVal = currVal;
    if (currVal > maxVal) maxVal = currVal;

    const isRising = direction === 'rise' && prevVal < 0 && currVal >= 0;
    const isSetting = direction === 'set' && prevVal > 0 && currVal <= 0;

    if (isRising || isSetting) {
      const rootJd = findRootBrent(evalFn, prevJd, currJd, 1e-7);
      if (rootJd !== null) {
        const d = jdToDate(rootJd);
        const hz = altFn(rootJd);
        const match: RiseSetMoment = {
          status: 'normal',
          utcIso: d.toISOString(),
          localFormatted: formatInTimezone(d, timeZone, true),
          jdUtc: rootJd,
          azimuthDeg: hz.azimuthDeg,
        };
        if (pick === 'first') return match;
        lastMatch = match;
      }
    }

    prevJd = currJd;
    prevVal = currVal;
  }

  if (lastMatch) return lastMatch;

  return {
    status: minVal >= 0 ? 'always_above' : maxVal <= 0 ? 'always_below' : 'no_event_today',
    utcIso: null,
    localFormatted: null,
    jdUtc: null,
    azimuthDeg: null,
  };
}

/**
 * Finds meridian transit (maximum or minimum altitude) in [startJd, endJd].
 */
function findMeridianExtremum(
  altFn: (jd: number) => { altitudeDeg: number; azimuthDeg: number; hourAngleDeg: number },
  kind: 'max' | 'min',
  startJd: number,
  endJd: number,
  timeZone: string
): RiseSetMoment & { altitudeDeg: number } {
  const steps = 48;
  const dt = (endJd - startJd) / steps;
  let bestJd = startJd;
  let bestAlt = altFn(startJd).altitudeDeg;

  for (let i = 1; i <= steps; i++) {
    const jd = startJd + i * dt;
    const alt = altFn(jd).altitudeDeg;
    if ((kind === 'max' && alt > bestAlt) || (kind === 'min' && alt < bestAlt)) {
      bestAlt = alt;
      bestJd = jd;
    }
  }

  // Refine with golden-section search in [bestJd - dt, bestJd + dt]
  let a = Math.max(startJd, bestJd - dt);
  let b = Math.min(endJd, bestJd + dt);
  const phi = (Math.sqrt(5) - 1) / 2;
  let x1 = b - phi * (b - a);
  let x2 = a + phi * (b - a);
  let f1 = altFn(x1).altitudeDeg;
  let f2 = altFn(x2).altitudeDeg;

  for (let iter = 0; iter < 32; iter++) {
    const pickLeft = kind === 'max' ? f1 > f2 : f1 < f2;
    if (pickLeft) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - phi * (b - a);
      f1 = altFn(x1).altitudeDeg;
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + phi * (b - a);
      f2 = altFn(x2).altitudeDeg;
    }
    if (Math.abs(b - a) < 1e-7) break;
  }

  const finalJd = 0.5 * (a + b);
  const hz = altFn(finalJd);
  const d = jdToDate(finalJd);

  return {
    status: 'normal',
    utcIso: d.toISOString(),
    localFormatted: formatInTimezone(d, timeZone, true),
    jdUtc: finalJd,
    azimuthDeg: hz.azimuthDeg,
    altitudeDeg: hz.altitudeDeg,
  };
}

/**
 * Computes all Sun events for a local calendar date (YYYY-MM-DD) at observer coordinates.
 */
export function computeSunDayEvents(
  dateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string
): SunDayEvents {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1.0;

  const sunFn = (jd: number) => sunHorizontalAt(jd, latitudeDeg, longitudeDeg);

  const sunrise = findHorizonCrossingInWindow(sunFn, -0.833333, 'rise', startJd, endJd, timeZone);
  const sunset = findHorizonCrossingInWindow(sunFn, -0.833333, 'set', startJd, endJd, timeZone);
  const civilDawn = findHorizonCrossingInWindow(sunFn, -6.0, 'rise', startJd, endJd, timeZone);
  const civilDusk = findHorizonCrossingInWindow(sunFn, -6.0, 'set', startJd, endJd, timeZone);
  const nauticalDawn = findHorizonCrossingInWindow(sunFn, -12.0, 'rise', startJd, endJd, timeZone);
  const nauticalDusk = findHorizonCrossingInWindow(sunFn, -12.0, 'set', startJd, endJd, timeZone);
  const astronomicalDawn = findHorizonCrossingInWindow(sunFn, -18.0, 'rise', startJd, endJd, timeZone);
  const astronomicalDusk = findHorizonCrossingInWindow(sunFn, -18.0, 'set', startJd, endJd, timeZone);

  const noon = findMeridianExtremum(sunFn, 'max', startJd, endJd, timeZone);
  const midnight = findMeridianExtremum(sunFn, 'min', startJd, endJd, timeZone);

  let dayLengthSeconds: number | null = null;
  let nightLengthSeconds: number | null = null;

  if (sunrise.jdUtc !== null && sunset.jdUtc !== null) {
    if (sunset.jdUtc >= sunrise.jdUtc) {
      dayLengthSeconds = (sunset.jdUtc - sunrise.jdUtc) * 86400;
    } else {
      dayLengthSeconds = (sunset.jdUtc + 1 - sunrise.jdUtc) * 86400;
    }
    // Find next day sunrise for exact local night length
    const nextSunrise = findHorizonCrossingInWindow(
      sunFn,
      -0.833333,
      'rise',
      endJd,
      endJd + 1.0,
      timeZone
    );
    if (nextSunrise.jdUtc !== null && sunset.jdUtc !== null) {
      nightLengthSeconds = (nextSunrise.jdUtc - sunset.jdUtc) * 86400;
    } else {
      nightLengthSeconds = 86400 - dayLengthSeconds;
    }
  } else if (sunrise.status === 'always_above') {
    dayLengthSeconds = 86400;
    nightLengthSeconds = 0;
  } else if (sunrise.status === 'always_below') {
    dayLengthSeconds = 0;
    nightLengthSeconds = 86400;
  }

  return {
    date: dateStr,
    timeZone,
    latitudeDeg,
    longitudeDeg,
    sunrise,
    sunset,
    solarNoon: { ...noon, maxAltitudeDeg: noon.altitudeDeg },
    solarMidnight: { ...midnight, minAltitudeDeg: midnight.altitudeDeg },
    civilDawn,
    civilDusk,
    nauticalDawn,
    nauticalDusk,
    astronomicalDawn,
    astronomicalDusk,
    dayLengthSeconds,
    nightLengthSeconds,
    dayLengthFormatted: formatDurationHMS(dayLengthSeconds),
    nightLengthFormatted: formatDurationHMS(nightLengthSeconds),
  };
}

/**
 * Computes Moonrise, Moonset, and Lunar Meridian Transit for a local calendar date.
 */
export function computeMoonDayEvents(
  dateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string
): MoonDayEvents {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1.0;

  const moonFn = (jd: number) => {
    const m = moonHorizontalAt(jd, latitudeDeg, longitudeDeg);
    return {
      altitudeDeg: m.altitudeDeg,
      azimuthDeg: m.azimuthDeg,
      hourAngleDeg: m.hourAngleDeg,
      targetAlt: m.targetAltDeg,
    };
  };

  const moonrise = findHorizonCrossingInWindow(moonFn, null, 'rise', startJd, endJd, timeZone);
  const moonset = findHorizonCrossingInWindow(moonFn, null, 'set', startJd, endJd, timeZone);
  const transit = findMeridianExtremum(moonFn, 'max', startJd, endJd, timeZone);

  return {
    date: dateStr,
    timeZone,
    moonrise,
    moonset,
    lunarTransit: { ...transit, maxAltitudeDeg: transit.altitudeDeg },
  };
}

/**
 * Computes Planetary Rise & Set for a local calendar date.
 */
export function computePlanetDayRiseSet(
  key: PlanetKey,
  dateStr: string,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string
): { rise: RiseSetMoment; set: RiseSetMoment } {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1.0;
  const plFn = (jd: number) => planetHorizontalAt(key, jd, latitudeDeg, longitudeDeg);

  return {
    rise: findHorizonCrossingInWindow(plFn, -0.566667, 'rise', startJd, endJd, timeZone),
    set: findHorizonCrossingInWindow(plFn, -0.566667, 'set', startJd, endJd, timeZone),
  };
}

/**
 * Finds the most recent Sunrise at or before `jdUtc`, and the next Sunrise after `jdUtc`,
 * plus Sunset between them, so sunrise-based Vedic day / Ghati-Pala / Vaar work seamlessly
 * even between 00:00 and local sunrise!
 */
export function findVedicSolarDayBounds(
  jdUtc: number,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string
): {
  prevSunriseJd: number;
  sunsetJd: number;
  nextSunriseJd: number;
  isDaytime: boolean;
  isPolarFallback: boolean;
} {
  const sunFn = (jd: number) => sunHorizontalAt(jd, latitudeDeg, longitudeDeg);

  // Search backwards up to 1.2 days for most recent sunrise (pick 'last')
  const prevSunrise = findHorizonCrossingInWindow(
    sunFn,
    -0.833333,
    'rise',
    jdUtc - 1.2,
    jdUtc,
    timeZone,
    60,
    'last'
  );

  // Search forwards up to 1.2 days for next sunrise
  const nextSunrise = findHorizonCrossingInWindow(
    sunFn,
    -0.833333,
    'rise',
    jdUtc,
    jdUtc + 1.2,
    timeZone,
    60
  );

  if (prevSunrise.jdUtc !== null && nextSunrise.jdUtc !== null) {
    const sunset = findHorizonCrossingInWindow(
      sunFn,
      -0.833333,
      'set',
      prevSunrise.jdUtc,
      nextSunrise.jdUtc,
      timeZone,
      60
    );

    if (sunset.jdUtc !== null) {
      return {
        prevSunriseJd: prevSunrise.jdUtc,
        sunsetJd: sunset.jdUtc,
        nextSunriseJd: nextSunrise.jdUtc,
        isDaytime: jdUtc >= prevSunrise.jdUtc && jdUtc < sunset.jdUtc,
        isPolarFallback: false,
      };
    }
  }

  // Polar fallback (midnight sun or polar night): 12h/12h solar-noon centered division
  const baseMid = Math.floor(jdUtc - 0.5) + 0.5 - longitudeDeg / 360.0;
  const fallbackRise = baseMid - 0.25;
  const fallbackSet = baseMid + 0.25;
  const prevRise = jdUtc >= fallbackRise ? fallbackRise : fallbackRise - 1;
  const nextRise = prevRise + 1;
  const set = prevRise + 0.5;
  return {
    prevSunriseJd: prevRise,
    sunsetJd: set,
    nextSunriseJd: nextRise,
    isDaytime: jdUtc >= prevRise && jdUtc < set,
    isPolarFallback: true,
  };
}
