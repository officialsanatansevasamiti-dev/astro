/**
 * DG VEDIC ENGINE — Complete Five-Part Panchang Engine
 * Modules: Tithi, Vaar, Nakshatra, Nakshatra Pada (108), Nitya Yoga, Karana (incl. Vishti/Bhadra)
 *
 * Mathematical Basis:
 * - Tithi angle = (λ_moon - λ_sun) mod 360°, 30 divisions of 12°.
 * - Nakshatra angle = λ_moon_sidereal mod 360°, 27 divisions of 13°20' (13.333333°).
 * - Nakshatra Pada angle = λ_moon_sidereal mod 360°, 108 divisions of 3°20' (3.333333°).
 * - Nitya Yoga angle = (λ_sun_sidereal + λ_moon_sidereal) mod 360°, 27 divisions of 13°20'.
 * - Karana angle = (λ_moon - λ_sun) mod 360°, 60 divisions of 6°.
 * - All transitions solved via Brent root-finding to <0.1 second precision.
 * - Sunrise-based Vaar strictly uses local Sunrise boundary (not civil midnight).
 */

import { dateToJD, jdToDate, normalizeDeg } from '../math/julian.ts';
import { computeLunarApparentLongitude } from '../math/lunar.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import {
  findAllGridCrossings,
  findNextAngleCrossing,
  findPrevAngleCrossing,
} from '../math/rootFinding.ts';
import { computeSolarApparentLongitude } from '../math/solar.ts';
import {
  formatInTimezone,
  getLocalMidnightUtc,
  jdUtcToTt,
} from '../math/timeScales.ts';
import { tropicalToSidereal, type AyanamshaId } from '../vedic/ayanamsha.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import {
  KARANA_TYPES,
  NAKSHATRAS,
  NITYA_YOGAS,
  RASHIS,
  TITHIS,
  VAARS,
  getKaranaMetaForHalfTithi,
  type KaranaMeta,
  type NakshatraMeta,
  type NityaYogaMeta,
  type RashiMeta,
  type TithiMeta,
  type VaarMeta,
} from './constants.ts';

export interface PanchangElementState<T> {
  meta: T;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  completionPercent: number;
  ghatiSpan: GhatiPalaSpan;
  previous: T;
  next: T;
}

export interface PadaState {
  padaNumber: number; // 1..4 within Nakshatra
  globalPadaNumber: number; // 1..108
  syllable: string;
  nakshatra: NakshatraMeta;
  moonSiderealDeg: number;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  completionPercent: number;
  ghatiSpan: GhatiPalaSpan;
  previousGlobalPada: number;
  nextGlobalPada: number;
}

export interface KaranaState extends PanchangElementState<KaranaMeta> {
  halfTithiIndex: number; // 1..60
  bhadraLoka: 'Swarga' | 'Mrityu (Earth)' | 'Patala' | null;
}

export interface TransitionEntry<T> {
  meta: T;
  extraLabel?: string;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  ghatiSpan: GhatiPalaSpan;
}

export interface FivePartPanchangSnapshot {
  tithi: PanchangElementState<TithiMeta>;
  vaar: VaarMeta & { sunriseLocalFormatted: string; sunsetLocalFormatted: string };
  nakshatra: PanchangElementState<NakshatraMeta>;
  pada: PadaState;
  yoga: PanchangElementState<NityaYogaMeta>;
  karana: KaranaState;
  moonRashi: RashiMeta;
  sunRashi: RashiMeta;
  atSunrise: {
    tithi: TithiMeta;
    nakshatra: NakshatraMeta;
    pada: number;
    yoga: NityaYogaMeta;
    karana: KaranaMeta;
  };
  atSunset: {
    tithi: TithiMeta;
    nakshatra: NakshatraMeta;
    pada: number;
    yoga: NityaYogaMeta;
    karana: KaranaMeta;
  };
}

function tithiAngleAt(jdUtc: number): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sun = computeSolarApparentLongitude(jdTt);
  const moon = computeLunarApparentLongitude(jdTt);
  return normalizeDeg(moon - sun);
}

function siderealMoonAt(jdUtc: number, ayanamshaId: AyanamshaId): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  const moon = computeLunarApparentLongitude(jdTt);
  return tropicalToSidereal(moon, jdTt, ayanamshaId);
}

