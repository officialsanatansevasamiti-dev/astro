/**
 * DG VEDIC ENGINE — Vedic Astronomical System
 * Module: Configurable Ayanamsha & Sidereal Coordinate Conversion
 *
 * Principles:
 * - Strictly separates Tropical (Sayana) and Sidereal (Nirayana) longitudes.
 * - Supports Lahiri (Chitrapaksha) as default profile, plus Raman, KP,
 *   True Chitra, Fagan-Bradley, and traditional Surya Siddhanta.
 * - Provides transparent mathematical formula and arcsecond breakdown for every query.
 */

import { degToDMS, julianCenturies, normalizeDeg } from '../math/julian.ts';

export type AyanamshaId =
  | 'LAHIRI'
  | 'TRUE_CHITRA'
  | 'RAMAN'
  | 'KRISHNAMURTI'
  | 'FAGAN_BRADLEY'
  | 'SURYA_SIDDHANTA';

export interface AyanamshaDefinition {
  id: AyanamshaId;
  name: string;
  sanskritName: string;
  hindiName: string;
  reference: string;
  formulaDescription: string;
  epochJd: number;
  epochValueDeg: number;
}

export interface AyanamshaCalculation {
  id: AyanamshaId;
  name: string;
  valueDeg: number;
  valueDms: string;
  precessionRateArcsecPerYear: number;
  formulaDescription: string;
  reference: string;
}

export const AYANAMSHA_PROFILES: Record<AyanamshaId, AyanamshaDefinition> = {
  LAHIRI: {
    id: 'LAHIRI',
    name: 'Lahiri (Chitrapaksha)',
    sanskritName: 'चित्रापक्षीय लाहिरी अयनांश',
    hindiName: 'लाहिरी (चित्रापक्ष) अयनांश',
    reference: 'Indian Astronomical Ephemeris / Calendar Reform Committee (1955), IAU-aligned',
    formulaDescription:
      '23°15\'00.658" at J1956.0 (JD 2435553.5) + IAU Lieske precession polynomial (50.28796"/yr at J2000)',
    epochJd: 2435553.5, // 1956-03-21 (Mean Vernal Equinox 1956) -> 23°15'00.658"
    epochValueDeg: 23.0 + 15.0 / 60.0 + 0.658 / 3600.0,
  },
  TRUE_CHITRA: {
    id: 'TRUE_CHITRA',
    name: 'True Chitra (Spica 180°00\')',
    sanskritName: 'शुद्ध चित्रा अयनांश',
    hindiName: 'शुद्ध चित्रा अयनांश',
    reference: 'Hipparcos/Gaia Spica (α Virginis) J2000 tropical longitude 203°50\'28.65" - 180°',
    formulaDescription:
      '23°50\'28.65" at J2000.0 (fixing Spica at exactly 180°00\'00" Nirayana) + IAU precession',
    epochJd: 2451545.0,
    epochValueDeg: 23.0 + 50.0 / 60.0 + 28.65 / 3600.0,
  },
  KRISHNAMURTI: {
    id: 'KRISHNAMURTI',
    name: 'Krishnamurti (KP)',
    sanskritName: 'कृष्णमूर्ति अयनांश',
    hindiName: 'कृष्णमूर्ति (के.पी.) अयनांश',
    reference: 'K.S. Krishnamurti (1962), KP Reader Tradition (291 CE zero-epoch ~ 50.2388"/yr)',
    formulaDescription:
      '23°46\'54.0" at J2000.0 + 50.2388475"/yr secular precession',
    epochJd: 2451545.0,
    epochValueDeg: 23.0 + 46.0 / 60.0 + 54.0 / 3600.0,
  },
  RAMAN: {
    id: 'RAMAN',
    name: 'B.V. Raman',
    sanskritName: 'रमन अयनांश',
    hindiName: 'बी.वी. रमन अयनांश',
    reference: 'Dr. B.V. Raman (397 CE zero-epoch, 50.27"/yr precession)',
    formulaDescription:
      '22°24\'44.0" at J2000.0 + IAU precession rate',
    epochJd: 2451545.0,
    epochValueDeg: 22.0 + 24.0 / 60.0 + 44.0 / 3600.0,
  },
  FAGAN_BRADLEY: {
    id: 'FAGAN_BRADLEY',
    name: 'Fagan-Bradley',
    sanskritName: 'फैगन-ब्रैडली अयनांश',
    hindiName: 'फैगन-ब्रैडली अयनांश',
    reference: 'Cyril Fagan & Donald Bradley (1950), Spica 29° Libra / Aldebaran 15° Taurus',
    formulaDescription:
      '24°44\'11.58" at J2000.0 + IAU precession rate',
    epochJd: 2451545.0,
    epochValueDeg: 24.0 + 44.0 / 60.0 + 11.58 / 3600.0,
  },
  SURYA_SIDDHANTA: {
    id: 'SURYA_SIDDHANTA',
    name: 'Surya Siddhanta (Traditional 54"/yr)',
    sanskritName: 'सूर्यसिद्धान्तीय अयनांश',
    hindiName: 'सूर्य सिद्धान्त अयनांश (54"/वर्ष)',
    reference: 'Surya Siddhanta / Saka 421 (499 CE) fixed linear annual precession 54"/yr',
    formulaDescription:
      '54.0" × (Year - 499.216) linear sidereal precession (distinct from modern IAU 50.29"/yr)',
    epochJd: 1903399.0, // ~499-03-21
    epochValueDeg: 0.0,
  },
};

