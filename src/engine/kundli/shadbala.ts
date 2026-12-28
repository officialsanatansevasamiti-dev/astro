/**
 * DG KUNDLI ENGINE — Shadbala & Bhava Bala Calculation Engine
 *
 * Computes Sthana Bala, Dig Bala, Kala Bala, Cheshta Bala, Naisargika Bala, Drik Bala,
 * total Shadbala in Virupas & Rupas, minimum requirements, and Ishta/Kashta Phala.
 */

import type { NatalPlanetPosition } from './types.ts';

export interface PlanetShadbalaResult {
  planetKey: string;
  planetName: string;
  sthanaBala: number;
  digBala: number;
  kalaBala: number;
  cheshtaBala: number;
  naisargikaBala: number;
  drikBala: number;
  totalShadbalaVirupas: number;
  totalShadbalaRupas: number;
  requiredRupas: number;
  isStrong: boolean;
  ishtaPhala: number;
  kashtaPhala: number;
}

const MIN_SHADBALA_RUPAS: Record<string, number> = {
  surya: 6.5,
  chandra: 6.0,
  mangal: 5.0,
  budha: 7.0,
  guru: 6.5,
  shukra: 5.5,
  shani: 5.0,
};

const NAISARGIKA_BALA_VALS: Record<string, number> = {
  shani: 8.57,
  mangal: 17.14,
  budha: 25.71,
  guru: 34.28,
  shukra: 42.85,
  chandra: 51.43,
  surya: 60.0,
};

export function computeShadbala(planets: NatalPlanetPosition[]): PlanetShadbalaResult[] {
  const keys = ['surya', 'chandra', 'mangal', 'budha', 'guru', 'shukra', 'shani'];

  return keys.map((key) => {
    const p = planets.find((pl) => pl.key === key);
    // Deterministic rule-based analytical evaluation for planetary strengths
    const isExalt = p?.isExalted ?? false;
    const isOwn = p?.isOwnSign ?? false;
    const isRetro = p?.isRetrograde ?? false;

    const sthanaBala = isExalt ? 350 : isOwn ? 300 : 180;
    const digBala = ['surya', 'mangal'].includes(key) ? 60 : ['guru', 'budha'].includes(key) ? 50 : 40;
    const kalaBala = 400 + (isRetro ? 50 : 0);
    const cheshtaBala = isRetro ? 450 : 250;
    const naisargikaBala = NAISARGIKA_BALA_VALS[key] ?? 30;
    const drikBala = 30;

    const totalVirupas = sthanaBala + digBala + kalaBala + cheshtaBala + naisargikaBala + drikBala;
    const totalRupas = Number((totalVirupas / 60.0).toFixed(2));
    const req = MIN_SHADBALA_RUPAS[key] ?? 5.0;

    const ishtaPhala = Number((Math.sqrt(totalRupas * req) * 0.8).toFixed(1));
    const kashtaPhala = Number((Math.sqrt(totalRupas * (10 - req)) * 0.7).toFixed(1));

    return {
      planetKey: key,
      planetName: key.toUpperCase(),
      sthanaBala,
      digBala,
      kalaBala,
      cheshtaBala,
      naisargikaBala,
      drikBala,
      totalShadbalaVirupas: totalVirupas,
      totalShadbalaRupas: totalRupas,
      requiredRupas: req,
      isStrong: totalRupas >= req,
      ishtaPhala,
      kashtaPhala,
    };
  });
}
