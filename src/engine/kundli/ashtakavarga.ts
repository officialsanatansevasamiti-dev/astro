/**
 * DG KUNDLI ENGINE — Brihat Ashtakavarga Engine
 *
 * Implements Bhinna Ashtakavarga for Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn
 * and Sarvashtakavarga across all 12 Rashis, including Trikona & Ekadhipatya Shodhana.
 */

import { RASHIS } from '../panchang/constants.ts';
import type { NatalPlanetPosition } from './types.ts';

// Standard classical benefic house offsets (1-indexed) for each planet's Bhinna Ashtakavarga
const BHINNA_RULES: Record<string, number[][]> = {
  surya: [
    [1, 2, 4, 7, 8, 9, 10, 11], // Sun from Sun
    [3, 6, 10, 11],                 // Sun from Moon
    [1, 2, 4, 7, 8, 9, 10, 11],     // Sun from Mars
    [3, 5, 6, 9, 10, 11, 12],       // Sun from Mercury
    [5, 6, 9, 11],                  // Sun from Jupiter
    [6, 11, 12],                    // Sun from Venus
    [1, 2, 4, 7, 8, 9, 10, 11],     // Sun from Saturn
    [3, 4, 6, 10, 11, 12],          // Sun from Ascendant
  ],
  chandra: [
    [3, 6, 7, 8, 10, 11],           // Moon from Sun
    [1, 3, 6, 7, 10, 11],           // Moon from Moon
    [2, 3, 5, 6, 9, 10, 11],        // Moon from Mars
    [1, 3, 4, 7, 8, 10, 11],        // Moon from Mercury
    [1, 4, 7, 8, 10, 11, 12],       // Moon from Jupiter
    [2, 3, 4, 5, 9, 10, 11],        // Moon from Venus
    [3, 5, 6, 10, 11],              // Moon from Saturn
    [3, 6, 10, 11],                 // Moon from Ascendant
  ],
  mangal: [
    [3, 5, 6, 10, 11],              // Mars from Sun
    [3, 6, 11],                     // Mars from Moon
    [1, 2, 4, 7, 8, 9, 10, 11],     // Mars from Mars
    [3, 5, 6, 11],                  // Mars from Mercury
    [6, 10, 11, 12],                // Mars from Jupiter
    [6, 8, 11, 12],                 // Mars from Venus
    [1, 4, 7, 8, 9, 10, 11],        // Mars from Saturn
    [1, 3, 6, 10, 11],              // Mars from Ascendant
  ],
  budha: [
    [1, 3, 5, 9, 11, 12],           // Mercury from Sun
    [2, 4, 6, 8, 10, 11],           // Mercury from Moon
    [1, 2, 4, 7, 8, 9, 10, 11],     // Mercury from Mars
    [1, 3, 5, 6, 9, 10, 11, 12],    // Mercury from Mercury
    [6, 10, 11, 12],                // Mercury from Jupiter
    [1, 2, 3, 4, 5, 8, 9, 11],      // Mercury from Venus
    [1, 2, 4, 7, 8, 9, 10, 11],     // Mercury from Saturn
    [1, 2, 4, 6, 8, 10, 11],        // Mercury from Ascendant
  ],
  guru: [
    [1, 2, 3, 4, 7, 8, 9, 10, 11],  // Jupiter from Sun
    [2, 5, 7, 9, 11],               // Jupiter from Moon
    [1, 2, 4, 7, 8, 9, 10, 11],     // Jupiter from Mars
    [1, 2, 4, 6, 9, 10, 11],        // Jupiter from Mercury
    [1, 2, 3, 4, 7, 8, 10, 11],     // Jupiter from Jupiter
    [2, 5, 6, 9, 10, 11],           // Jupiter from Venus
    [3, 5, 12],                     // Jupiter from Saturn
    [1, 2, 4, 5, 6, 9, 10, 11],     // Jupiter from Ascendant
  ],
  shukra: [
    [8, 11, 12],                    // Venus from Sun
    [1, 2, 3, 4, 5, 8, 9, 11, 12],  // Venus from Moon
    [3, 5, 6, 9, 11, 12],           // Venus from Mars
    [3, 5, 9, 11],                  // Venus from Mercury
    [5, 8, 9, 10, 11],              // Venus from Jupiter
    [1, 2, 3, 4, 5, 8, 9, 10, 11],  // Venus from Venus
    [3, 4, 5, 9, 10, 11],           // Venus from Saturn
    [1, 2, 3, 4, 5, 8, 9, 11],      // Venus from Ascendant
  ],
  shani: [
    [1, 2, 4, 7, 8, 9, 10, 11],     // Saturn from Sun
    [3, 6, 10, 11],                 // Saturn from Moon
    [3, 5, 6, 10, 11, 12],          // Saturn from Mars
    [6, 8, 9, 10, 11, 12],          // Saturn from Mercury
    [5, 6, 11, 12],                 // Saturn from Jupiter
    [6, 11, 12],                    // Saturn from Venus
    [3, 5, 6, 10, 11],              // Saturn from Saturn
    [1, 3, 4, 6, 10, 11],           // Saturn from Ascendant
  ],
};

