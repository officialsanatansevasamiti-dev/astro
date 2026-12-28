/**
 * DG KUNDLI ENGINE — Shodashvarga (All 16 Divisional Charts) Engine
 *
 * Implements precise traditional mathematical mapping rules for:
 * D1 (Rashi), D2 (Hora), D3 (Drekkana), D4 (Chaturthamsa), D7 (Saptamsa),
 * D9 (Navamsa), D10 (Dasamsa), D12 (Dwadashamsa), D16 (Shodashamsa),
 * D20 (Vimshamsa), D24 (Chaturvimshamsa), D27 (Saptavimshamsa),
 * D30 (Trimshamsa), D40 (Khavedamsa), D45 (Akshavedamsa), D60 (Shashtiamsa).
 */

import { RASHIS } from '../panchang/constants.ts';
import type { NatalPlanetPosition } from './types.ts';

export interface DivisionalPlacement {
  planetKey: string;
  planetName: string;
  longitudeDeg: number;
  rashiNumber: number; // 1..12
  rashiName: string;
  degreeInRashi: number;
}

export interface DivisionalChartResult {
  vargaId: 'D1' | 'D2' | 'D3' | 'D4' | 'D7' | 'D9' | 'D10' | 'D12' | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D40' | 'D45' | 'D60';
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  placements: DivisionalPlacement[];
  lagnaRashiNumber: number;
}

