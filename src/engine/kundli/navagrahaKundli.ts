/**
 * DG KUNDLI ENGINE — Navagraha & Natal Chart Calculation Engine
 */

import { NAKSHATRAS, RASHIS } from '../panchang/constants.ts';
import { degToDMS, normalizeDeg } from '../math/julian.ts';
import { computeAllGrahas, type NodeMode } from '../vedic/graha.ts';
import { computeLagnaAt } from '../vedic/lagna.ts';
import type { AyanamshaId } from '../vedic/ayanamsha.ts';
import type { BirthInput, BhavaCusp, NatalPlanetPosition } from './types.ts';

const PLANET_NAMES: Record<string, { english: string; sanskrit: string; hindi: string; symbol: string }> = {
  surya: { english: 'Sun', sanskrit: 'Sūrya', hindi: 'सूर्य', symbol: 'Su' },
  chandra: { english: 'Moon', sanskrit: 'Candra', hindi: 'चन्द्र', symbol: 'Mo' },
  mangal: { english: 'Mars', sanskrit: 'Maṅgala', hindi: 'मंगल', symbol: 'Ma' },
  budha: { english: 'Mercury', sanskrit: 'Budha', hindi: 'बुध', symbol: 'Me' },
  guru: { english: 'Jupiter', sanskrit: 'Guru', hindi: 'बृहस्पति', symbol: 'Ju' },
  shukra: { english: 'Venus', sanskrit: 'Śukra', hindi: 'शुक्र', symbol: 'Ve' },
  shani: { english: 'Saturn', sanskrit: 'Śani', hindi: 'शनि', symbol: 'Sa' },
  rahu: { english: 'Rahu', sanskrit: 'Rāhu', hindi: 'राहु', symbol: 'Ra' },
  ketu: { english: 'Ketu', sanskrit: 'Ketu', hindi: 'केतु', symbol: 'Ke' },
};

// Exaltation and Debilitation signs (0-indexed Rashi numbers 0..11)
const EXALTATION_SIGNS: Record<string, number> = {
  surya: 0,   // Aries
  chandra: 1, // Taurus
  mangal: 9,  // Capricorn
  budha: 5,   // Virgo
  guru: 3,    // Cancer
  shukra: 11, // Pisces
  shani: 6,   // Libra
  rahu: 1,    // Taurus (or Gemini)
  ketu: 7,    // Scorpio (or Sagittarius)
};

const DEBILITATION_SIGNS: Record<string, number> = {
  surya: 6,   // Libra
  chandra: 7, // Scorpio
  mangal: 3,  // Cancer
  budha: 11,  // Pisces
  guru: 9,    // Capricorn
  shukra: 5,  // Virgo
  shani: 0,   // Aries
  rahu: 7,    // Scorpio
  ketu: 1,    // Taurus
};

