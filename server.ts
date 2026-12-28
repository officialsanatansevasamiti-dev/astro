/**
 * DG VEDIC ENGINE — Versioned REST API & Full-Stack Server
 *
 * Serves:
 * - /api/v1/* Independent Astronomical & Vedic Panchang REST API
 * - LRU result cache & in-memory calculation audit log
 * - Vite dev middleware in development / static dist bundle in production on Port 3000
 */

import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  INDIA_GEO_DATABASE,
  getStatesAndUTsSummary,
  searchLocations,
  validateGeoRecord,
} from './src/engine/data/indiaGeo.ts';
import { TRADITIONAL_RULE_DATABASE } from './src/engine/data/ruleDatabase.ts';
import {
  computeMoonDayEvents,
  computePlanetDayRiseSet,
  computeSunDayEvents,
} from './src/engine/math/riseSet.ts';
import {
  getLocalDateString,
  localDateTimeToUtcDate,
} from './src/engine/math/timeScales.ts';
import { computeChoghadiyaAt } from './src/engine/muhurta/choghadiya.ts';
import { computeDoGhatiMuhurtaAt } from './src/engine/muhurta/doGhatiMuhurta.ts';
import { computeHoraAt } from './src/engine/muhurta/hora.ts';
import {
  TRADITION_PROFILES,
  computeMuhurtasAt,
  type TraditionProfileId,
} from './src/engine/muhurta/muhurta.ts';
import { computeCalendarAt } from './src/engine/panchang/calendar.ts';
import { RASHIS } from './src/engine/panchang/constants.ts';
import {
  computeMonthlyBhadra,
  computeMonthlyPanchak,
  computeWeeklyRahuKaal,
} from './src/engine/panchang/monthlySchedules.ts';
import { computePanchangAt } from './src/engine/panchang/panchangCore.ts';
import {
  computeChandraBala,
  computeSpecialYogas,
  computeTaraBala,
  computeTaraChandraLists,
} from './src/engine/panchang/specialYogas.ts';
import {
  ghatiPalaToTimestamp,
  timestampToGhatiPala,
  type GhatiConvention,
} from './src/engine/time/ghatiPala.ts';
import { AYANAMSHA_PROFILES, type AyanamshaId } from './src/engine/vedic/ayanamsha.ts';
import { computeAllGrahas, type NodeMode } from './src/engine/vedic/graha.ts';
import {
  computeDailyLagnaIntervals,
  computeLagnaAt,
  computeSunriseLagna,
} from './src/engine/vedic/lagna.ts';
import { computeNatalChart } from './src/engine/kundli/navagrahaKundli.ts';
import { computeShodashvarga } from './src/engine/kundli/shodashvarga.ts';
import { computeAshtakavargaSystem } from './src/engine/kundli/ashtakavarga.ts';
import { computeShadbala } from './src/engine/kundli/shadbala.ts';
import { computeVimshottari, computeJaiminiKarakas } from './src/engine/kundli/dasha.ts';
import { detectNatalYogas } from './src/engine/kundli/yogaEngine.ts';
import { computeSadeSati } from './src/engine/kundli/sadeSati.ts';
import { generateKundliReport } from './src/engine/kundli/reportGenerator.ts';
import {
  getDailyPanchang,
  getMomentStatus,
  getMonthlyPanchang,
  getYearlyPanchang,
} from './src/engine/vedicEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

// In-memory LRU Cache (max 150 entries) & Calculation Logs (max 100 entries)
const responseCache = new Map<string, { expiresAt: number; payload: unknown }>();
const calculationLogs: Array<{
  id: string;
  endpoint: string;
  timestampUtc: string;
  durationMs: number;
  cacheHit: boolean;
  params: Record<string, unknown>;
}> = [];
const apiKeys: Array<{
  id: string;
  label: string;
  keyPrefix: string;
  createdUtc: string;
}> = [
  {
    id: 'default-open',
    label: 'Public Workbench Key',
    keyPrefix: 'dgv_public_****',
    createdUtc: new Date().toISOString(),
  },
];