function yogaAngleAt(jdUtc: number, ayanamshaId: AyanamshaId): number {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sunSid = tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  const moonSid = tropicalToSidereal(computeLunarApparentLongitude(jdTt), jdTt, ayanamshaId);
  return normalizeDeg(sunSid + moonSid);
}

function solveElementWindow(
  angleFn: (jd: number) => number,
  spanDeg: number,
  totalDivs: number,
  jdUtc: number,
  maxSearchDays: number,
  timeZone: string
) {
  const angle = angleFn(jdUtc);
  const idx = Math.floor(angle / spanDeg) % totalDivs;
  const startBoundary = idx * spanDeg;
  const endBoundary = ((idx + 1) % totalDivs) * spanDeg;

  const startJd =
    findPrevAngleCrossing(angleFn, startBoundary, jdUtc, maxSearchDays, 0.04, 1e-7) ??
    jdUtc - 0.5;
  const endJd =
    findNextAngleCrossing(angleFn, endBoundary, jdUtc, maxSearchDays, 0.04, 1e-7) ??
    jdUtc + 0.5;

  const sD = jdToDate(startJd);
  const eD = jdToDate(endJd);
  const durationSeconds = Math.max(1, (endJd - startJd) * 86400);
  const elapsedSeconds = Math.max(0, (jdUtc - startJd) * 86400);
  const remainingSeconds = Math.max(0, (endJd - jdUtc) * 86400);

  return {
    idx,
    angle,
    startUtcIso: sD.toISOString(),
    startLocalFormatted: formatInTimezone(sD, timeZone, true),
    endUtcIso: eD.toISOString(),
    endLocalFormatted: formatInTimezone(eD, timeZone, true),
    durationSeconds,
    elapsedSeconds,
    remainingSeconds,
    completionPercent: Math.min(100, Math.max(0, (elapsedSeconds / durationSeconds) * 100)),
  };
}

function getBhadraLoka(moonRashiNumber: number): 'Swarga' | 'Mrityu (Earth)' | 'Patala' {
  // Traditional Bhadra Vasati rule by Chandra Rashi:
  // Karka(4), Simha(5), Kumbha(11), Meena(12) -> Mrityu Loka (Earth)
  // Mesha(1), Vrishabha(2), Mithuna(3), Vrishchika(8) -> Swarga Loka
  // Kanya(6), Tula(7), Dhanu(9), Makara(10) -> Patala Loka
  if ([4, 5, 11, 12].includes(moonRashiNumber)) return 'Mrityu (Earth)';
  if ([1, 2, 3, 8].includes(moonRashiNumber)) return 'Swarga';
  return 'Patala';
}

function quickPanchangAtJd(jdUtc: number, ayanamshaId: AyanamshaId) {
  const tAngle = tithiAngleAt(jdUtc);
  const tIdx = Math.floor(tAngle / 12.0) % 30;
  const kIdx = Math.floor(tAngle / 6.0) % 60;
  const moonSid = siderealMoonAt(jdUtc, ayanamshaId);
  const nIdx = Math.floor(moonSid / (360.0 / 27.0)) % 27;
  const pada = (Math.floor((moonSid - nIdx * (360.0 / 27.0)) / (360.0 / 108.0)) % 4) + 1;
  const yAngle = yogaAngleAt(jdUtc, ayanamshaId);
  const yIdx = Math.floor(yAngle / (360.0 / 27.0)) % 27;
  return {
    tithi: TITHIS[tIdx],
    nakshatra: NAKSHATRAS[nIdx],
    pada,
    yoga: NITYA_YOGAS[yIdx],
    karana: getKaranaMetaForHalfTithi(kIdx),
  };
}

/**
 * Computes traditional sunrise-based Vaar index (0=Sun..6=Sat) for `prevSunriseJd` in `timeZone`.
 */
export function computeVaarForSunrise(prevSunriseJd: number, timeZone: string): VaarMeta {
  const sunriseDate = jdToDate(prevSunriseJd);
  const weekdayShort = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  }).format(sunriseDate);
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return VAARS[map[weekdayShort] ?? sunriseDate.getUTCDay()];
}

/**
 * Computes complete Five-Part Panchang snapshot at an exact moment `date`.
 */