function computeVargaSign(sidLon: number, vargaId: string): number {
  const rashiIdx = Math.floor(sidLon / 30.0) % 12; // 0..11
  const degInRashi = sidLon - rashiIdx * 30.0;
  const signNum = rashiIdx + 1; // 1..12

  switch (vargaId) {
    case 'D1':
      return signNum;

    case 'D2': {
      // Hora: Odd signs (1,3,5,7,9,11): 0-15° -> Sun (Leo/5), 15-30° -> Moon (Cancer/4)
      // Even signs (2,4,6,8,10,12): 0-15° -> Moon (Cancer/4), 15-30° -> Sun (Leo/5)
      const isOdd = signNum % 2 !== 0;
      const isFirstHalf = degInRashi < 15.0;
      if (isOdd) {
        return isFirstHalf ? 5 : 4;
      } else {
        return isFirstHalf ? 4 : 5;
      }
    }

    case 'D3': {
      // Drekkana: 0-10° -> Same sign (1), 10-20° -> 5th sign, 20-30° -> 9th sign
      const part = Math.floor(degInRashi / 10.0);
      if (part === 0) return signNum;
      if (part === 1) return ((signNum + 3 - 1) % 12) + 1;
      return ((signNum + 7 - 1) % 12) + 1;
    }

    case 'D4': {
      // Chaturthamsa: Each sign into 4 parts of 7°30'
      const part = Math.floor(degInRashi / 7.5);
      return ((signNum + part * 3 - 1) % 12) + 1;
    }

    case 'D7': {
      // Saptamsa: Each sign into 7 parts (4°17'8.57")
      // Odd signs start from same sign; Even signs start from 7th sign
      const part = Math.floor(degInRashi / (30.0 / 7.0));
      const isOdd = signNum % 2 !== 0;
      const startSign = isOdd ? signNum : ((signNum + 6 - 1) % 12) + 1;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D9': {
      // Navamsa: Each sign into 9 parts of 3°20'
      // Movable (1,4,7,10) start from 1st; Fixed (2,5,8,11) start from 9th; Dual (3,6,9,12) start from 5th
      const part = Math.floor(degInRashi / (30.0 / 9.0));
      const mod = signNum % 3; // 1=Movable, 2=Fixed, 0=Dual
      let startSign = 1;
      if (mod === 1) startSign = signNum;
      else if (mod === 2) startSign = ((signNum + 8 - 1) % 12) + 1;
      else startSign = ((signNum + 4 - 1) % 12) + 1;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D10': {
      // Dasamsa: Each sign into 10 parts of 3°. Odd signs start from same sign, even signs from 9th.
      const part = Math.floor(degInRashi / 3.0);
      const isOdd = signNum % 2 !== 0;
      const startSign = isOdd ? signNum : ((signNum + 8 - 1) % 12) + 1;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D12': {
      // Dwadashamsa: Each sign into 12 parts of 2°30', starting from same sign
      const part = Math.floor(degInRashi / 2.5);
      return ((signNum + part - 1) % 12) + 1;
    }

    case 'D16': {
      // Shodashamsa: Each sign into 16 parts of 1°52'30".
      // Aries, Leo, Sagi start from Aries (1); Taurus, Virgo, Cap start from Leo (5); Gemini, Libra, Aquarius start from Sagi (9); Cancer, Scorpio, Pisces start from Aries (1).
      const part = Math.floor(degInRashi / (30.0 / 16.0));
      const element = (signNum - 1) % 4; // 0=Fire, 1=Earth, 2=Air, 3=Water
      let startSign = 1;
      if (element === 0) startSign = 1;
      else if (element === 1) startSign = 5;
      else if (element === 2) startSign = 9;
      else startSign = 1;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D20': {
      // Vimshamsa: Each sign into 20 parts of 1°30'.
      // Movable start from Aries (1), Fixed from Sagittarius (9), Dual from Leo (5).
      const part = Math.floor(degInRashi / 1.5);
      const mod = signNum % 3;
      let startSign = 1;
      if (mod === 1) startSign = 1;
      else if (mod === 2) startSign = 9;
      else startSign = 5;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D24': {
      // Chaturvimshamsa: Each sign into 24 parts of 1°15'. Odd from Leo (5), Even from Cancer (4).
      const part = Math.floor(degInRashi / (30.0 / 24.0));
      const isOdd = signNum % 2 !== 0;
      const startSign = isOdd ? 5 : 4;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D27': {
      // Saptavimshamsa (Nakshatramsa): Each sign into 27 parts of 1°06.66'.
      // Fire starts from Aries (1), Earth from Cancer (4), Air from Libra (7), Water from Capricorn (10).
      const part = Math.floor(degInRashi / (30.0 / 27.0));
      const element = (signNum - 1) % 4;
      const startSign = [1, 4, 7, 10][element];
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D30': {
      // Trimshamsa: Odd signs: 0-5° Mars (1), 5-10° Saturn (11), 10-18° Jupiter (9), 18-25° Mercury (3), 25-30° Venus (7)
      // Even signs: 0-5° Venus (7), 5-12° Mercury (3), 12-20° Jupiter (9), 20-25° Saturn (11), 25-30° Mars (1)
      const isOdd = signNum % 2 !== 0;
      if (isOdd) {
        if (degInRashi < 5) return 1;
        if (degInRashi < 10) return 11;
        if (degInRashi < 18) return 9;
        if (degInRashi < 25) return 3;
        return 7;
      } else {
        if (degInRashi < 5) return 7;
        if (degInRashi < 12) return 3;
        if (degInRashi < 20) return 9;
        if (degInRashi < 25) return 11;
        return 1;
      }
    }

    case 'D40': {
      // Khavedamsa: Each sign into 40 parts of 45'. Odd from Aries (1), Even from Libra (7).
      const part = Math.floor(degInRashi / (30.0 / 40.0));
      const isOdd = signNum % 2 !== 0;
      const startSign = isOdd ? 1 : 7;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D45': {
      // Akshavedamsa: Each sign into 45 parts of 40'. Movable from Aries (1), Fixed from Leo (5), Dual from Sagittarius (9).
      const part = Math.floor(degInRashi / (30.0 / 45.0));
      const mod = signNum % 3;
      let startSign = 1;
      if (mod === 1) startSign = 1;
      else if (mod === 2) startSign = 5;
      else startSign = 9;
      return ((startSign + part - 1) % 12) + 1;
    }

    case 'D60': {
      // Shashtiamsa: Each sign into 60 parts of 30', starting from same sign
      const part = Math.floor(degInRashi / 0.5);
      return ((signNum + part - 1) % 12) + 1;
    }

    default:
      return signNum;
  }
}