function cachedCompute<T>(
  cacheKey: string,
  ttlMs: number,
  endpoint: string,
  params: Record<string, unknown>,
  fn: () => T
): { data: T; cacheHit: boolean; durationMs: number } {
  const start = performance.now();
  const now = Date.now();
  const hit = responseCache.get(cacheKey);
  if (hit && hit.expiresAt > now) {
    const durationMs = Number((performance.now() - start).toFixed(2));
    recordLog(endpoint, durationMs, true, params);
    return { data: hit.payload as T, cacheHit: true, durationMs };
  }

  const data = fn();
  if (responseCache.size > 150) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  responseCache.set(cacheKey, { expiresAt: now + ttlMs, payload: data });
  const durationMs = Number((performance.now() - start).toFixed(2));
  recordLog(endpoint, durationMs, false, params);
  return { data, cacheHit: false, durationMs };
}

function recordLog(
  endpoint: string,
  durationMs: number,
  cacheHit: boolean,
  params: Record<string, unknown>
) {
  calculationLogs.unshift({
    id: crypto.randomUUID().slice(0, 8),
    endpoint,
    timestampUtc: new Date().toISOString(),
    durationMs,
    cacheHit,
    params,
  });
  if (calculationLogs.length > 100) calculationLogs.pop();
}

function parseQueryParams(req: Request) {
  const q = req.query;
  const locationId = typeof q.locationId === 'string' ? q.locationId : undefined;
  const matchedLoc = locationId
    ? INDIA_GEO_DATABASE.find((l) => l.id === locationId)
    : undefined;

  const lat = q.lat !== undefined ? Number(q.lat) : matchedLoc?.latitudeDeg ?? 23.1765; // Default: Ujjain
  const lon = q.lon !== undefined ? Number(q.lon) : matchedLoc?.longitudeDeg ?? 75.7885;
  const tz =
    typeof q.tz === 'string' && q.tz.trim()
      ? q.tz.trim()
      : matchedLoc?.timeZone ?? 'Asia/Kolkata';
  const locationName =
    typeof q.locationName === 'string' && q.locationName.trim()
      ? q.locationName.trim()
      : matchedLoc?.name ?? 'Ujjain (Reference)';

  const safeLat = Number.isFinite(lat) ? Math.max(-89.5, Math.min(89.5, lat)) : 23.1765;
  const safeLon = Number.isFinite(lon) ? Math.max(-180, Math.min(180, lon)) : 75.7885;

  const ayanamshaRaw = typeof q.ayanamsha === 'string' ? q.ayanamsha.toUpperCase() : 'LAHIRI';
  const ayanamshaId = (
    ayanamshaRaw in AYANAMSHA_PROFILES ? ayanamshaRaw : 'LAHIRI'
  ) as AyanamshaId;

  const profileRaw = typeof q.profile === 'string' ? q.profile.toUpperCase() : 'DRIK_NORTH_PURNIMANTA';
  const traditionProfileId = (
    profileRaw in TRADITION_PROFILES ? profileRaw : 'DRIK_NORTH_PURNIMANTA'
  ) as TraditionProfileId;

  const convRaw = typeof q.convention === 'string' ? q.convention.toUpperCase() : 'PROPORTIONAL_DINAMANA';
  const ghatiConvention = (
    convRaw === 'FIXED_TRADITIONAL' ? 'FIXED_TRADITIONAL' : 'PROPORTIONAL_DINAMANA'
  ) as GhatiConvention;

  const nodeRaw = typeof q.nodeMode === 'string' ? q.nodeMode.toUpperCase() : 'TRUE_NODE';
  const nodeMode = (nodeRaw === 'MEAN_NODE' ? 'MEAN_NODE' : 'TRUE_NODE') as NodeMode;

  let dateObj = new Date();
  if (typeof q.iso === 'string' && q.iso.trim()) {
    const parsed = new Date(q.iso.trim());
    if (!Number.isNaN(parsed.getTime())) dateObj = parsed;
  } else if (typeof q.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.date.trim())) {
    const timeStr =
      typeof q.time === 'string' && /^\d{2}:\d{2}(:\d{2})?$/.test(q.time.trim())
        ? q.time.trim()
        : '12:00:00';
    dateObj = localDateTimeToUtcDate(q.date.trim(), timeStr, tz);
  }

  const dateStr =
    typeof q.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.date.trim())
      ? q.date.trim()
      : getLocalDateString(dateObj, tz);

  const janmaNakshatraNum = q.janmaNakshatra ? Number(q.janmaNakshatra) : 1;
  const janmaRashiNum = q.janmaRashi ? Number(q.janmaRashi) : 1;

  return {
    dateObj,
    dateStr,
    latitudeDeg: safeLat,
    longitudeDeg: safeLon,
    timeZone: tz,
    locationName,
    ayanamshaId,
    traditionProfileId,
    ghatiConvention,
    nodeMode,
    janmaNakshatraNum: Number.isFinite(janmaNakshatraNum) ? janmaNakshatraNum : 1,
    janmaRashiNum: Number.isFinite(janmaRashiNum) ? janmaRashiNum : 1,
  };
}

