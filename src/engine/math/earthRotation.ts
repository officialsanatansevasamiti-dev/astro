/**
 * DG VEDIC ENGINE — Independent Mathematical Foundation
 * Module: Earth Rotation, Nutation, Obliquity of Ecliptic & Sidereal Time
 *
 * Mathematical Basis:
 * - IAU 1980 Nutation Theory (63 periodic terms, Meeus Ch. 22, Table 22.A).
 * - Laskar (1986) / Meeus Eq. 22.3 high-order Mean Obliquity of the Ecliptic.
 * - IAU 1982 Greenwich Mean Sidereal Time (GMST) and Apparent Sidereal Time (GAST).
 *
 * Precision Range:
 * - Nutation Δψ, Δε: ±0.5 arcseconds (full 63-term IAU 1980 series).
 * - Mean Obliquity ε0: ±0.01 arcseconds over ±2000 years from J2000.0.
 * - Sidereal Time (GMST/GAST/LST): ±0.05 seconds of time (governed by UT1-UTC).
 */

import { DEG_TO_RAD, julianCenturies, normalizeDeg } from './julian.ts';

// IAU 1980 63-Term Nutation Table (Meeus Table 22.A)
// [D, M, M', F, Omega, sinPsiCoeff (0.0001"), sinPsiT, cosEpsCoeff (0.0001"), cosEpsT]
const NUTATION_TERMS: readonly [
  number, number, number, number, number,
  number, number, number, number
][] = [
  [0, 0, 0, 0, 1, -171996, -174.2, 92025, 8.9],
  [-2, 0, 0, 2, 2, -13187, -1.6, 5736, -3.1],
  [0, 0, 0, 2, 2, -2274, -0.2, 977, -0.5],
  [0, 0, 0, 0, 2, 2062, 0.2, -895, 0.5],
  [0, 1, 0, 0, 0, 1426, -3.4, 54, -0.1],
  [0, 0, 1, 0, 0, 712, 0.1, -7, 0],
  [-2, 1, 0, 2, 2, -517, 1.2, 224, -0.6],
  [0, 0, 0, 2, 1, -386, -0.4, 200, 0],
  [0, 0, 1, 2, 2, -301, 0, 129, -0.1],
  [-2, -1, 0, 2, 2, 217, -0.5, -95, 0.3],
  [-2, 0, 1, 0, 0, -158, 0, 0, 0],
  [-2, 0, 0, 2, 1, 129, 0.1, -70, 0],
  [0, 0, -1, 2, 2, 123, 0, -53, 0],
  [2, 0, 0, 0, 0, 63, 0, 0, 0],
  [0, 0, 1, 0, 1, 63, 0.1, -33, 0],
  [2, 0, -1, 2, 2, -59, 0, 26, 0],
  [0, 0, -1, 0, 1, -58, -0.1, 32, 0],
  [0, 0, 1, 2, 1, -51, 0, 27, 0],
  [-2, 0, 2, 0, 0, 48, 0, 0, 0],
  [0, 0, -2, 2, 1, 46, 0, -24, 0],
  [2, 0, 0, 2, 2, -38, 0, 16, 0],
  [0, 0, 2, 2, 2, -31, 0, 13, 0],
  [0, 0, 2, 0, 0, 29, 0, 0, 0],
  [-2, 0, 1, 2, 2, 29, 0, -12, 0],
  [0, 0, 0, 2, 0, 26, 0, 0, 0],
  [-2, 0, 0, 2, 0, -22, 0, 0, 0],
  [0, 0, -1, 2, 1, 21, 0, -10, 0],
  [0, 2, 0, 0, 0, 17, -0.1, 0, 0],
  [2, 0, -1, 0, 1, 16, 0, -8, 0],
  [-2, 2, 0, 2, 2, -16, 0.1, 7, 0],
  [0, 1, 0, 0, 1, -15, 0, 9, 0],
  [-2, 0, 1, 0, 1, -13, 0, 7, 0],
  [0, -1, 0, 0, 1, -12, 0, 6, 0],
  [0, 0, 2, -2, 0, 11, 0, 0, 0],
  [2, 0, -1, 2, 1, -10, 0, 5, 0],
  [2, 0, 1, 2, 2, -8, 0, 3, 0],
  [0, 1, 0, 2, 2, 7, 0, -3, 0],
  [-2, 1, 1, 0, 0, -7, 0, 0, 0],
  [0, -1, 0, 2, 2, -7, 0, 3, 0],
  [2, 0, 0, 2, 1, -7, 0, 3, 0],
  [2, 0, 1, 0, 0, 6, 0, 0, 0],
  [-2, 0, 2, 2, 2, 6, 0, -3, 0],
  [-2, 0, 1, 2, 1, 6, 0, -3, 0],
  [2, 0, -2, 0, 1, -6, 0, 3, 0],
  [2, 0, 0, 0, 1, -6, 0, 3, 0],
  [0, -1, 1, 0, 0, 5, 0, 0, 0],
  [-2, -1, 0, 2, 1, -5, 0, 3, 0],
  [-2, 0, 0, 0, 1, -5, 0, 3, 0],
  [0, 0, 2, 2, 1, -5, 0, 3, 0],
  [-2, 0, 2, 0, 1, 4, 0, 0, 0],
  [-2, 1, 0, 2, 1, 4, 0, 0, 0],
  [0, 0, 1, -2, 0, 4, 0, 0, 0],
  [-1, 0, 1, 0, 0, -4, 0, 0, 0],
  [-2, 1, 0, 0, 0, -4, 0, 0, 0],
  [1, 0, 0, 0, 0, -4, 0, 0, 0],
  [0, 0, 1, 2, 0, 3, 0, 0, 0],
  [0, 0, -2, 2, 2, -3, 0, 0, 0],
  [-1, -1, 1, 0, 0, -3, 0, 0, 0],
  [0, 1, 1, 0, 0, -3, 0, 0, 0],
  [0, -1, 1, 2, 2, -3, 0, 0, 0],
  [2, -1, -1, 2, 2, -3, 0, 0, 0],
  [0, 0, 3, 2, 2, -3, 0, 0, 0],
  [2, -1, 0, 2, 2, -3, 0, 0, 0],
];

