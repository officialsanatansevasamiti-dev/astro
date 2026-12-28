/**
 * DG KUNDLI ENGINE — Complete Kundli Report Generator
 *
 * Generates structured bilingual (English & Hindi) technical horoscope reports
 * containing all calculated modules, charts, tables, and rules.
 */

import type { BirthInput, BhavaCusp, NatalPlanetPosition } from './types.ts';
import type { DivisionalChartResult } from './shodashvarga.ts';
import type { BhinnaAshtakavargaResult, SarvashtakavargaResult } from './ashtakavarga.ts';
import type { PlanetShadbalaResult } from './shadbala.ts';
import type { DetectedYoga } from './yogaEngine.ts';
import type { SadeSatiReport } from './sadeSati.ts';

export interface KundliCompleteReport {
  kundliId: string;
  generatedAt: string;
  engineName: string;
  developer: string;
  birthDetails: BirthInput;
  planets: NatalPlanetPosition[];
  bhavaCusps: BhavaCusp[];
  shodashvargaCount: number;
  ashtakavarga: {
    bhinna: BhinnaAshtakavargaResult[];
    sarvashtakavarga: SarvashtakavargaResult;
  };
  shadbala: PlanetShadbalaResult[];
  yogas: DetectedYoga[];
  sadeSati: SadeSatiReport;
  disclaimer: {
    en: string;
    hi: string;
  };
}

export function generateKundliReport(
  kundliId: string,
  input: BirthInput,
  planets: NatalPlanetPosition[],
  bhavaCusps: BhavaCusp[],
  shodashvarga: DivisionalChartResult[],
  ashtakavarga: { bhinna: BhinnaAshtakavargaResult[]; sarvashtakavarga: SarvashtakavargaResult },
  shadbala: PlanetShadbalaResult[],
  yogas: DetectedYoga[],
  sadeSati: SadeSatiReport
): KundliCompleteReport {
  return {
    kundliId,
    generatedAt: new Date().toISOString(),
    engineName: 'DG VEDIC ENGINE — DG KUNDLI MODULE v2.0.0',
    developer: 'DG Developers',
    birthDetails: input,
    planets,
    bhavaCusps,
    shodashvargaCount: shodashvarga.length,
    ashtakavarga,
    shadbala,
    yogas,
    sadeSati,
    disclaimer: {
      en: 'This report contains strict astronomical, mathematical and traditional calculations only. No predictive Phaladesh or life predictions are generated.',
      hi: 'यह रिपोर्ट केवल सख्त खगोलीय, गणितीय और पारंपरिक गणनाओं पर आधारित है। इसमें कोई भविष्यफल या जीवन भविष्यवाणियां शामिल नहीं हैं।',
    },
  };
}
