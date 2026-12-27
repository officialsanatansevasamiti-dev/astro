/**
 * DG VEDIC ENGINE — Unified Orchestration Layer
 *
 * Powers:
 * - Every Moment Calculation (What is running right now? What started before?
 *   What will end next? What will start next? Elapsed & remaining durations?)
 * - Chronological Next Transitions across all Panchang, Lagna, Choghadiya & Muhurta axes
 * - Complete Daily Panchang (all transitions in the day, never truncated)
 * - Complete Monthly Panchang (full month chronological grid)
 * - Complete Yearly Panchang (Sankrantis, Ekadashis, Purnimas, Amavasyas, Festivals)
 */

import { eclipticToEquatorial, equatorialToHorizontal } from './math/coordinates.ts';
import { computeEarthRotation, localSiderealTimeDeg } from './math/earthRotation.ts';
import { dateToJD, jdToDate } from './math/julian.ts';
import { computeLunarPosition } from './math/lunar.ts';
import {
  computeMoonDayEvents,
  computePlanetDayRiseSet,
  computeSunDayEvents,
} from './math/riseSet.ts';
import { computeSolarPosition } from './math/solar.ts';
import {
  buildTimeScaleSnapshot,
  formatInTimezone,
  getLocalDateString,
  jdUtcToTt,
  localDateTimeToUtcDate,
} from './math/timeScales.ts';
import {
  TRADITION_PROFILES,
  computeMuhurtasAt,
  type TraditionProfileId,
} from './muhurta/muhurta.ts';
import { computeChoghadiyaAt } from './muhurta/choghadiya.ts';
import { computeDoGhatiMuhurtaAt } from './muhurta/doGhatiMuhurta.ts';
import { computeHoraAt } from './muhurta/hora.ts';
import { computeCalendarAt } from './panchang/calendar.ts';
import { computeWeeklyRahuKaal } from './panchang/monthlySchedules.ts';
import {
  computeDailyPanchangTransitions,
  computePanchangAt,
} from './panchang/panchangCore.ts';
import {
  computeSpecialYogas,
  computeTaraChandraLists,
} from './panchang/specialYogas.ts';
import { timestampToGhatiPala, type GhatiConvention } from './time/ghatiPala.ts';
import {
  AYANAMSHA_PROFILES,
  computeAyanamsha,
  type AyanamshaId,
} from './vedic/ayanamsha.ts';
import { computeAllGrahas, type NodeMode } from './vedic/graha.ts';
import {
  computeDailyLagnaIntervals,
  computeLagnaAt,
  computeSunriseLagna,
} from './vedic/lagna.ts';

export interface EngineQueryOptions {
  date?: Date;
  latitudeDeg: number;
  longitudeDeg: number;
  timeZone: string;
  locationName?: string;
  ayanamshaId?: AyanamshaId;
  traditionProfileId?: TraditionProfileId;
  ghatiConvention?: GhatiConvention;
  nodeMode?: NodeMode;
  janmaNakshatraNum?: number;
  janmaRashiNum?: number;
}

export interface NextTransitionItem {
  category:
    | 'Tithi'
    | 'Nakshatra'
    | 'Pada'
    | 'Nitya Yoga'
    | 'Karana'
    | 'Lagna'
    | 'Choghadiya'
    | 'Hora'
    | 'Do-Ghati Muhurta'
    | 'Muhurta'
    | 'Rahu Kaal';
  endingName: string;
  startingName: string;
  transitionUtcIso: string;
  transitionLocalFormatted: string;
  remainingSeconds: number;
  remainingFormatted: string;
}