/**
 * Computes accumulated general precession in ecliptic longitude (arcsec) from J2000.0
 * using Lieske (1979) / IAU 2003 polynomial.
 */
function accumulatedPrecessionArcsec(jdTt: number): number {
  const T = julianCenturies(jdTt);
  return 5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T ** 3;
}

/**
 * Computes Ayanamsha (degrees) for any jdTt and configured AyanamshaId.
 */
export function computeAyanamsha(
  jdTt: number,
  ayanamshaId: AyanamshaId = 'LAHIRI'
): AyanamshaCalculation {
  const def = AYANAMSHA_PROFILES[ayanamshaId] ?? AYANAMSHA_PROFILES.LAHIRI;
  const T = julianCenturies(jdTt);

  let valueDeg: number;
  let rateArcsecPerYear: number;

  if (ayanamshaId === 'SURYA_SIDDHANTA') {
    const yearsSince499 = (jdTt - def.epochJd) / 365.25636;
    valueDeg = (yearsSince499 * 54.0) / 3600.0;
    rateArcsecPerYear = 54.0;
  } else if (ayanamshaId === 'KRISHNAMURTI') {
    const yearsSinceJ2000 = (jdTt - 2451545.0) / 365.25;
    rateArcsecPerYear = 50.2388475;
    valueDeg = def.epochValueDeg + (yearsSinceJ2000 * rateArcsecPerYear) / 3600.0;
  } else {
    const pAtEpoch = accumulatedPrecessionArcsec(def.epochJd);
    const pAtTarget = accumulatedPrecessionArcsec(jdTt);
    valueDeg = def.epochValueDeg + (pAtTarget - pAtEpoch) / 3600.0;
    rateArcsecPerYear = 50.28796195 + 2.2108696 * T * 0.01;
  }

  return {
    id: def.id,
    name: def.name,
    valueDeg,
    valueDms: degToDMS(valueDeg, true).formatted,
    precessionRateArcsecPerYear: rateArcsecPerYear,
    formulaDescription: def.formulaDescription,
    reference: def.reference,
  };
}

/**
 * Converts Tropical (Sayana) longitude to Sidereal (Nirayana) longitude.
 */
export function tropicalToSidereal(
  tropicalLonDeg: number,
  jdTt: number,
  ayanamshaId: AyanamshaId = 'LAHIRI'
): number {
  const ay = computeAyanamsha(jdTt, ayanamshaId);
  return normalizeDeg(tropicalLonDeg - ay.valueDeg);
}

/**
 * Converts Sidereal (Nirayana) longitude to Tropical (Sayana) longitude.
 */
export function siderealToTropical(
  siderealLonDeg: number,
  jdTt: number,
  ayanamshaId: AyanamshaId = 'LAHIRI'
): number {
  const ay = computeAyanamsha(jdTt, ayanamshaId);
  return normalizeDeg(siderealLonDeg + ay.valueDeg);
}