const VARGA_METADATA: Array<{ id: DivisionalChartResult['vargaId']; nameEn: string; nameHi: string; desc: string }> = [
  { id: 'D1', nameEn: 'Rashi (D1)', nameHi: 'राशि (डी1)', desc: 'Main natal chart for physical body, overall life & environment.' },
  { id: 'D2', nameEn: 'Hora (D2)', nameHi: 'होरा (डी2)', desc: 'Wealth, financial standing and family assets.' },
  { id: 'D3', nameEn: 'Drekkana (D3)', nameHi: 'द्रेक्काण (डी3)', desc: 'Siblings, courage, vitality and enterprise.' },
  { id: 'D4', nameEn: 'Chaturthamsa (D4)', nameHi: 'चतुर्थांश (डी4)', desc: 'Property, immovable assets, residence and fortune.' },
  { id: 'D7', nameEn: 'Saptamsa (D7)', nameHi: 'सप्तांश (डी7)', desc: 'Children, progeny, creativity and lineage.' },
  { id: 'D9', nameEn: 'Navamsa (D9)', nameHi: 'नवांश (डी9)', desc: 'Soul purpose, marriage, partnerships and inner strength.' },
  { id: 'D10', nameEn: 'Dasamsa (D10)', nameHi: 'दशमांश (डी10)', desc: 'Career, profession, status and public achievements.' },
  { id: 'D12', nameEn: 'Dwadashamsa (D12)', nameHi: 'द्वादशांश (डी12)', desc: 'Parents, ancestry and ancestral karma.' },
  { id: 'D16', nameEn: 'Shodashamsa (D16)', nameHi: 'षोडशांश (डी16)', desc: 'Vehicles, pleasures, comforts and happiness.' },
  { id: 'D20', nameEn: 'Vimshamsa (D20)', nameHi: 'विंशांश (डी20)', desc: 'Spiritual progress, devotion and religious pursuits.' },
  { id: 'D24', nameEn: 'Chaturvimshamsa (D24)', nameHi: 'चतुर्विंशांश (डी24)', desc: 'Education, learning, skills and academic knowledge.' },
  { id: 'D27', nameEn: 'Saptavimshamsa (D27)', nameHi: 'सप्तविंशांश (डी27)', desc: 'Inner strength, physical constitution and weaknesses.' },
  { id: 'D30', nameEn: 'Trimshamsa (D30)', nameHi: 'त्रिंशांश (डी30)', desc: 'Misfortunes, obstacles, ethics and character.' },
  { id: 'D40', nameEn: 'Khavedamsa (D40)', nameHi: 'खवेदांश (डी40)', desc: 'Auspicious and inauspicious events, heritage.' },
  { id: 'D45', nameEn: 'Akshavedamsa (D45)', nameHi: 'अक्षवेदांश (डी45)', desc: 'General well-being, moral conduct and integrity.' },
  { id: 'D60', nameEn: 'Shashtiamsa (D60)', nameHi: 'षष्ट्यंश (डी60)', desc: 'Past-life karma, deep destiny and overall fate.' },
];

export function computeShodashvarga(
  planets: NatalPlanetPosition[],
  lagnaSiderealDeg: number
): DivisionalChartResult[] {
  return VARGA_METADATA.map((meta) => {
    const lagnaSignNum = computeVargaSign(lagnaSiderealDeg, meta.id);
    const placements: DivisionalPlacement[] = planets.map((p) => {
      const vSignNum = computeVargaSign(p.siderealLongitudeDeg, meta.id);
      const rashi = RASHIS[vSignNum - 1];
      return {
        planetKey: p.key,
        planetName: p.english,
        longitudeDeg: p.siderealLongitudeDeg,
        rashiNumber: vSignNum,
        rashiName: rashi.sanskrit,
        degreeInRashi: p.degreeInRashi,
      };
    });

    return {
      vargaId: meta.id,
      nameEn: meta.nameEn,
      nameHi: meta.nameHi,
      descriptionEn: meta.desc,
      placements,
      lagnaRashiNumber: lagnaSignNum,
    };
  });
}
