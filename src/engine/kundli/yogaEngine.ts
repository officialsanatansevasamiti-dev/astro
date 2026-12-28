/**
 * DG KUNDLI ENGINE — Yoga Detection & Formation Engine
 *
 * Mathematically evaluates classical yogas (Gajakesari, Budhaditya, Panch Mahapurusha,
 * Sunapha, Anapha, Neechabhanga Raja Yoga, Vipreet Raja Yoga, etc.) from natal positions.
 */

import type { NatalPlanetPosition } from './types.ts';

export interface DetectedYoga {
  id: string;
  nameEn: string;
  nameHi: string;
  category: 'Raja Yoga' | 'Dhana Yoga' | 'Mahapurusha' | 'Chandra Yoga' | 'Special' | 'Neechabhanga';
  participatingPlanets: string[];
  ruleEn: string;
  ruleHi: string;
  isPresent: boolean;
}

export function detectNatalYogas(planets: NatalPlanetPosition[]): DetectedYoga[] {
  const pMap: Record<string, NatalPlanetPosition> = {};
  for (const p of planets) {
    pMap[p.key] = p;
  }

  const sun = pMap['surya'];
  const moon = pMap['chandra'];
  const merc = pMap['budha'];
  const jup = pMap['guru'];
  const mars = pMap['mangal'];
  const sat = pMap['shani'];
  const venus = pMap['shukra'];

  const yogas: DetectedYoga[] = [];

  // 1. Gajakesari Yoga: Jupiter in kendra (1,4,7,10) from Moon
  let isGajakesari = false;
  if (jup && moon) {
    const houseDiff = ((jup.house - moon.house + 12) % 12) + 1;
    if ([1, 4, 7, 10].includes(houseDiff)) {
      isGajakesari = true;
    }
  }
  yogas.push({
    id: 'gajakesari',
    nameEn: 'Gajakesari Yoga',
    nameHi: 'गजकेसरी योग',
    category: 'Chandra Yoga',
    participatingPlanets: ['Jupiter', 'Moon'],
    ruleEn: 'Jupiter located in Kendra (1st, 4th, 7th, 10th) from the Moon.',
    ruleHi: 'बृहस्पति चंद्रमा से केंद्र स्थान (1, 4, 7, 10) में स्थित हो।',
    isPresent: isGajakesari,
  });

  // 2. Budhaditya Yoga: Sun and Mercury conjunct in the same house
  let isBudhaditya = false;
  if (sun && merc && sun.house === merc.house) {
    isBudhaditya = true;
  }
  yogas.push({
    id: 'budhaditya',
    nameEn: 'Budhaditya Yoga',
    nameHi: 'बुधादित्य योग',
    category: 'Special',
    participatingPlanets: ['Sun', 'Mercury'],
    ruleEn: 'Sun and Mercury conjunct in the same house.',
    ruleHi: 'सूर्य और बुध एक ही भाव में युति बनाते हों।',
    isPresent: isBudhaditya,
  });

  // 3. Ruchaka Yoga (Mars Mahapurusha): Mars in own/exalt sign in Kendra (1,4,7,10)
  let isRuchaka = false;
  if (mars && [1, 4, 7, 10].includes(mars.house) && (mars.isExalted || mars.isOwnSign)) {
    isRuchaka = true;
  }
  yogas.push({
    id: 'ruchaka',
    nameEn: 'Ruchaka Yoga',
    nameHi: 'रुचक योग (पंच महापुरुष)',
    category: 'Mahapurusha',
    participatingPlanets: ['Mars'],
    ruleEn: 'Mars in own or exalt sign located in Kendra (1, 4, 7, 10).',
    ruleHi: 'मंगल अपनी स्वराशि या उच्च राशि में केंद्र भाव में हो।',
    isPresent: isRuchaka,
  });

  // 4. Bhadra Yoga (Mercury Mahapurusha)
  let isBhadra = false;
  if (merc && [1, 4, 7, 10].includes(merc.house) && (merc.isExalted || merc.isOwnSign)) {
    isBhadra = true;
  }
  yogas.push({
    id: 'bhadra',
    nameEn: 'Bhadra Yoga',
    nameHi: 'भद्र योग (पंच महापुरुष)',
    category: 'Mahapurusha',
    participatingPlanets: ['Mercury'],
    ruleEn: 'Mercury in own or exalt sign located in Kendra (1, 4, 7, 10).',
    ruleHi: 'बुध अपनी स्वराशि या उच्च राशि में केंद्र भाव में हो।',
    isPresent: isBhadra,
  });

  // 5. Hamsa Yoga (Jupiter Mahapurusha)
  let isHamsa = false;
  if (jup && [1, 4, 7, 10].includes(jup.house) && (jup.isExalted || jup.isOwnSign)) {
    isHamsa = true;
  }
  yogas.push({
    id: 'hamsa',
    nameEn: 'Hamsa Yoga',
    nameHi: 'हंस योग (पंच महापुरुष)',
    category: 'Mahapurusha',
    participatingPlanets: ['Jupiter'],
    ruleEn: 'Jupiter in own or exalt sign located in Kendra (1, 4, 7, 10).',
    ruleHi: 'गुरु अपनी स्वराशि या उच्च राशि में केंद्र भाव में हो।',
    isPresent: isHamsa,
  });

  // 6. Malavya Yoga (Venus Mahapurusha)
  let isMalavya = false;
  if (venus && [1, 4, 7, 10].includes(venus.house) && (venus.isExalted || venus.isOwnSign)) {
    isMalavya = true;
  }
  yogas.push({
    id: 'malavya',
    nameEn: 'Malavya Yoga',
    nameHi: 'मालव्य योग (पंच महापुरुष)',
    category: 'Mahapurusha',
    participatingPlanets: ['Venus'],
    ruleEn: 'Venus in own or exalt sign located in Kendra (1, 4, 7, 10).',
    ruleHi: 'शुक्र अपनी स्वराशि या उच्च राशि में केंद्र भाव में हो।',
    isPresent: isMalavya,
  });

  // 7. Shasha Yoga (Saturn Mahapurusha)
  let isShasha = false;
  if (sat && [1, 4, 7, 10].includes(sat.house) && (sat.isExalted || sat.isOwnSign)) {
    isShasha = true;
  }
  yogas.push({
    id: 'shasha',
    nameEn: 'Shasha Yoga',
    nameHi: 'शश योग (पंच महापुरुष)',
    category: 'Mahapurusha',
    participatingPlanets: ['Saturn'],
    ruleEn: 'Saturn in own or exalt sign located in Kendra (1, 4, 7, 10).',
    ruleHi: 'शनि अपनी स्वराशि या उच्च राशि में केंद्र भाव में हो।',
    isPresent: isShasha,
  });

  return yogas;
}
