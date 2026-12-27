/**
 * DG VEDIC ENGINE — Vedic Astronomical System
 * Module: Nine Graha Positions, Retrograde, Combustion (Asta), Heliacal State & Planetary War
 *
 * Strictly separates astronomical positions from traditional interpretive rules.
 * Every traditional classification (Asta, Graha Yuddha) states the exact rule applied.
 */

import { angularSeparationDeg } from '../math/coordinates.ts';
import { dateToJD, degToDMS, jdToDate, normalizeDeg } from '../math/julian.ts';
import { computeLunarPosition } from '../math/lunar.ts';
import {
  computePlanetLongitude,
  computePlanetPosition,
  type PlanetKey,
} from '../math/planets.ts';
import { findNextAngleCrossing } from '../math/rootFinding.ts';
import { computeSolarApparentLongitude, computeSolarPosition } from '../math/solar.ts';
import { formatInTimezone, jdUtcToTt } from '../math/timeScales.ts';
import { NAKSHATRAS, RASHIS, type NakshatraMeta, type RashiMeta } from '../panchang/constants.ts';
import { tropicalToSidereal, type AyanamshaId } from './ayanamsha.ts';

export type GrahaKey =
  | 'surya'
  | 'chandra'
  | 'mangal'
  | 'budha'
  | 'guru'
  | 'shukra'
  | 'shani'
  | 'rahu'
  | 'ketu';

export type NodeMode = 'TRUE_NODE' | 'MEAN_NODE';

export interface GrahaState {
  key: GrahaKey;
  english: string;
  sanskrit: string;
  hindi: string;
  tropicalLongitudeDeg: number;
  siderealLongitudeDeg: number;
  siderealDms: string;
  latitudeDeg: number;
  rashi: RashiMeta;
  degreeInRashi: number;
  degreeInRashiDms: string;
  nakshatra: NakshatraMeta;
  pada: number; // 1..4
  padaSyllable: string;
  speedDegPerDay: number;
  motionState: 'Direct' | 'Retrograde' | 'Stationary';
  isCombust: boolean;
  combustionOrbDeg: number | null;
  solarAngularDistanceDeg: number | null;
  heliacalVisibility: 'Visible (Drishya)' | 'Combust / Invisible (Asta)' | 'Luminaries / Node';
  nextRashiIngress: {
    rashi: RashiMeta;
    utcIso: string;
    localFormatted: string;
  } | null;
  nextNakshatraIngress: {
    nakshatra: NakshatraMeta;
    utcIso: string;
    localFormatted: string;
  } | null;
  modelPrecision: string;
}

export interface PlanetaryWarEvent {
  planetA: string;
  planetB: string;
  separationDeg: number;
  winner: string;
  rule: string;
}

const GRAHA_NAMES: Record<
  GrahaKey,
  { english: string; sanskrit: string; hindi: string }
> = {
  surya: { english: 'Sun', sanskrit: 'Sūrya', hindi: 'सूर्य' },
  chandra: { english: 'Moon', sanskrit: 'Candra', hindi: 'चन्द्र' },
  mangal: { english: 'Mars', sanskrit: 'Maṅgala', hindi: 'मंगल' },
  budha: { english: 'Mercury', sanskrit: 'Budha', hindi: 'बुध' },
  guru: { english: 'Jupiter', sanskrit: 'Guru', hindi: 'गुरु' },
  shukra: { english: 'Venus', sanskrit: 'Śukra', hindi: 'शुक्र' },
  shani: { english: 'Saturn', sanskrit: 'Śani', hindi: 'शनि' },
  rahu: { english: 'Rahu (North Node)', sanskrit: 'Rāhu', hindi: 'राहु' },
  ketu: { english: 'Ketu (South Node)', sanskrit: 'Ketu', hindi: 'केतु' },
};

// Surya Siddhanta / BPHS Combustion (Asta) Orbs from the Sun (degrees)
const COMBUSTION_ORBS: Record<
  PlanetKey,
  { directOrb: number; retrogradeOrb: number }