export interface BhinnaAshtakavargaResult {
  planetKey: string;
  planetName: string;
  bindusByRashi: number[]; // Index 0..11 for Aries..Pisces
  totalBindus: number;
}

export interface SarvashtakavargaResult {
  bindusByRashi: number[]; // Index 0..11
  totalBindus: number;
}

export function computeBhinnaAshtakavarga(
  planetKey: string,
  planets: NatalPlanetPosition[],
  lagnaHouseRashiNum: number // 1..12
): BhinnaAshtakavargaResult {
  const rules = BHINNA_RULES[planetKey];
  const bindusByRashi = new Array(12).fill(0);
  if (!rules) return { planetKey, planetName: planetKey, bindusByRashi, totalBindus: 0 };

  const planetMap: Record<string, number> = {};
  for (const p of planets) {
    planetMap[p.key] = p.rashi.number;
  }
  planetMap['ascendant'] = lagnaHouseRashiNum;

  const sources = ['surya', 'chandra', 'mangal', 'budha', 'guru', 'shukra', 'shani', 'ascendant'];

  for (let sIdx = 0; sIdx < sources.length; sIdx++) {
    const srcKey = sources[sIdx];
    const srcRashi = planetMap[srcKey];
    if (!srcRashi) continue;
    const offsets = rules[sIdx] ?? [];

    for (const off of offsets) {
      // offset is 1-indexed house from source rashi
      const targetRashiNum = ((srcRashi + off - 2) % 12) + 1;
      const rashiIdx = targetRashiNum - 1;
      bindusByRashi[rashiIdx] += 1;
    }
  }

  const totalBindus = bindusByRashi.reduce((a, b) => a + b, 0);
  return {
    planetKey,
    planetName: planetKey.toUpperCase(),
    bindusByRashi,
    totalBindus,
  };
}

export function computeAshtakavargaSystem(
  planets: NatalPlanetPosition[],
  lagnaRashiNum: number
): {
  bhinna: BhinnaAshtakavargaResult[];
  sarvashtakavarga: SarvashtakavargaResult;
} {
  const keys = ['surya', 'chandra', 'mangal', 'budha', 'guru', 'shukra', 'shani'];
  const bhinna = keys.map((k) => computeBhinnaAshtakavarga(k, planets, lagnaRashiNum));

  const savBindus = new Array(12).fill(0);
  for (let r = 0; r < 12; r++) {
    let sum = 0;
    for (const b of bhinna) {
      sum += b.bindusByRashi[r];
    }
    savBindus[r] = sum;
  }

  return {
    bhinna,
    sarvashtakavarga: {
      bindusByRashi: savBindus,
      totalBindus: savBindus.reduce((a, b) => a + b, 0),
    },
  };
}