export interface NutationResult {
  deltaPsiArcsec: number;
  deltaEpsilonArcsec: number;
  deltaPsiDeg: number;
  deltaEpsilonDeg: number;
}

export interface EarthRotationState {
  meanObliquityDeg: number;
  trueObliquityDeg: number;
  nutationPsiArcsec: number;
  nutationEpsArcsec: number;
  gmstDeg: number;
  gastDeg: number;
  equationOfEquinoxesArcsec: number;
}

/**
 * Computes Mean Obliquity of the Ecliptic (degrees) via Laskar / Meeus Eq. 22.3.
 */
export function meanObliquityDeg(T: number): number {
  const U = T / 100.0;
  const arcsec =
    84381.448 -
    4680.93 * U -
    1.55 * U ** 2 +
    1999.25 * U ** 3 -
    51.38 * U ** 4 -
    249.67 * U ** 5 -
    39.05 * U ** 6 +
    7.12 * U ** 7 +
    27.87 * U ** 8 +
    5.79 * U ** 9 +
    2.45 * U ** 10;
  return arcsec / 3600.0;
}

/**
 * Computes IAU 1980 Nutation in Longitude (Δψ) and Obliquity (Δε).
 */
export function computeNutation(T: number): NutationResult {
  const D = 297.85036 + 445267.11148 * T - 0.0019142 * T * T + (T ** 3) / 189474.0;
  const M = 357.52772 + 35999.05034 * T - 0.0001603 * T * T - (T ** 3) / 300000.0;
  const Mp = 134.96298 + 477198.867398 * T + 0.0086972 * T * T + (T ** 3) / 56250.0;
  const F = 93.27191 + 483202.017538 * T - 0.0036825 * T * T + (T ** 3) / 327270.0;
  const Omega = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T ** 3) / 450000.0;

  let sumPsi = 0;
  let sumEps = 0;

  for (let i = 0; i < NUTATION_TERMS.length; i++) {
    const [d, m, mp, f, o, sp0, sp1, ce0, ce1] = NUTATION_TERMS[i];
    const argRad = (d * D + m * M + mp * Mp + f * F + o * Omega) * DEG_TO_RAD;
    if (sp0 !== 0 || sp1 !== 0) {
      sumPsi += (sp0 + sp1 * T) * Math.sin(argRad);
    }
    if (ce0 !== 0 || ce1 !== 0) {
      sumEps += (ce0 + ce1 * T) * Math.cos(argRad);
    }
  }

  const deltaPsiArcsec = sumPsi * 0.0001;
  const deltaEpsilonArcsec = sumEps * 0.0001;

  return {
    deltaPsiArcsec,
    deltaEpsilonArcsec,
    deltaPsiDeg: deltaPsiArcsec / 3600.0,
    deltaEpsilonDeg: deltaEpsilonArcsec / 3600.0,
  };
}

/**
 * Computes Greenwich Mean Sidereal Time (GMST) in degrees [0, 360).
 * Meeus Eq. 12.4.
 */
export function gmstDeg(jdUt1: number): number {
  const T = julianCenturies(jdUt1);
  const theta0 =
    280.46061837 +
    360.98564736629 * (jdUt1 - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  return normalizeDeg(theta0);
}

/**
 * Computes complete Earth rotation state at a given JD (UT1/UTC) and JD (TT).
 */
export function computeEarthRotation(jdUt1: number, jdTt: number): EarthRotationState {
  const T = julianCenturies(jdTt);
  const eps0 = meanObliquityDeg(T);
  const nut = computeNutation(T);
  const trueEps = eps0 + nut.deltaEpsilonDeg;
  const gmst = gmstDeg(jdUt1);
  const eqEquinoxesArcsec = nut.deltaPsiArcsec * Math.cos(trueEps * DEG_TO_RAD);
  const gast = normalizeDeg(gmst + eqEquinoxesArcsec / 3600.0);

  return {
    meanObliquityDeg: eps0,
    trueObliquityDeg: trueEps,
    nutationPsiArcsec: nut.deltaPsiArcsec,
    nutationEpsArcsec: nut.deltaEpsilonArcsec,
    gmstDeg: gmst,
    gastDeg: gast,
    equationOfEquinoxesArcsec: eqEquinoxesArcsec,
  };
}

/**
 * Computes Local Apparent Sidereal Time (LAST) in degrees [0, 360) for observer longitude (East positive).
 */
export function localSiderealTimeDeg(
  jdUt1: number,
  jdTt: number,
  longitudeDeg: number
): number {
  const rot = computeEarthRotation(jdUt1, jdTt);
  return normalizeDeg(rot.gastDeg + longitudeDeg);
}