> = {
  mars: { directOrb: 17, retrogradeOrb: 17 },
  mercury: { directOrb: 14, retrogradeOrb: 12 },
  jupiter: { directOrb: 11, retrogradeOrb: 11 },
  venus: { directOrb: 10, retrogradeOrb: 8 },
  saturn: { directOrb: 15, retrogradeOrb: 15 },
};

function siderealPositionForKey(
  key: GrahaKey,
  jdTt: number,
  ayanamshaId: AyanamshaId,
  nodeMode: NodeMode
): number {
  if (key === 'surya') {
    return tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  }
  if (key === 'chandra') {
    return tropicalToSidereal(computeLunarPosition(jdTt).apparentLongitudeDeg, jdTt, ayanamshaId);
  }
  if (key === 'rahu' || key === 'ketu') {
    const m = computeLunarPosition(jdTt);
    const node = nodeMode === 'TRUE_NODE' ? m.trueAscendingNodeDeg : m.meanAscendingNodeDeg;
    const trop = key === 'rahu' ? node : normalizeDeg(node + 180);
    return tropicalToSidereal(trop, jdTt, ayanamshaId);
  }
  const planetKeyMap: Record<Exclude<GrahaKey, 'surya' | 'chandra' | 'rahu' | 'ketu'>, PlanetKey> = {
    mangal: 'mars',
    budha: 'mercury',
    guru: 'jupiter',
    shukra: 'venus',
    shani: 'saturn',
  };
  return tropicalToSidereal(
    computePlanetLongitude(planetKeyMap[key], jdTt),
    jdTt,
    ayanamshaId
  );
}

function classifySiderealDegrees(siderealDeg: number) {
  const lon = normalizeDeg(siderealDeg);
  const rashiIdx = Math.floor(lon / 30.0) % 12;
  const degInRashi = lon - rashiIdx * 30.0;
  const nakSpan = 360.0 / 27.0; // 13.333333°
  const nakIdx = Math.floor(lon / nakSpan) % 27;
  const padaSpan = nakSpan / 4.0; // 3.333333°
  const padaIdx = Math.floor((lon - nakIdx * nakSpan) / padaSpan) % 4;
  const nak = NAKSHATRAS[nakIdx];
  return {
    rashi: RASHIS[rashiIdx],
    degreeInRashi: degInRashi,
    nakshatra: nak,
    pada: padaIdx + 1,
    padaSyllable: nak.padas[padaIdx],
  };
}

/**
 * Computes all 9 Graha states at a given UTC Date.
 */