export function computeNatalChart(
  dateObj: Date,
  input: BirthInput
): {
  planets: NatalPlanetPosition[];
  lagna: ReturnType<typeof computeLagnaAt>;
  bhavaCusps: BhavaCusp[];
} {
  const ayan = input.ayanamshaId ?? 'LAHIRI';
  const nodeMode = input.nodeMode ?? 'TRUE_NODE';
  const houseSys = input.houseSystem ?? 'WholeSign';

  const lagna = computeLagnaAt(
    dateObj,
    input.latitudeDeg,
    input.longitudeDeg,
    input.timeZone,
    ayan,
    input.ghatiConvention ?? 'PROPORTIONAL_DINAMANA'
  );

  const grahaData = computeAllGrahas(dateObj, input.timeZone, ayan, nodeMode, true);
  const lagnaRashiIdx = lagna.currentRashi.number - 1; // 0..11

  const planets: NatalPlanetPosition[] = grahaData.grahas.map((g) => {
    const meta = PLANET_NAMES[g.key] ?? { english: g.english, sanskrit: g.sanskrit, hindi: g.hindi, symbol: g.key.slice(0, 2).toUpperCase() };
    const sidLon = normalizeDeg(g.siderealLongitudeDeg);
    const rashiIdx = Math.floor(sidLon / 30.0) % 12;
    const degInRashi = sidLon - rashiIdx * 30.0;
    const nakSpan = 360.0 / 27.0;
    const nakIdx = Math.floor(sidLon / nakSpan) % 27;
    const padaIdx = Math.floor((sidLon - nakIdx * nakSpan) / (nakSpan / 4.0)) % 4;

    // House calculation (Whole Sign by default: house 1 is Lagna sign)
    let house = ((rashiIdx - lagnaRashiIdx + 12) % 12) + 1;
    if (houseSys === 'Equal') {
      const ascDeg = lagna.siderealAscendantDeg;
      const diff = normalizeDeg(sidLon - ascDeg);
      house = Math.floor(diff / 30.0) + 1;
    }

    const isRetro = g.motionState === 'Retrograde';
    const isComb = g.isCombust;
    const isExalt = EXALTATION_SIGNS[g.key] === rashiIdx;
    const isDebilit = DEBILITATION_SIGNS[g.key] === rashiIdx;
    const isOwn = g.rashi.number === RASHIS[rashiIdx].number; // simplified own sign check

    let dignity: NatalPlanetPosition['dignity'] = 'Neutral';
    if (isExalt) dignity = 'Exalted';
    else if (isDebilit) dignity = 'Debilitated';
    else if (isOwn) dignity = 'Own Sign';

    return {
      key: g.key as NatalPlanetPosition['key'],
      english: meta.english,
      sanskrit: meta.sanskrit,
      hindi: meta.hindi,
      symbol: meta.symbol,
      tropicalLongitudeDeg: g.tropicalLongitudeDeg,
      siderealLongitudeDeg: sidLon,
      rashi: RASHIS[rashiIdx],
      degreeInRashi: degInRashi,
      degreeInRashiDms: degToDMS(degInRashi, true).formatted,
      nakshatra: NAKSHATRAS[nakIdx],
      pada: padaIdx + 1,
      padaSyllable: NAKSHATRAS[nakIdx].padas[padaIdx],
      house,
      bhava: house,
      speedDegPerDay: g.speedDegPerDay,
      motionDirection: isRetro ? 'Retrograde' : g.speedDegPerDay < 0 ? 'Retrograde' : 'Direct',
      isRetrograde: isRetro,
      isCombust: isComb,
      isExalted: isExalt,
      isDebilitated: isDebilit,
      isOwnSign: isOwn,
      isMooltrikona: false,
      dignity,
      retrogradeSymbol: isRetro ? '*' : '',
      combustSymbol: isComb ? '^' : '',
      exaltedSymbol: isExalt ? '↑' : '',
      debilitatedSymbol: isDebilit ? '↓' : '',
    };
  });

  // Build 12 Bhava cusps
  const bhavaCusps: BhavaCusp[] = [];
  for (let i = 1; i <= 12; i++) {
    const rIdx = (lagnaRashiIdx + i - 1) % 12;
    const rashi = RASHIS[rIdx];
    const cuspDeg = (lagna.siderealAscendantDeg + (i - 1) * 30.0) % 360.0;
    const occupants = planets.filter((p) => p.house === i);

    bhavaCusps.push({
      houseNumber: i,
      cuspDegreeDeg: cuspDeg,
      cuspDms: degToDMS(cuspDeg, true).formatted,
      rashi,
      degreeInRashi: cuspDeg - rIdx * 30.0,
      houseLord: { english: rashi.lord, sanskrit: rashi.lord, hindi: rashi.lordHindi },
      occupants,
      beginningDeg: rIdx * 30.0,
      middleDeg: rIdx * 30.0 + 15.0,
      endingDeg: (rIdx + 1) * 30.0,
    });
  }

  return {
    planets,
    lagna,
    bhavaCusps,
  };
}
