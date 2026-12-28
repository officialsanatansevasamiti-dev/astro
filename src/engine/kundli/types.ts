/**
 * DG KUNDLI ENGINE — Core Types & Interfaces
 */

import type { NakshatraMeta, RashiMeta } from '../panchang/constants.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import type { AyanamshaId } from '../vedic/ayanamsha.ts';
import type { NodeMode } from '../vedic/graha.ts';

export interface BirthInput {
  name: string;
  gender?: 'Male' | 'Female' | 'Other';
  date: string; // YYYY-MM-DD
  time: string; // HH:mm:ss
  timeZone: string; // IANA
  latitudeDeg: number;
  longitudeDeg: number;
  elevationMeters: number;
  locationName: string;
  stateOrUt?: string;
  district?: string;
  ayanamshaId?: AyanamshaId;
  houseSystem?: 'WholeSign' | 'Equal' | 'Sripati';
  nodeMode?: NodeMode;
  ghatiConvention?: GhatiConvention;
}

export interface KundliProfile {
  kundliId: string;
  input: BirthInput;
  createdAt: string;
  engineVersion: string;
}

export interface NatalPlanetPosition {
  key: 'surya' | 'chandra' | 'mangal' | 'budha' | 'guru' | 'shukra' | 'shani' | 'rahu' | 'ketu';
  english: string;
  sanskrit: string;
  hindi: string;
  symbol: string;
  tropicalLongitudeDeg: number;
  siderealLongitudeDeg: number;
  rashi: RashiMeta;
  degreeInRashi: number;
  degreeInRashiDms: string;
  nakshatra: NakshatraMeta;
  pada: number;
  padaSyllable: string;
  house: number; // 1..12
  bhava: number;
  speedDegPerDay: number;
  motionDirection: 'Direct' | 'Retrograde' | 'Stationary';
  isRetrograde: boolean;
  isCombust: boolean;
  isExalted: boolean;
  isDebilitated: boolean;
  isOwnSign: boolean;
  isMooltrikona: boolean;
  dignity: 'Exalted' | 'Mooltrikona' | 'Own Sign' | 'Great Friend' | 'Friend' | 'Neutral' | 'Enemy' | 'Great Enemy' | 'Debilitated';
  retrogradeSymbol: string; // '*' or ''
  combustSymbol: string; // '^' or ''
  exaltedSymbol: string; // '↑' or ''
  debilitatedSymbol: string; // '↓' or ''
}

export interface BhavaCusp {
  houseNumber: number; // 1..12
  cuspDegreeDeg: number;
  cuspDms: string;
  rashi: RashiMeta;
  degreeInRashi: number;
  houseLord: { english: string; sanskrit: string; hindi: string };
  occupants: NatalPlanetPosition[];
  beginningDeg: number;
  middleDeg: number;
  endingDeg: number;
}