export function computeAllGrahas(
  date: Date,
  timeZone: string,
  ayanamshaId: AyanamshaId = 'LAHIRI',
  nodeMode: NodeMode = 'TRUE_NODE',
  includeNextIngress = true
): {
  grahas: GrahaState[];
  planetaryWars: PlanetaryWarEvent[];
  combustionRule: string;
} {
  const jdUtc = dateToJD(date);
  const { jdTt } = jdUtcToTt(jdUtc);

  const sun = computeSolarPosition(jdTt);
  const moon = computeLunarPosition(jdTt);
  const planetKeys: Array<{ grahaKey: GrahaKey; pKey: PlanetKey; searchDays: number }> = [
    { grahaKey: 'mangal', pKey: 'mars', searchDays: 120 },
    { grahaKey: 'budha', pKey: 'mercury', searchDays: 60 },
    { grahaKey: 'guru', pKey: 'jupiter', searchDays: 420 },
    { grahaKey: 'shukra', pKey: 'venus', searchDays: 60 },
    { grahaKey: 'shani', pKey: 'saturn', searchDays: 450 },
  ];

  const computeIngress = (
    key: GrahaKey,
    currentLon: number,
    isRetro: boolean,
    spanDeg: number,
    maxDays: number
  ) => {
    if (!includeNextIngress) return null;
    const stepIdx = Math.floor(currentLon / spanDeg);
    const targetDeg = isRetro
      ? normalizeDeg(stepIdx * spanDeg)
      : normalizeDeg((stepIdx + 1) * spanDeg);
    const stepDays = key === 'chandra' ? 0.1 : key === 'surya' || key === 'budha' || key === 'shukra' ? 0.5 : 2.0;
    const crossJdTt = findNextAngleCrossing(
      (t) => siderealPositionForKey(key, t, ayanamshaId, nodeMode),
      targetDeg,
      jdTt,
      maxDays,
      stepDays,
      1e-5
    );
    if (crossJdTt === null) return null;
    const crossJdUtc = crossJdTt - (jdTt - jdUtc);
    const d = jdToDate(crossJdUtc);
    const nextLon = normalizeDeg(targetDeg + (isRetro ? -0.05 : 0.05));
    const cls = classifySiderealDegrees(nextLon);
    return {
      rashi: cls.rashi,
      nakshatra: cls.nakshatra,
      utcIso: d.toISOString(),
      localFormatted: formatInTimezone(d, timeZone, true),
    };
  };

  const buildEntry = (
    key: GrahaKey,
    tropLon: number,
    latDeg: number,
    speed: number,
    isRetro: boolean,
    isStat: boolean,
    precision: string,
    maxSearchDays: number,
    combOrb: number | null,
    solarDist: number | null
  ): GrahaState => {
    const sidLon = tropicalToSidereal(tropLon, jdTt, ayanamshaId);
    const cls = classifySiderealDegrees(sidLon);
    const motionState: GrahaState['motionState'] = isStat
      ? 'Stationary'
      : isRetro
      ? 'Retrograde'
      : 'Direct';

    const isCombust =
      combOrb !== null && solarDist !== null ? solarDist <= combOrb : false;

    const rashiIng = computeIngress(key, sidLon, isRetro, 30.0, maxSearchDays);
    const nakIng = computeIngress(key, sidLon, isRetro, 360.0 / 27.0, Math.min(maxSearchDays, 180));

    return {
      key,
      ...GRAHA_NAMES[key],
      tropicalLongitudeDeg: tropLon,
      siderealLongitudeDeg: sidLon,
      siderealDms: degToDMS(sidLon, true).formatted,
      latitudeDeg: latDeg,
      rashi: cls.rashi,
      degreeInRashi: cls.degreeInRashi,
      degreeInRashiDms: degToDMS(cls.degreeInRashi, true).formatted,
      nakshatra: cls.nakshatra,
      pada: cls.pada,
      padaSyllable: cls.padaSyllable,
      speedDegPerDay: speed,
      motionState,
      isCombust,
      combustionOrbDeg: combOrb,
      solarAngularDistanceDeg: solarDist,
      heliacalVisibility:
        combOrb === null
          ? 'Luminaries / Node'
          : isCombust
          ? 'Combust / Invisible (Asta)'
          : 'Visible (Drishya)',
      nextRashiIngress: rashiIng
        ? { rashi: rashiIng.rashi, utcIso: rashiIng.utcIso, localFormatted: rashiIng.localFormatted }
        : null,
      nextNakshatraIngress: nakIng
        ? { nakshatra: nakIng.nakshatra, utcIso: nakIng.utcIso, localFormatted: nakIng.localFormatted }
        : null,
      modelPrecision: precision,
    };
  };

  const grahas: GrahaState[] = [];

  // Surya
  grahas.push(
    buildEntry(
      'surya',
      sun.apparentLongitudeDeg,
      sun.latitudeDeg,
      sun.speedDegPerDay,
      false,
      false,
      sun.modelPrecision,
      40,
      null,
      0
    )
  );

  // Chandra
  const moonSolarSep = angularSeparationDeg(
    moon.apparentLongitudeDeg,
    moon.latitudeDeg,
    sun.apparentLongitudeDeg,
    sun.latitudeDeg
  );
  grahas.push(
    buildEntry(
      'chandra',
      moon.apparentLongitudeDeg,
      moon.latitudeDeg,
      moon.speedDegPerDay,
      false,
      false,
      moon.modelPrecision,
      4,
      null,
      moonSolarSep
    )
  );

  // Tara Grahas: Mangal, Budha, Guru, Shukra, Shani
  const taraPlanets: Array<{ state: GrahaState }> = [];
  for (const item of planetKeys) {
    const pos = computePlanetPosition(item.pKey, jdTt);
    const sep = angularSeparationDeg(
      pos.apparentLongitudeDeg,
      pos.latitudeDeg,
      sun.apparentLongitudeDeg,
      sun.latitudeDeg
    );
    const orbs = COMBUSTION_ORBS[item.pKey];
    const orb = pos.isRetrograde ? orbs.retrogradeOrb : orbs.directOrb;
    const state = buildEntry(
      item.grahaKey,
      pos.apparentLongitudeDeg,
      pos.latitudeDeg,
      pos.speedDegPerDay,
      pos.isRetrograde,
      pos.isStationary,
      pos.modelPrecision,
      item.searchDays,
      orb,
      sep
    );
    grahas.push(state);
    taraPlanets.push({ state });
  }

  // Rahu & Ketu (retrograde mean motion ~ -0.05295 deg/day)
  const rahuTrop =
    nodeMode === 'TRUE_NODE' ? moon.trueAscendingNodeDeg : moon.meanAscendingNodeDeg;
  const ketuTrop = normalizeDeg(rahuTrop + 180);
  const h = 1.0 / 24.0;
  const mPlus = computeLunarPosition(jdTt + h);
  const mMinus = computeLunarPosition(jdTt - h);
  const nPlus = nodeMode === 'TRUE_NODE' ? mPlus.trueAscendingNodeDeg : mPlus.meanAscendingNodeDeg;
  const nMinus = nodeMode === 'TRUE_NODE' ? mMinus.trueAscendingNodeDeg : mMinus.meanAscendingNodeDeg;
  let dNode = nPlus - nMinus;
  if (dNode > 180) dNode -= 360;
  if (dNode < -180) dNode += 360;
  const nodeSpeed = dNode / (2 * h);

  grahas.push(
    buildEntry(
      'rahu',
      rahuTrop,
      0,
      nodeSpeed,
      nodeSpeed < 0,
      Math.abs(nodeSpeed) < 0.005,
      `${nodeMode === 'TRUE_NODE' ? 'True' : 'Mean'} Lunar Ascending Node (ELP-2000/82)`,
      200,
      null,
      null
    )
  );
  grahas.push(
    buildEntry(
      'ketu',
      ketuTrop,
      0,
      nodeSpeed,
      nodeSpeed < 0,
      Math.abs(nodeSpeed) < 0.005,
      `${nodeMode === 'TRUE_NODE' ? 'True' : 'Mean'} Lunar Descending Node (ELP-2000/82)`,
      200,
      null,
      null
    )
  );

  // Planetary War (Graha Yuddha): Two Tara Grahas within 1° of ecliptic longitude
  const planetaryWars: PlanetaryWarEvent[] = [];
  for (let i = 0; i < taraPlanets.length; i++) {
    for (let j = i + 1; j < taraPlanets.length; j++) {
      const a = taraPlanets[i].state;
      const b = taraPlanets[j].state;
      let dLon = Math.abs(a.siderealLongitudeDeg - b.siderealLongitudeDeg);
      if (dLon > 180) dLon = 360 - dLon;
      if (dLon <= 1.0) {
        const winner = a.latitudeDeg >= b.latitudeDeg ? a.english : b.english;
        planetaryWars.push({
          planetA: a.english,
          planetB: b.english,
          separationDeg: dLon,
          winner,
          rule: 'Surya Siddhanta Ch. 7 (Graha Yuddha): Tara Grahas within 1°; northernmost ecliptic latitude wins.',
        });
      }
    }
  }

  return {
    grahas,
    planetaryWars,
    combustionRule:
      'Surya Siddhanta / BPHS Maudhya (Asta) Orbs: Mars 17°, Mercury 14°(D)/12°(R), Jupiter 11°, Venus 10°(D)/8°(R), Saturn 15°',
  };
}