function fmtRem(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(r).padStart(2, '0')}s`;
}

/**
 * Answers EVERY question in the "Every Moment Calculation" specification:
 * - What is running right now?
 * - What started before? What will end next? What will start next?
 * - Exact Ghati-Pala, Nakshatra Pada, Lagna, Muhurta, Planetary positions & events.
 */
export function getMomentStatus(opts: EngineQueryOptions) {
  const now = opts.date ?? new Date();
  const profileId = opts.traditionProfileId ?? 'DRIK_NORTH_PURNIMANTA';
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const ghatiConvention = opts.ghatiConvention ?? 'PROPORTIONAL_DINAMANA';
  const nodeMode = opts.nodeMode ?? 'TRUE_NODE';

  const localDateStr = getLocalDateString(now, opts.timeZone);
  const timeScales = buildTimeScaleSnapshot(now, opts.timeZone);
  const jdUtc = timeScales.jdUtc;
  const jdTt = timeScales.jdTt;

  const earthRot = computeEarthRotation(jdUtc, jdTt);
  const lstDeg = localSiderealTimeDeg(jdUtc, jdTt, opts.longitudeDeg);
  const ayanamsha = computeAyanamsha(jdTt, ayanamshaId);

  const sunRaw = computeSolarPosition(jdTt);
  const moonRaw = computeLunarPosition(jdTt);
  const sunEq = eclipticToEquatorial(
    sunRaw.apparentLongitudeDeg,
    sunRaw.latitudeDeg,
    earthRot.trueObliquityDeg
  );
  const sunHz = equatorialToHorizontal(
    sunEq.raDeg,
    sunEq.decDeg,
    lstDeg,
    opts.latitudeDeg
  );
  const moonEq = eclipticToEquatorial(
    moonRaw.apparentLongitudeDeg,
    moonRaw.latitudeDeg,
    earthRot.trueObliquityDeg
  );
  const moonHz = equatorialToHorizontal(
    moonEq.raDeg,
    moonEq.decDeg,
    lstDeg,
    opts.latitudeDeg
  );

  const panchang = computePanchangAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    ghatiConvention
  );
  const ghatiPala = timestampToGhatiPala(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const lagna = computeLagnaAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    ghatiConvention
  );
  const sunriseLagna = computeSunriseLagna(
    localDateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const choghadiya = computeChoghadiyaAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const hora = computeHoraAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const doGhatiMuhurta = computeDoGhatiMuhurtaAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const muhurta = computeMuhurtasAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    profileId,
    ayanamshaId,
    ghatiConvention
  );
  const grahaData = computeAllGrahas(now, opts.timeZone, ayanamshaId, nodeMode, true);
  const sunDay = computeSunDayEvents(
    localDateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const moonDay = computeMoonDayEvents(
    localDateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const calendar = computeCalendarAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    profile.lunarMonthSystem
  );
  const specialYogas = computeSpecialYogas(
    panchang,
    opts.janmaNakshatraNum ?? 1,
    opts.janmaRashiNum ?? 1
  );
  const taraChandraLists = computeTaraChandraLists(panchang);

  const rahuKaal = muhurta.inauspicious.find((m) => m.id === 'rahu_kaal') ?? null;
  const yamaganda = muhurta.inauspicious.find((m) => m.id === 'yamaganda') ?? null;
  const gulika = muhurta.inauspicious.find((m) => m.id === 'gulika_day') ?? null;

  // Next transitions sorted chronologically
  const nextTransitions: NextTransitionItem[] = [
    {
      category: 'Pada',
      endingName: `${panchang.pada.nakshatra.english} Pada ${panchang.pada.padaNumber}`,
      startingName: `Global Pada ${panchang.pada.nextGlobalPada}`,
      transitionUtcIso: panchang.pada.endUtcIso,
      transitionLocalFormatted: panchang.pada.endLocalFormatted,
      remainingSeconds: panchang.pada.remainingSeconds,
      remainingFormatted: fmtRem(panchang.pada.remainingSeconds),
    },
    {
      category: 'Lagna',
      endingName: `${lagna.currentRashi.sanskrit} (${lagna.currentRashi.english})`,
      startingName: `${lagna.nextRashi.sanskrit} (${lagna.nextRashi.english})`,
      transitionUtcIso: lagna.endUtcIso,
      transitionLocalFormatted: lagna.endLocalFormatted,
      remainingSeconds: lagna.remainingSeconds,
      remainingFormatted: fmtRem(lagna.remainingSeconds),
    },
    {
      category: 'Choghadiya',
      endingName: `${choghadiya.current.meta.name} (${choghadiya.current.period})`,
      startingName: `${choghadiya.next.meta.name} (${choghadiya.next.period})`,
      transitionUtcIso: choghadiya.current.endUtcIso,
      transitionLocalFormatted: choghadiya.current.endLocalFormatted,
      remainingSeconds: choghadiya.current.remainingSeconds ?? 0,
      remainingFormatted: fmtRem(choghadiya.current.remainingSeconds ?? 0),
    },
    {
      category: 'Hora',
      endingName: `${hora.current.planet.sanskrit} (${hora.current.period})`,
      startingName: `${hora.next.planet.sanskrit} (${hora.next.period})`,
      transitionUtcIso: hora.current.endUtcIso,
      transitionLocalFormatted: hora.current.endLocalFormatted,
      remainingSeconds: hora.current.remainingSeconds ?? 0,
      remainingFormatted: fmtRem(hora.current.remainingSeconds ?? 0),
    },
    {
      category: 'Do-Ghati Muhurta',
      endingName: `${doGhatiMuhurta.current.meta.english} (${doGhatiMuhurta.current.meta.praharaEn})`,
      startingName: `${doGhatiMuhurta.next.meta.english} (${doGhatiMuhurta.next.meta.praharaEn})`,
      transitionUtcIso: doGhatiMuhurta.current.endUtcIso,
      transitionLocalFormatted: doGhatiMuhurta.current.endLocalFormatted,
      remainingSeconds: doGhatiMuhurta.current.remainingSeconds ?? 0,
      remainingFormatted: fmtRem(doGhatiMuhurta.current.remainingSeconds ?? 0),
    },
    {
      category: 'Karana',
      endingName: panchang.karana.meta.english,
      startingName: panchang.karana.next.english,
      transitionUtcIso: panchang.karana.endUtcIso,
      transitionLocalFormatted: panchang.karana.endLocalFormatted,
      remainingSeconds: panchang.karana.remainingSeconds,
      remainingFormatted: fmtRem(panchang.karana.remainingSeconds),
    },
    {
      category: 'Tithi',
      endingName: panchang.tithi.meta.english,
      startingName: panchang.tithi.next.english,
      transitionUtcIso: panchang.tithi.endUtcIso,
      transitionLocalFormatted: panchang.tithi.endLocalFormatted,
      remainingSeconds: panchang.tithi.remainingSeconds,
      remainingFormatted: fmtRem(panchang.tithi.remainingSeconds),
    },
    {
      category: 'Nakshatra',
      endingName: panchang.nakshatra.meta.english,
      startingName: panchang.nakshatra.next.english,
      transitionUtcIso: panchang.nakshatra.endUtcIso,
      transitionLocalFormatted: panchang.nakshatra.endLocalFormatted,
      remainingSeconds: panchang.nakshatra.remainingSeconds,
      remainingFormatted: fmtRem(panchang.nakshatra.remainingSeconds),
    },
    {
      category: 'Nitya Yoga',
      endingName: panchang.yoga.meta.english,
      startingName: panchang.yoga.next.english,
      transitionUtcIso: panchang.yoga.endUtcIso,
      transitionLocalFormatted: panchang.yoga.endLocalFormatted,
      remainingSeconds: panchang.yoga.remainingSeconds,
      remainingFormatted: fmtRem(panchang.yoga.remainingSeconds),
    },
  ];

  nextTransitions.sort((a, b) => a.remainingSeconds - b.remainingSeconds);

  return {
    engine: {
      name: 'DG VEDIC ENGINE',
      developer: 'DG Developers',
      architecture: 'Independent Astronomical & Traditional Rule Engine',
    },
    observer: {
      locationName: opts.locationName ?? 'Custom Coordinates',
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone,
    },
    configuration: {
      ayanamshaId,
      traditionProfileId: profileId,
      ghatiConvention,
      nodeMode,
    },
    timeScales: {
      ...timeScales,
      localDate: localDateStr,
      gmstDeg: earthRot.gmstDeg,
      gastDeg: earthRot.gastDeg,
      localSiderealTimeDeg: lstDeg,
      trueObliquityDeg: earthRot.trueObliquityDeg,
      nutationPsiArcsec: earthRot.nutationPsiArcsec,
      nutationEpsArcsec: earthRot.nutationEpsArcsec,
    },
    ayanamsha,
    ayanamshaComparison: (Object.keys(AYANAMSHA_PROFILES) as AyanamshaId[]).map((id) =>
      computeAyanamsha(jdTt, id)
    ),
    panchang,
    ghatiPala,
    lagna,
    sunriseLagna,
    choghadiya,
    hora,
    doGhatiMuhurta,
    muhurta: {
      ...muhurta,
      rahuKaal,
      yamaganda,
      gulika,
    },
    sun: {
      ephemeris: sunRaw,
      horizontal: sunHz,
      dayEvents: sunDay,
    },
    moon: {
      ephemeris: moonRaw,
      horizontal: moonHz,
      dayEvents: moonDay,
    },
    grahas: grahaData.grahas,
    planetaryWars: grahaData.planetaryWars,
    combustionRule: grahaData.combustionRule,
    calendar,
    specialYogas,
    taraChandraLists,
    nextTransitions,
  };
}

/**
 * Computes Complete Daily Panchang with ALL chronological transitions (never truncated).
 */
export function getDailyPanchang(dateStr: string, opts: Omit<EngineQueryOptions, 'date'>) {
  const profileId = opts.traditionProfileId ?? 'DRIK_NORTH_PURNIMANTA';
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const ghatiConvention = opts.ghatiConvention ?? 'PROPORTIONAL_DINAMANA';
  const nodeMode = opts.nodeMode ?? 'TRUE_NODE';

  const sunEvents = computeSunDayEvents(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const moonEvents = computeMoonDayEvents(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );

  // Reference instant = local Sunrise if normal, else local Noon
  const refDate = sunEvents.sunrise.utcIso
    ? new Date(sunEvents.sunrise.utcIso)
    : localDateTimeToUtcDate(dateStr, '12:00:00', opts.timeZone);

  const atSunriseSnapshot = computePanchangAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    ghatiConvention
  );
  const transitions = computeDailyPanchangTransitions(
    dateStr,
    opts.timeZone,
    ayanamshaId,
    opts.latitudeDeg,
    opts.longitudeDeg,
    ghatiConvention
  );
  const lagnaIntervals = computeDailyLagnaIntervals(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    undefined,
    ghatiConvention
  );
  const sunriseLagna = computeSunriseLagna(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const choghadiya = computeChoghadiyaAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const hora = computeHoraAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const doGhatiMuhurta = computeDoGhatiMuhurtaAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const weeklyRahuKaal = computeWeeklyRahuKaal(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const muhurtas = computeMuhurtasAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    profileId,
    ayanamshaId,
    ghatiConvention
  );
  const ghatiPalaAtNoon = timestampToGhatiPala(
    localDateTimeToUtcDate(dateStr, '12:00:00', opts.timeZone),
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const grahaData = computeAllGrahas(refDate, opts.timeZone, ayanamshaId, nodeMode, true);
  const calendar = computeCalendarAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    profile.lunarMonthSystem
  );
  const specialYogas = computeSpecialYogas(
    atSunriseSnapshot,
    opts.janmaNakshatraNum ?? 1,
    opts.janmaRashiNum ?? 1
  );
  const taraChandraLists = computeTaraChandraLists(atSunriseSnapshot);

  const planetRiseSets = {
    mangal: computePlanetDayRiseSet('mars', dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    budha: computePlanetDayRiseSet('mercury', dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    guru: computePlanetDayRiseSet('jupiter', dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    shukra: computePlanetDayRiseSet('venus', dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    shani: computePlanetDayRiseSet('saturn', dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
  };

  return {
    date: dateStr,
    observer: {
      locationName: opts.locationName ?? 'Custom Coordinates',
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone,
    },
    ayanamsha: computeAyanamsha(jdUtcToTt(dateToJD(refDate)).jdTt, ayanamshaId),
    profile,
    atSunriseSnapshot,
    sunriseLagna,
    transitions,
    sunEvents,
    moonEvents,
    planetRiseSets,
    lagnaIntervals,
    choghadiya,
    hora,
    doGhatiMuhurta,
    weeklyRahuKaal,
    muhurtas,
    ghatiPalaAtNoon,
    grahas: grahaData.grahas,
    planetaryWars: grahaData.planetaryWars,
    calendar,
    specialYogas,
    taraChandraLists,
  };
}

/**
 * Computes Complete Monthly Panchang for every day in a requested (year, month 1..12).
 * Returns full chronological transitions for every day (never truncated).
 */
export function getMonthlyPanchang(
  year: number,
  month: number,
  opts: Omit<EngineQueryOptions, 'date'>,
  includeFullHourlyDetails = true
) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const profileId = opts.traditionProfileId ?? 'DRIK_NORTH_PURNIMANTA';
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const nodeMode = opts.nodeMode ?? 'TRUE_NODE';

  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const sunEvents = computeSunDayEvents(
      dateStr,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone
    );
    const moonEvents = computeMoonDayEvents(
      dateStr,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone
    );
    const refDate = sunEvents.sunrise.utcIso
      ? new Date(sunEvents.sunrise.utcIso)
      : localDateTimeToUtcDate(dateStr, '12:00:00', opts.timeZone);

    const sunrisePanchang = computePanchangAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId
    );
    const transitions = computeDailyPanchangTransitions(
      dateStr,
      opts.timeZone,
      ayanamshaId
    );
    const muhurtas = computeMuhurtasAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      profileId,
      ayanamshaId
    );
    const calendar = computeCalendarAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId,
      profile.lunarMonthSystem
    );

    days.push({
      date: dateStr,
      vaar: sunrisePanchang.vaar,
      sunrise: sunEvents.sunrise.localFormatted,
      sunset: sunEvents.sunset.localFormatted,
      moonrise: moonEvents.moonrise.localFormatted,
      moonset: moonEvents.moonset.localFormatted,
      dayLength: sunEvents.dayLengthFormatted,
      atSunrise: {
        tithi: sunrisePanchang.tithi.meta,
        nakshatra: sunrisePanchang.nakshatra.meta,
        pada: sunrisePanchang.pada.padaNumber,
        yoga: sunrisePanchang.yoga.meta,
        karana: sunrisePanchang.karana.meta,
        sunRashi: sunrisePanchang.sunRashi,
        moonRashi: sunrisePanchang.moonRashi,
      },
      transitions: {
        tithis: transitions.tithis,
        nakshatras: transitions.nakshatras,
        padas: includeFullHourlyDetails ? transitions.padas : undefined,
        yogas: transitions.yogas,
        karanas: transitions.karanas,
      },
      lagnaIntervals: includeFullHourlyDetails
        ? computeDailyLagnaIntervals(
            dateStr,
            opts.latitudeDeg,
            opts.longitudeDeg,
            opts.timeZone,
            ayanamshaId
          )
        : undefined,
      choghadiya: includeFullHourlyDetails
        ? computeChoghadiyaAt(refDate, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone)
        : undefined,
      muhurtas: {
        rahuKaal: muhurtas.inauspicious.find((m) => m.id === 'rahu_kaal'),
        yamaganda: muhurtas.inauspicious.find((m) => m.id === 'yamaganda'),
        gulika: muhurtas.inauspicious.find((m) => m.id === 'gulika_day'),
        abhijit: muhurtas.auspicious.find((m) => m.id === 'abhijit'),
        brahma: muhurtas.auspicious.find((m) => m.id === 'brahma'),
      },
      ghatiPala: {
        dinamanaGhatis: 30,
        dinamanaFormatted: sunEvents.dayLengthFormatted,
        nightFormatted: sunEvents.nightLengthFormatted,
      },
      grahaRashis: computeAllGrahas(refDate, opts.timeZone, ayanamshaId, nodeMode, false).grahas.map(
        (g) => ({
          key: g.key,
          english: g.english,
          rashi: g.rashi.sanskrit,
          degreeInRashi: Number(g.degreeInRashi.toFixed(2)),
          motionState: g.motionState,
        })
      ),
      calendar: {
        amantaMonth: calendar.amantaMonth.english,
        purnimantaMonth: calendar.purnimantaMonth.english,
        paksha: calendar.paksha,
        vrats: calendar.vratObservancesToday,
        festivals: calendar.festivalsToday,
      },
    });
  }

  return {
    year,
    month,
    daysInMonth,
    observer: {
      locationName: opts.locationName ?? 'Custom Coordinates',
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone,
    },
    ayanamshaId,
    profile,
    days,
  };
}

/**
 * Computes Yearly Panchang milestones (Sankrantis, Purnimas, Amavasyas, Ekadashis & Festivals).
 */
export function getYearlyPanchang(
  year: number,
  opts: Omit<EngineQueryOptions, 'date'>
) {
  const profileId = opts.traditionProfileId ?? 'DRIK_NORTH_PURNIMANTA';
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;

  const sankrantis: Array<{ date: string; rashi: string; timeLocal: string }> = [];
  const purnimas: Array<{ date: string; monthAmanta: string; monthPurnimanta: string; endLocal: string }> = [];
  const amavasyas: Array<{ date: string; monthAmanta: string; endLocal: string }> = [];
  const ekadashis: Array<{ date: string; paksha: string; month: string }> = [];
  const festivals: Array<{ date: string; name: string; rule: string }> = [];

  let prevSunRashi = -1;
  const startMs = Date.UTC(year, 0, 1, 6, 0, 0);
  const daysInYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;

  for (let i = 0; i < daysInYear; i++) {
    const d = new Date(startMs + i * 86400000);
    const dateStr = formatInTimezone(d, opts.timeZone, false).slice(0, 10);
    const sunEv = computeSunDayEvents(dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone);
    const refDate = sunEv.sunrise.utcIso
      ? new Date(sunEv.sunrise.utcIso)
      : localDateTimeToUtcDate(dateStr, '06:00:00', opts.timeZone);

    const p = computePanchangAt(refDate, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone, ayanamshaId);
    const cal = computeCalendarAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId,
      profile.lunarMonthSystem
    );

    if (prevSunRashi !== -1 && p.sunRashi.number !== prevSunRashi) {
      sankrantis.push({
        date: dateStr,
        rashi: `${p.sunRashi.sanskrit} Sankranti`,
        timeLocal: cal.solarMonth.previousSankranti?.localFormatted ?? dateStr,
      });
    }
    prevSunRashi = p.sunRashi.number;

    if (p.tithi.meta.number === 15) {
      purnimas.push({
        date: dateStr,
        monthAmanta: cal.amantaMonth.english,
        monthPurnimanta: cal.purnimantaMonth.english,
        endLocal: p.tithi.endLocalFormatted,
      });
    }
    if (p.tithi.meta.number === 30) {
      amavasyas.push({
        date: dateStr,
        monthAmanta: cal.amantaMonth.english,
        endLocal: p.tithi.endLocalFormatted,
      });
    }
    if (p.tithi.meta.pakshaNumber === 11) {
      ekadashis.push({
        date: dateStr,
        paksha: p.tithi.meta.paksha,
        month: cal.activeMonthName,
      });
    }
    for (const f of cal.festivalsToday) {
      festivals.push({ date: dateStr, name: f.name, rule: f.rule });
    }
  }

  return {
    year,
    observer: {
      locationName: opts.locationName ?? 'Custom Coordinates',
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone,
    },
    ayanamshaId,
    profile,
    counts: {
      sankrantis: sankrantis.length,
      purnimas: purnimas.length,
      amavasyas: amavasyas.length,
      ekadashis: ekadashis.length,
      festivals: festivals.length,
    },
    sankrantis,
    purnimas,
    amavasyas,
    ekadashis,
    festivals,
  };
}