export function computePanchangAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): FivePartPanchangSnapshot {
  const jdUtc = dateToJD(date);
  const { jdTt } = jdUtcToTt(jdUtc);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);

  // 1. Tithi
  const tWin = solveElementWindow(tithiAngleAt, 12.0, 30, jdUtc, 2.0, timeZone);
  const tithi: PanchangElementState<TithiMeta> = {
    meta: TITHIS[tWin.idx],
    startUtcIso: tWin.startUtcIso,
    startLocalFormatted: tWin.startLocalFormatted,
    endUtcIso: tWin.endUtcIso,
    endLocalFormatted: tWin.endLocalFormatted,
    durationSeconds: tWin.durationSeconds,
    elapsedSeconds: tWin.elapsedSeconds,
    remainingSeconds: tWin.remainingSeconds,
    completionPercent: tWin.completionPercent,
    ghatiSpan: computeGhatiPalaSpan(tWin.startUtcIso, tWin.endUtcIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    previous: TITHIS[(tWin.idx + 29) % 30],
    next: TITHIS[(tWin.idx + 1) % 30],
  };

  // 2. Vaar (Sunrise-based)
  const vaarMeta = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);
  const sunriseD = jdToDate(bounds.prevSunriseJd);
  const sunsetD = jdToDate(bounds.sunsetJd);

  // 3. Nakshatra
  const moonFn = (jd: number) => siderealMoonAt(jd, ayanamshaId);
  const nWin = solveElementWindow(moonFn, 360.0 / 27.0, 27, jdUtc, 2.0, timeZone);
  const nakshatra: PanchangElementState<NakshatraMeta> = {
    meta: NAKSHATRAS[nWin.idx],
    startUtcIso: nWin.startUtcIso,
    startLocalFormatted: nWin.startLocalFormatted,
    endUtcIso: nWin.endUtcIso,
    endLocalFormatted: nWin.endLocalFormatted,
    durationSeconds: nWin.durationSeconds,
    elapsedSeconds: nWin.elapsedSeconds,
    remainingSeconds: nWin.remainingSeconds,
    completionPercent: nWin.completionPercent,
    ghatiSpan: computeGhatiPalaSpan(nWin.startUtcIso, nWin.endUtcIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    previous: NAKSHATRAS[(nWin.idx + 26) % 27],
    next: NAKSHATRAS[(nWin.idx + 1) % 27],
  };

  // 4. Nakshatra Pada (108 Padas)
  const pWin = solveElementWindow(moonFn, 360.0 / 108.0, 108, jdUtc, 0.8, timeZone);
  const globalPada0 = pWin.idx;
  const nakIdxForPada = Math.floor(globalPada0 / 4);
  const padaInNak0 = globalPada0 % 4;
  const pada: PadaState = {
    padaNumber: padaInNak0 + 1,
    globalPadaNumber: globalPada0 + 1,
    syllable: NAKSHATRAS[nakIdxForPada].padas[padaInNak0],
    nakshatra: NAKSHATRAS[nakIdxForPada],
    moonSiderealDeg: pWin.angle,
    startUtcIso: pWin.startUtcIso,
    startLocalFormatted: pWin.startLocalFormatted,
    endUtcIso: pWin.endUtcIso,
    endLocalFormatted: pWin.endLocalFormatted,
    durationSeconds: pWin.durationSeconds,
    elapsedSeconds: pWin.elapsedSeconds,
    remainingSeconds: pWin.remainingSeconds,
    completionPercent: pWin.completionPercent,
    ghatiSpan: computeGhatiPalaSpan(pWin.startUtcIso, pWin.endUtcIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    previousGlobalPada: ((globalPada0 + 107) % 108) + 1,
    nextGlobalPada: ((globalPada0 + 1) % 108) + 1,
  };

  // 5. Nitya Yoga
  const yogaFn = (jd: number) => yogaAngleAt(jd, ayanamshaId);
  const yWin = solveElementWindow(yogaFn, 360.0 / 27.0, 27, jdUtc, 2.0, timeZone);
  const yoga: PanchangElementState<NityaYogaMeta> = {
    meta: NITYA_YOGAS[yWin.idx],
    startUtcIso: yWin.startUtcIso,
    startLocalFormatted: yWin.startLocalFormatted,
    endUtcIso: yWin.endUtcIso,
    endLocalFormatted: yWin.endLocalFormatted,
    durationSeconds: yWin.durationSeconds,
    elapsedSeconds: yWin.elapsedSeconds,
    remainingSeconds: yWin.remainingSeconds,
    completionPercent: yWin.completionPercent,
    ghatiSpan: computeGhatiPalaSpan(yWin.startUtcIso, yWin.endUtcIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    previous: NITYA_YOGAS[(yWin.idx + 26) % 27],
    next: NITYA_YOGAS[(yWin.idx + 1) % 27],
  };

  // 6. Karana
  const kWin = solveElementWindow(tithiAngleAt, 6.0, 60, jdUtc, 1.0, timeZone);
  const karanaMeta = getKaranaMetaForHalfTithi(kWin.idx);
  const moonRashi = RASHIS[Math.floor(pWin.angle / 30.0) % 12];
  const sunSid = tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  const sunRashi = RASHIS[Math.floor(sunSid / 30.0) % 12];

  const karana: KaranaState = {
    meta: karanaMeta,
    halfTithiIndex: kWin.idx + 1,
    bhadraLoka: karanaMeta.isBhadra ? getBhadraLoka(moonRashi.number) : null,
    startUtcIso: kWin.startUtcIso,
    startLocalFormatted: kWin.startLocalFormatted,
    endUtcIso: kWin.endUtcIso,
    endLocalFormatted: kWin.endLocalFormatted,
    durationSeconds: kWin.durationSeconds,
    elapsedSeconds: kWin.elapsedSeconds,
    remainingSeconds: kWin.remainingSeconds,
    completionPercent: kWin.completionPercent,
    ghatiSpan: computeGhatiPalaSpan(kWin.startUtcIso, kWin.endUtcIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    previous: getKaranaMetaForHalfTithi(kWin.idx - 1),
    next: getKaranaMetaForHalfTithi(kWin.idx + 1),
  };

  return {
    tithi,
    vaar: {
      ...vaarMeta,
      sunriseLocalFormatted: formatInTimezone(sunriseD, timeZone, true),
      sunsetLocalFormatted: formatInTimezone(sunsetD, timeZone, true),
    },
    nakshatra,
    pada,
    yoga,
    karana,
    moonRashi,
    sunRashi,
    atSunrise: quickPanchangAtJd(bounds.prevSunriseJd, ayanamshaId),
    atSunset: quickPanchangAtJd(bounds.sunsetJd, ayanamshaId),
  };
}

/**
 * Computes ALL chronological transitions across a 24h local calendar day (or sunrise-to-sunrise)
 * for Tithi, Nakshatra, Pada, Yoga, and Karana (never truncated to one value per day!).
 */
export function computeDailyPanchangTransitions(
  dateStr: string,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  latitudeDeg = 23.1765,
  longitudeDeg = 75.7885,
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): {
  tithis: TransitionEntry<TithiMeta>[];
  nakshatras: TransitionEntry<NakshatraMeta>[];
  padas: TransitionEntry<{ padaNumber: number; globalPada: number; nakshatra: NakshatraMeta; syllable: string }>[];
  yogas: TransitionEntry<NityaYogaMeta>[];
  karanas: TransitionEntry<KaranaMeta>[];
} {
  const midnight = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnight);
  const endJd = startJd + 1.0;

  const buildList = <T>(
    angleFn: (jd: number) => number,
    spanDeg: number,
    totalDivs: number,
    mapper: (idx: number) => { meta: T; extraLabel?: string }
  ): TransitionEntry<T>[] => {
    const crossings = findAllGridCrossings(angleFn, spanDeg, totalDivs, startJd, endJd, 1 / 48);
    const list: TransitionEntry<T>[] = [];
    let cursor = startJd;

    const pushSegment = (sJd: number, eJd: number, idx: number) => {
      const sD = jdToDate(sJd);
      const eD = jdToDate(eJd);
      const sIso = sD.toISOString();
      const eIso = eD.toISOString();
      const mapped = mapper(((idx % totalDivs) + totalDivs) % totalDivs);
      list.push({
        meta: mapped.meta,
        extraLabel: mapped.extraLabel,
        startUtcIso: sIso,
        startLocalFormatted: formatInTimezone(sD, timeZone, true),
        endUtcIso: eIso,
        endLocalFormatted: formatInTimezone(eD, timeZone, true),
        durationSeconds: Math.max(0, (eJd - sJd) * 86400),
        ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
      });
    };

    for (const c of crossings) {
      if (c.jd > cursor) {
        pushSegment(cursor, c.jd, c.fromIndex);
        cursor = c.jd;
      }
    }
    if (cursor < endJd) {
      const midIdx = Math.floor(angleFn(0.5 * (cursor + endJd)) / spanDeg) % totalDivs;
      pushSegment(cursor, endJd, midIdx);
    }

    // Refine first segment true start and last segment true end
    if (list.length > 0) {
      const firstIdx = Math.floor(angleFn(startJd + 1e-4) / spanDeg) % totalDivs;
      const trueStart = findPrevAngleCrossing(
        angleFn,
        firstIdx * spanDeg,
        startJd + 1e-4,
        2.0,
        0.04,
        1e-7
      );
      if (trueStart !== null) {
        const d = jdToDate(trueStart);
        list[0].startUtcIso = d.toISOString();
        list[0].startLocalFormatted = formatInTimezone(d, timeZone, true);
        list[0].durationSeconds = Math.max(0, (dateToJD(new Date(list[0].endUtcIso)) - trueStart) * 86400);
        list[0].ghatiSpan = computeGhatiPalaSpan(
          list[0].startUtcIso,
          list[0].endUtcIso,
          latitudeDeg,
          longitudeDeg,
          timeZone,
          ghatiConvention
        );
      }
      const lastEndJd = dateToJD(new Date(list[list.length - 1].endUtcIso));
      if (Math.abs(lastEndJd - endJd) < 1e-4) {
        const lastIdx = Math.floor(angleFn(endJd - 1e-4) / spanDeg) % totalDivs;
        const trueEnd = findNextAngleCrossing(
          angleFn,
          ((lastIdx + 1) % totalDivs) * spanDeg,
          endJd - 1e-4,
          2.0,
          0.04,
          1e-7
        );
        if (trueEnd !== null) {
          const d = jdToDate(trueEnd);
          const sJd = dateToJD(new Date(list[list.length - 1].startUtcIso));
          list[list.length - 1].endUtcIso = d.toISOString();
          list[list.length - 1].endLocalFormatted = formatInTimezone(d, timeZone, true);
          list[list.length - 1].durationSeconds = Math.max(0, (trueEnd - sJd) * 86400);
          list[list.length - 1].ghatiSpan = computeGhatiPalaSpan(
            list[list.length - 1].startUtcIso,
            list[list.length - 1].endUtcIso,
            latitudeDeg,
            longitudeDeg,
            timeZone,
            ghatiConvention
          );
        }
      }
    }

    return list;
  };

  const moonFn = (jd: number) => siderealMoonAt(jd, ayanamshaId);
  const yogaFn = (jd: number) => yogaAngleAt(jd, ayanamshaId);

  return {
    tithis: buildList(tithiAngleAt, 12.0, 30, (idx) => ({ meta: TITHIS[idx] })),
    nakshatras: buildList(moonFn, 360.0 / 27.0, 27, (idx) => ({ meta: NAKSHATRAS[idx] })),
    padas: buildList(moonFn, 360.0 / 108.0, 108, (idx) => {
      const nak = NAKSHATRAS[Math.floor(idx / 4)];
      const pNum = (idx % 4) + 1;
      return {
        meta: {
          padaNumber: pNum,
          globalPada: idx + 1,
          nakshatra: nak,
          syllable: nak.padas[pNum - 1],
        },
        extraLabel: `${nak.english} Pada ${pNum} (${nak.padas[pNum - 1]})`,
      };
    }),
    yogas: buildList(yogaFn, 360.0 / 27.0, 27, (idx) => ({ meta: NITYA_YOGAS[idx] })),
    karanas: buildList(tithiAngleAt, 6.0, 60, (idx) => {
      const k = getKaranaMetaForHalfTithi(idx);
      return { meta: k, extraLabel: k.isBhadra ? 'Bhadra Active' : undefined };
    }),
  };
}

export { KARANA_TYPES };
