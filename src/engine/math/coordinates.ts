/**
 * DG VEDIC ENGINE — Independent Mathematical Foundation
 * Module: Coordinate Transformations, Atmospheric Refraction & Spherical Separation
 *
 * Mathematical Basis:
 * - Meeus, Ch. 13 (Transformation of Coordinates) & Ch. 17 (Angular Separation).
 * - Bennett (1982), Journal of Navigation, "The Calculation of Astronomical Refraction
 *   in Marine Navigation", refined with pressure/temperature scaling.
 */

import { DEG_TO_RAD, RAD_TO_DEG, normalizeDeg, normalizeSignedDeg } from './julian.ts';

export interface EquatorialCoords {
  raDeg: number; // Right Ascension [0, 360)
  decDeg: number; // Declination [-90, +90]
}

export interface EclipticCoords {
  lonDeg: number; // Ecliptic Longitude [0, 360)
  latDeg: number; // Ecliptic Latitude [-90, +90]
}

export interface HorizontalCoords {
  azimuthDeg: number; // Azimuth [0, 360), North = 0, East = 90, South = 180, West = 270
  altitudeDeg: number; // Geometric altitude [-90, +90]
  apparentAltitudeDeg: number; // Altitude corrected for atmospheric refraction
  refractionDeg: number; // Applied refraction correction
  hourAngleDeg: number; // Local Hour Angle [-180, +180)
}

/**
 * Converts Ecliptic (λ, β) to Equatorial (α, δ) using True Obliquity ε.
 */
export function eclipticToEquatorial(
  lonDeg: number,
  latDeg: number,
  obliquityDeg: number
): EquatorialCoords {
  const lam = lonDeg * DEG_TO_RAD;
  const bet = latDeg * DEG_TO_RAD;
  const eps = obliquityDeg * DEG_TO_RAD;

  const sinRa = Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps);
  const cosRa = Math.cos(lam);
  const raDeg = normalizeDeg(Math.atan2(sinRa, cosRa) * RAD_TO_DEG);

  const sinDec =
    Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam);
  const decDeg = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD_TO_DEG;

  return { raDeg, decDeg };
}

/**
 * Converts Equatorial (α, δ) to Ecliptic (λ, β) using True Obliquity ε.
 */
export function equatorialToEcliptic(
  raDeg: number,
  decDeg: number,
  obliquityDeg: number
): EclipticCoords {
  const ra = raDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;
  const eps = obliquityDeg * DEG_TO_RAD;

  const sinLon = Math.sin(ra) * Math.cos(eps) + Math.tan(dec) * Math.sin(eps);
  const cosLon = Math.cos(ra);
  const lonDeg = normalizeDeg(Math.atan2(sinLon, cosLon) * RAD_TO_DEG);

  const sinLat =
    Math.sin(dec) * Math.cos(eps) - Math.cos(dec) * Math.sin(eps) * Math.sin(ra);
  const latDeg = Math.asin(Math.max(-1, Math.min(1, sinLat))) * RAD_TO_DEG;

  return { lonDeg, latDeg };
}

/**
 * Bennett's Atmospheric Refraction model (1982) in degrees.
 * Input: true (geometric) altitude in degrees.
 * Valid near the horizon down to -1°; precision ±0.07 arcmin above 0°.
 */
export function atmosphericRefractionDeg(
  trueAltitudeDeg: number,
  pressureHpa = 1013.25,
  tempC = 15.0
): number {
  if (trueAltitudeDeg < -2.0 || trueAltitudeDeg > 89.9) {
    return 0;
  }
  const h = Math.max(-1.0, trueAltitudeDeg);
  // Meeus Eq. 16.4 (Saemundsson formula for true -> apparent altitude)
  const rArcmin =
    1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG_TO_RAD);
  const ptFactor = (pressureHpa / 1010.0) * (283.0 / (273.0 + tempC));
  return Math.max(0, (rArcmin * ptFactor) / 60.0);
}

/**
 * Converts Equatorial (α, δ) to Horizontal (Azimuth, Altitude) for observer latitude φ
 * and Local Apparent Sidereal Time θ.
 */
export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  lstDeg: number,
  obsLatDeg: number,
  pressureHpa = 1013.25,
  tempC = 15.0
): HorizontalCoords {
  const hourAngleDeg = normalizeSignedDeg(lstDeg - raDeg);
  const H = hourAngleDeg * DEG_TO_RAD;
  const phi = obsLatDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;

  const sinAlt =
    Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD_TO_DEG;

  // Azimuth measured clockwise from North (0 = N, 90 = E, 180 = S, 270 = W)
  const y = -Math.sin(H);
  const x = Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H);
  const azimuthDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  const refractionDeg = atmosphericRefractionDeg(altitudeDeg, pressureHpa, tempC);

  return {
    azimuthDeg,
    altitudeDeg,
    apparentAltitudeDeg: altitudeDeg + refractionDeg,
    refractionDeg,
    hourAngleDeg,
  };
}

/**
 * Numerically stable spherical angular separation (Meeus Ch. 17, Eq. 17.2).
 */
export function angularSeparationDeg(
  lon1Deg: number,
  lat1Deg: number,
  lon2Deg: number,
  lat2Deg: number
): number {
  const a1 = lon1Deg * DEG_TO_RAD;
  const d1 = lat1Deg * DEG_TO_RAD;
  const a2 = lon2Deg * DEG_TO_RAD;
  const d2 = lat2Deg * DEG_TO_RAD;
  const da = a2 - a1;

  const num = Math.hypot(
    Math.cos(d2) * Math.sin(da),
    Math.cos(d1) * Math.sin(d2) - Math.sin(d1) * Math.cos(d2) * Math.cos(da)
  );
  const den = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(da);
  return Math.atan2(num, den) * RAD_TO_DEG;
}
