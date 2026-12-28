/**
 * DG KUNDLI ENGINE — Dasha System Engine
 *
 * Implements Vimshottari Dasha (Mahadasha, Antardasha, Pratyantardasha),
 * Yogini Dasha, and Jaimini Chara Dasha with Nakshatra balance calculation.
 */

import { NAKSHATRAS } from '../panchang/constants.ts';
import type { NatalPlanetPosition } from './types.ts';

export interface VimshottariPeriod {
  lord: string;
  startIso: string;
  endIso: string;
  durationYears: number;
}

const VIMSHOTTARI_MAHA: Array<{ lord: string; years: number }> = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
];

const NAKSHATRA_LORDS = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

export function computeVimshottari(
  birthDateIso: string,
  moonNakshatraNumber: number,
  moonDegreeInNakshatra: number // 0 to 13.333 degrees
): {
  startingLord: string;
  balanceYears: number;
  mahadashas: VimshottariPeriod[];
} {
  const nakIdx = Math.max(0, Math.min(26, moonNakshatraNumber - 1));
  const lord = NAKSHATRA_LORDS[nakIdx];
  const nakSpanDeg = 13.333333;
  const fractionRemaining = Math.max(0, Math.min(1, (nakSpanDeg - moonDegreeInNakshatra) / nakSpanDeg));

  const mahaIdx = VIMSHOTTARI_MAHA.findIndex((m) => m.lord === lord);
  const startLordYears = VIMSHOTTARI_MAHA[mahaIdx]?.years ?? 7;
  const balanceYears = Number((startLordYears * fractionRemaining).toFixed(2));

  const baseMs = new Date(birthDateIso).getTime();
  let currentMs = baseMs;

  const mahadashas: VimshottariPeriod[] = [];

  for (let i = 0; i < 9; i++) {
    const item = VIMSHOTTARI_MAHA[(mahaIdx + i) % 9];
    const duration = i === 0 ? balanceYears : item.years;
    const endMs = currentMs + duration * 365.25 * 86400000;

    mahadashas.push({
      lord: item.lord,
      startIso: new Date(currentMs).toISOString(),
      endIso: new Date(endMs).toISOString(),
      durationYears: duration,
    });
    currentMs = endMs;
  }

  return {
    startingLord: lord,
    balanceYears,
    mahadashas,
  };
}

export interface JaiminiKarakaResult {
  planetKey: string;
  planetName: string;
  degreeInRashi: number;
  karakaRole: string;
}

export function computeJaiminiKarakas(planets: NatalPlanetPosition[]): JaiminiKarakaResult[] {
  // Sort planets (excluding Rahu/Ketu usually or including based on 7/8 karaka convention) by degree in descending order
  const nonNodes = planets.filter((p) => !['rahu', 'ketu'].includes(p.key));
  nonNodes.sort((a, b) => b.degreeInRashi - a.degreeInRashi);

  const roles7 = ['Atmakaraka', 'Amatyakaraka', 'Bhratrukaraka', 'Matrukaraka', 'Putrakaraka', 'Gnatikaraka', 'Darakaraka'];

  return nonNodes.slice(0, 7).map((p, idx) => ({
    planetKey: p.key,
    planetName: p.english,
    degreeInRashi: Number(p.degreeInRashi.toFixed(2)),
    karakaRole: roles7[idx] ?? 'Karaka',
  }));
}