function sendApi(res: Response, data: unknown, meta?: Record<string, unknown>) {
  res.json({
    apiVersion: 'v1',
    engine: 'DG VEDIC ENGINE',
    developer: 'DG Developers',
    generatedUtc: new Date().toISOString(),
    ...meta,
    data,
  });
}

async function createServer() {
  const app = express();
  app.use(express.json());

  const api = express.Router();

  api.get('/health', (_req, res) => {
    sendApi(res, {
      status: 'operational',
      modules: [
        'math-foundation',
        'solar-lunar-planetary-ephemeris',
        'vedic-ayanamsha-graha',
        'panchang-5-limbs',
        'ghati-pala-bidirectional',
        'choghadiya',
        'hora-24h',
        'do-ghati-30-muhurta',
        'weekly-rahu-kaal',
        'monthly-panchak-bhadra',
        'lagna',
        'muhurta-profiles',
        'calendar-special-yogas',
        'india-geo-db',
        'traditional-rule-db',
      ],
      geoRecords: INDIA_GEO_DATABASE.length,
      rulesCount: TRADITIONAL_RULE_DATABASE.length,
    });
  });

  // PART 12: EVERY MOMENT CALCULATION API
  api.get('/time/current-status', (req, res) => {
    const p = parseQueryParams(req);
    const now = new Date();
    const status = getMomentStatus({
      date: now,
      latitudeDeg: p.latitudeDeg,
      longitudeDeg: p.longitudeDeg,
      timeZone: p.timeZone,
      locationName: p.locationName,
      ayanamshaId: p.ayanamshaId,
      traditionProfileId: p.traditionProfileId,
      ghatiConvention: p.ghatiConvention,
      nodeMode: p.nodeMode,
      janmaNakshatraNum: p.janmaNakshatraNum,
      janmaRashiNum: p.janmaRashiNum,
    });
    recordLog('/api/v1/time/current-status', 0, false, { lat: p.latitudeDeg, lon: p.longitudeDeg });
    sendApi(res, status);
  });

  api.get('/time/status-at', (req, res) => {
    const p = parseQueryParams(req);
    const key = `status-at:${p.dateObj.toISOString()}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${p.ghatiConvention}:${p.nodeMode}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      60_000,
      '/api/v1/time/status-at',
      { iso: p.dateObj.toISOString(), lat: p.latitudeDeg, lon: p.longitudeDeg },
      () =>
        getMomentStatus({
          date: p.dateObj,
          latitudeDeg: p.latitudeDeg,
          longitudeDeg: p.longitudeDeg,
          timeZone: p.timeZone,
          locationName: p.locationName,
          ayanamshaId: p.ayanamshaId,
          traditionProfileId: p.traditionProfileId,
          ghatiConvention: p.ghatiConvention,
          nodeMode: p.nodeMode,
          janmaNakshatraNum: p.janmaNakshatraNum,
          janmaRashiNum: p.janmaRashiNum,
        })
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });

  api.get('/time/next-transitions', (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({
      date: p.dateObj,
      latitudeDeg: p.latitudeDeg,
      longitudeDeg: p.longitudeDeg,
      timeZone: p.timeZone,
      locationName: p.locationName,
      ayanamshaId: p.ayanamshaId,
      traditionProfileId: p.traditionProfileId,
      ghatiConvention: p.ghatiConvention,
      nodeMode: p.nodeMode,
    });
    sendApi(res, {
      referenceUtc: p.dateObj.toISOString(),
      referenceLocal: status.timeScales.localFormatted,
      observer: status.observer,
      nextTransitions: status.nextTransitions,
    });
  });

  // PART 13 & 16: PANCHANG ENDPOINTS
  api.get('/panchang/daily', (req, res) => {
    const p = parseQueryParams(req);
    const key = `daily:${p.dateStr}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${p.ghatiConvention}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      300_000,
      '/api/v1/panchang/daily',
      { date: p.dateStr, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getDailyPanchang(p.dateStr, p)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });

  api.get('/panchang/monthly', (req, res) => {
    const p = parseQueryParams(req);
    const nowLocal = p.dateStr.split('-').map(Number);
    const year = req.query.year ? Number(req.query.year) : nowLocal[0];
    const month = req.query.month ? Number(req.query.month) : nowLocal[1];
    const compact = req.query.compact === 'true';

    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
      res.status(400).json({ error: 'Invalid year or month (1..12).' });
      return;
    }

    const key = `monthly:${year}-${month}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${compact}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      600_000,
      '/api/v1/panchang/monthly',
      { year, month, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getMonthlyPanchang(year, month, p, !compact)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });

  api.get('/panchang/yearly', (req, res) => {
    const p = parseQueryParams(req);
    const year = req.query.year ? Number(req.query.year) : Number(p.dateStr.slice(0, 4));
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      res.status(400).json({ error: 'Year must be between 1900 and 2100.' });
      return;
    }
    const key = `yearly:${year}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      3600_000,
      '/api/v1/panchang/yearly',
      { year, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getYearlyPanchang(year, p)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });

  // MODULAR ENDPOINTS
  api.get('/tithi', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, { tithi: pan.tithi, atSunrise: pan.atSunrise.tithi, atSunset: pan.atSunset.tithi });
  });

  api.get('/nakshatra', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, { nakshatra: pan.nakshatra, pada: pan.pada, atSunrise: pan.atSunrise.nakshatra, atSunset: pan.atSunset.nakshatra });
  });

  api.get('/pada', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.pada);
  });

  api.get('/yoga', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.yoga);
  });

  api.get('/karana', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.karana);
  });

  api.get('/choghadiya', (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeChoghadiyaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ghatiConvention));
  });

  api.get('/hora', (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeHoraAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ghatiConvention));
  });

  api.get('/do-ghati-muhurta', (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeDoGhatiMuhurtaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ghatiConvention));
  });

  api.get('/rahu-kaal/weekly', (req, res) => {
    const p = parseQueryParams(req);
    const key = `rahu-weekly:${p.dateStr}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ghatiConvention}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      300_000,
      '/api/v1/rahu-kaal/weekly',
      { startDate: p.dateStr, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => computeWeeklyRahuKaal(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ghatiConvention)
    );
    sendApi(res, { startDate: p.dateStr, days: data }, { cacheHit, computeMs: durationMs });
  });

  api.get('/panchak/monthly', (req, res) => {
    const p = parseQueryParams(req);
    const nowLocal = p.dateStr.split('-').map(Number);
    const year = req.query.year ? Number(req.query.year) : nowLocal[0];
    const month = req.query.month ? Number(req.query.month) : nowLocal[1];
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
      res.status(400).json({ error: 'Invalid year or month (1..12).' });
      return;
    }
    const key = `panchak-monthly:${year}-${month}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.ghatiConvention}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      600_000,
      '/api/v1/panchak/monthly',
      { year, month, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => computeMonthlyPanchak(year, month, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention)
    );
    sendApi(res, { year, month, count: data.length, intervals: data }, { cacheHit, computeMs: durationMs });
  });

  api.get('/bhadra/monthly', (req, res) => {
    const p = parseQueryParams(req);
    const nowLocal = p.dateStr.split('-').map(Number);
    const year = req.query.year ? Number(req.query.year) : nowLocal[0];
    const month = req.query.month ? Number(req.query.month) : nowLocal[1];
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
      res.status(400).json({ error: 'Invalid year or month (1..12).' });
      return;
    }
    const key = `bhadra-monthly:${year}-${month}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.ghatiConvention}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      600_000,
      '/api/v1/bhadra/monthly',
      { year, month, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => computeMonthlyBhadra(year, month, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention)
    );
    sendApi(res, { year, month, count: data.length, intervals: data }, { cacheHit, computeMs: durationMs });
  });

  api.get('/lagna', (req, res) => {
    const p = parseQueryParams(req);
    const current = computeLagnaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention);
    const sunriseLagna = computeSunriseLagna(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    const dailyIntervals = computeDailyLagnaIntervals(
      p.dateStr,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      p.ayanamshaId,
      p.dateObj,
      p.ghatiConvention
    );
    sendApi(res, { current, sunriseLagna, dailyIntervals });
  });

  api.get('/muhurta', (req, res) => {
    const p = parseQueryParams(req);
    sendApi(
      res,
      computeMuhurtasAt(
        p.dateObj,
        p.latitudeDeg,
        p.longitudeDeg,
        p.timeZone,
        p.traditionProfileId,
        p.ayanamshaId,
        p.ghatiConvention
      )
    );
  });

  api.get('/ghati-pala', (req, res) => {
    const p = parseQueryParams(req);
    const fixed = timestampToGhatiPala(
      p.dateObj,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      'FIXED_TRADITIONAL'
    );
    const proportional = timestampToGhatiPala(
      p.dateObj,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      'PROPORTIONAL_DINAMANA'
    );
    sendApi(res, {
      selectedConvention: p.ghatiConvention,
      activeReading: p.ghatiConvention === 'FIXED_TRADITIONAL' ? fixed : proportional,
      fixedTraditional: fixed,
      proportionalDinamana: proportional,
    });
  });

  api.post('/ghati-pala/convert', (req, res) => {
    const body = req.body || {};
    const dateStr = typeof body.date === 'string' ? body.date : getLocalDateString(new Date(), body.tz || 'Asia/Kolkata');
    const lat = Number(body.lat ?? 23.1765);
    const lon = Number(body.lon ?? 75.7885);
    const tz = String(body.tz || 'Asia/Kolkata');
    const conv: GhatiConvention =
      body.convention === 'FIXED_TRADITIONAL' ? 'FIXED_TRADITIONAL' : 'PROPORTIONAL_DINAMANA';

    if (body.mode === 'ghati_to_timestamp') {
      const g = Number(body.ghati ?? 0);
      const pa = Number(body.pala ?? 0);
      const vi = Number(body.vipala ?? 0);
      sendApi(res, ghatiPalaToTimestamp(dateStr, g, pa, vi, lat, lon, tz, conv));
      return;
    }

    const timeStr = typeof body.time === 'string' ? body.time : '12:00:00';
    const dt = body.iso ? new Date(body.iso) : localDateTimeToUtcDate(dateStr, timeStr, tz);
    sendApi(res, timestampToGhatiPala(dt, lat, lon, tz, conv));
  });

  api.get('/sun', (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({ ...p, date: p.dateObj });
    sendApi(res, {
      ...status.sun,
      calendarAyana: status.calendar.ayana,
      sankranti: status.calendar.solarMonth,
    });
  });

  api.get('/moon', (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({ ...p, date: p.dateObj });
    sendApi(res, {
      ...status.moon,
      rashi: status.panchang.moonRashi,
      nakshatra: status.panchang.nakshatra,
      pada: status.panchang.pada,
      nextPurnima: status.calendar.nextPurnima,
      nextAmavasya: status.calendar.nextAmavasya,
    });
  });

  api.get('/graha/positions', (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, true));
  });

  api.get('/planetary-events', (req, res) => {
    const p = parseQueryParams(req);
    const graha = computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, true);
    const riseSets = {
      mangal: computePlanetDayRiseSet('mars', p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      budha: computePlanetDayRiseSet('mercury', p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      guru: computePlanetDayRiseSet('jupiter', p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      shukra: computePlanetDayRiseSet('venus', p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      shani: computePlanetDayRiseSet('saturn', p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
    };
    const sunDay = computeSunDayEvents(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone);
    const moonDay = computeMoonDayEvents(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone);
    sendApi(res, {
      grahas: graha.grahas,
      planetaryWars: graha.planetaryWars,
      combustionRule: graha.combustionRule,
      riseSets,
      sunDay,
      moonDay,
    });
  });

  api.get('/rashi', (req, res) => {
    const p = parseQueryParams(req);
    const graha = computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, false);
    const lagna = computeLagnaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, {
      allRashis: RASHIS,
      lagnaRashi: lagna.currentRashi,
      grahaRashis: graha.grahas.map((g) => ({
        graha: g.english,
        rashi: g.rashi,
        degreeInRashiDms: g.degreeInRashiDms,
      })),
    });
  });

  api.get('/tara-bala', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention);
    sendApi(res, computeTaraBala(p.janmaNakshatraNum, pan.nakshatra.meta.number));
  });

  api.get('/chandra-bala', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention);
    sendApi(res, computeChandraBala(p.janmaRashiNum, pan.moonRashi.number));
  });

  api.get('/tara-chandra-lists', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention);
    sendApi(res, computeTaraChandraLists(pan));
  });

  api.get('/calendar', (req, res) => {
    const p = parseQueryParams(req);
    const profile = TRADITION_PROFILES[p.traditionProfileId];
    sendApi(
      res,
      computeCalendarAt(
        p.dateObj,
        p.latitudeDeg,
        p.longitudeDeg,
        p.timeZone,
        p.ayanamshaId,
        profile.lunarMonthSystem
      )
    );
  });

  api.get('/special-yogas', (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId, p.ghatiConvention);
    sendApi(res, computeSpecialYogas(pan, p.janmaNakshatraNum, p.janmaRashiNum));
  });

  api.get('/locations', (req, res) => {
    const results = searchLocations({
      query: typeof req.query.q === 'string' ? req.query.q : undefined,
      stateOrUt: typeof req.query.state === 'string' ? req.query.state : undefined,
      district: typeof req.query.district === 'string' ? req.query.district : undefined,
      settlementType: typeof req.query.type === 'string' ? req.query.type : undefined,
    });
    sendApi(res, {
      summary: getStatesAndUTsSummary(),
      count: results.length,
      locations: results,
    });
  });

  api.post('/locations/validate', (req, res) => {
    const validation = validateGeoRecord(req.body || {});
    if (!validation.valid) {
      res.status(400).json(validation);
      return;
    }
    sendApi(res, validation);
  });

  api.get('/rules', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase() : '';
    const rules = q
      ? TRADITIONAL_RULE_DATABASE.filter(
          (r) =>
            r.ruleName.toLowerCase().includes(q) ||
            r.ruleId.toLowerCase().includes(q) ||
            r.sourceReference.toLowerCase().includes(q) ||
            r.calculationFormula.toLowerCase().includes(q)
        )
      : TRADITIONAL_RULE_DATABASE;
    sendApi(res, { count: rules.length, rules });
  });

  api.get('/profiles', (_req, res) => {
    sendApi(res, {
      ayanamshas: Object.values(AYANAMSHA_PROFILES),
      traditionProfiles: Object.values(TRADITION_PROFILES),
    });
  });

  api.get('/logs', (_req, res) => {
    sendApi(res, { count: calculationLogs.length, logs: calculationLogs.slice(0, 30) });
  });

  api.get('/keys', (_req, res) => {
    sendApi(res, { keys: apiKeys });
  });

  api.post('/keys', (req, res) => {
    const label = typeof req.body?.label === 'string' && req.body.label.trim() ? req.body.label.trim() : 'Client App Key';
    const rawKey = `dgv_${crypto.randomBytes(12).toString('hex')}`;
    const entry = {
      id: crypto.randomUUID().slice(0, 8),
      label,
      keyPrefix: `${rawKey.slice(0, 10)}****`,
      createdUtc: new Date().toISOString(),
    };
    apiKeys.push(entry);
    sendApi(res, { entry, secretOnce: rawKey });
  });

  const kundliStore = new Map<string, any>();

  api.post('/kundli/create', (req, res) => {
    const body = req.body || {};
    const dateStr = typeof body.date === 'string' ? body.date : '2000-01-01';
    const timeStr = typeof body.time === 'string' ? body.time : '12:00:00';
    const tz = typeof body.timeZone === 'string' ? body.timeZone : 'Asia/Kolkata';
    const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Native';
    const lat = Number(body.latitudeDeg ?? 23.1765);
    const lon = Number(body.longitudeDeg ?? 75.7885);
    const elev = Number(body.elevationMeters ?? 491);
    const locName = typeof body.locationName === 'string' ? body.locationName : 'Ujjain';
    const ayan = body.ayanamshaId ?? 'LAHIRI';

    const birthInput = {
      name,
      gender: body.gender,
      date: dateStr,
      time: timeStr,
      timeZone: tz,
      latitudeDeg: lat,
      longitudeDeg: lon,
      elevationMeters: elev,
      locationName: locName,
      ayanamshaId: ayan,
    };

    const dateObj = localDateTimeToUtcDate(dateStr, timeStr, tz);
    const natal = computeNatalChart(dateObj, birthInput);
    const shodashvarga = computeShodashvarga(natal.planets, natal.lagna.siderealAscendantDeg);
    const ashtakavarga = computeAshtakavargaSystem(natal.planets, natal.lagna.currentRashi.number);
    const shadbala = computeShadbala(natal.planets);
    const moonPl = natal.planets.find((p) => p.key === 'chandra');
    const vimshottari = computeVimshottari(dateStr, moonPl?.nakshatra.number ?? 1, moonPl?.degreeInRashi ?? 0);
    const jaiminiKarakas = computeJaiminiKarakas(natal.planets);
    const yogas = detectNatalYogas(natal.planets);
    const sadeSati = computeSadeSati(moonPl?.rashi.number ?? 1, 10);
    const kundliId = `k_${crypto.randomUUID().slice(0, 10)}`;

    const fullPackage = {
      kundliId,
      input: birthInput,
      createdAt: new Date().toISOString(),
      natal,
      shodashvarga,
      ashtakavarga,
      shadbala,
      vimshottari,
      jaiminiKarakas,
      yogas,
      sadeSati,
    };

    kundliStore.set(kundliId, fullPackage);
    sendApi(res, { kundliId, summary: { name, date: dateStr, lagna: natal.lagna.currentRashi.sanskrit, moonRashi: moonPl?.rashi.sanskrit } });
  });

  api.get('/kundli/:id', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item);
  });

  api.get('/kundli/:id/birth-details', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.input);
  });

  api.get('/kundli/:id/lagna', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, { lagna: item.natal.lagna, bhavaCusps: item.natal.bhavaCusps });
  });

  api.get('/kundli/:id/planets', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.natal.planets);
  });

  api.get('/kundli/:id/shodashvarga', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.shodashvarga);
  });

  api.get('/kundli/:id/ashtakavarga', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.ashtakavarga);
  });

  api.get('/kundli/:id/shadbala', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.shadbala);
  });

  api.get('/kundli/:id/yogas', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.yogas);
  });

  api.get('/kundli/:id/vimshottari', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.vimshottari);
  });

  api.get('/kundli/:id/sade-sati', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    sendApi(res, item.sadeSati);
  });

  api.get('/kundli/:id/report', (req, res) => {
    const item = kundliStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Kundli not found.' });
      return;
    }
    const report = generateKundliReport(
      item.kundliId,
      item.input,
      item.natal.planets,
      item.natal.bhavaCusps,
      item.shodashvarga,
      item.ashtakavarga,
      item.shadbala,
      item.yogas,
      item.sadeSati
    );
    sendApi(res, report);
  });

  app.use('/api/v1', api);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DG Vedic Engine running at http://0.0.0.0:${PORT}`);
  });
}

createServer();
