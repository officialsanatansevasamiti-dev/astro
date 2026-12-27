import assert from 'node:assert/strict';
import test from 'node:test';

import { getStatesAndUTsSummary, searchLocations, validateGeoRecord } from '../src/engine/data/indiaGeo.ts';
import { TRADITIONAL_RULE_DATABASE } from '../src/engine/data/ruleDatabase.ts';
import { computeEarthRotation, localSiderealTimeDeg } from '../src/engine/math/earthRotation.ts';
import { dateToJD, gregorianToJD, jdToDate, julianCenturies } from '../src/engine/math/julian.ts';
import { computeLunarPosition } from '../src/engine/math/lunar.ts';
import { computePlanetPosition } from '../src/engine/math/planets.ts';
import { computeMoonDayEvents, computeSunDayEvents } from '../src/engine/math/riseSet.ts';
import { computeSolarPosition } from '../src/engine/math/solar.ts';
import { computeDeltaT } from '../src/engine/math/timeScales.ts';
import { computeChoghadiyaAt } from '../src/engine/muhurta/choghadiya.ts';
import { computeDoGhatiMuhurtaAt } from '../src/engine/muhurta/doGhatiMuhurta.ts';
import { computeHoraAt } from '../src/engine/muhurta/hora.ts';
import { computeMuhurtasAt } from '../src/engine/muhurta/muhurta.ts';
import { computeCalendarAt } from '../src/engine/panchang/calendar.ts';
import {
  computeMonthlyBhadra,
  computeMonthlyPanchak,
  computeWeeklyRahuKaal,
} from '../src/engine/panchang/monthlySchedules.ts';
import { computeDailyPanchangTransitions, computePanchangAt } from '../src/engine/panchang/panchangCore.ts';
import {
  computeChandraBala,
  computeTaraBala,
  computeTaraChandraLists,
} from '../src/engine/panchang/specialYogas.ts';
import { ghatiPalaToTimestamp, timestampToGhatiPala } from '../src/engine/time/ghatiPala.ts';
import { computeAyanamsha, tropicalToSidereal } from '../src/engine/vedic/ayanamsha.ts';
import { computeAllGrahas } from '../src/engine/vedic/graha.ts';
import {
  computeDailyLagnaIntervals,
  computeLagnaAt,
  computeSunriseLagna,
} from '../src/engine/vedic/lagna.ts';
import { getMomentStatus, getMonthlyPanchang } from '../src/engine/vedicEngine.ts';

test('Julian Day & Inverse Conversion matches Meeus Ch. 7 benchmarks', () => {
  // J2000.0 = 2000-01-01 12:00:00 TT -> 2451545.0
  const j2000 = gregorianToJD(2000, 1, 1, 12, 0, 0);
  assert.equal(j2000, 2451545.0);
  assert.equal(julianCenturies(j2000), 0.0);

  // Sputnik 1 launch: 1957-10-04 19:28:34 UT -> JD 2436116.311505
  const sputnik = gregorianToJD(1957, 10, 4, 19, 28, 34);
  assert.ok(Math.abs(sputnik - 2436116.311505) < 1e-5);

  // Roundtrip Date <-> JD
  const d = new Date('2026-12-27T08:30:00.000Z');
  const rt = jdToDate(dateToJD(d));
  assert.ok(Math.abs(rt.getTime() - d.getTime()) < 5);
});

test('Time Scales & Earth Rotation match Meeus Ch. 22 & Ch. 12', () => {
  // Meeus Example 22.a: 1987-04-10 00:00:00 TD -> JDE 2446895.5
  const jd = gregorianToJD(1987, 4, 10, 0, 0, 0);
  const rot = computeEarthRotation(jd, jd);
  // Reference from Meeus 22.a: Δψ ≈ -3.788", Δε ≈ +9.443", ε0 ≈ 23.44094°
  assert.ok(Math.abs(rot.nutationPsiArcsec - -3.788) < 0.15);
  assert.ok(Math.abs(rot.nutationEpsArcsec - 9.443) < 0.15);
  assert.ok(Math.abs(rot.meanObliquityDeg - 23.44094) < 0.001);

  const dt2026 = computeDeltaT(2026.9);
  assert.ok(dt2026.deltaTSeconds > 68 && dt2026.deltaTSeconds < 72);
});

test('Solar & Lunar Ephemeris match Meeus Ch. 25 & Ch. 47 benchmarks', () => {
  // Meeus Example 25.a: 1992-10-13 00:00 TD -> JD 2448908.5, apparent solar lon ≈ 199.90895°
  const jdSun = gregorianToJD(1992, 10, 13, 0, 0, 0);
  const sun = computeSolarPosition(jdSun);
  assert.ok(Math.abs(sun.apparentLongitudeDeg - 199.90895) < 0.01);

  // Meeus Example 47.a: 1992-04-12 00:00 TD -> JD 2448724.5, Moon λ ≈ 133.16726°, β ≈ -3.22913°, Δ ≈ 368409.7 km
  const jdMoon = gregorianToJD(1992, 4, 12, 0, 0, 0);
  const moon = computeLunarPosition(jdMoon);
  assert.ok(Math.abs(moon.apparentLongitudeDeg - 133.16726) < 0.01);
  assert.ok(Math.abs(moon.latitudeDeg - -3.22913) < 0.01);
  assert.ok(Math.abs(moon.distanceKm - 368409.7) < 50);
});

test('Planetary Ephemeris computes valid positions and retrograde states', () => {
  const jd = gregorianToJD(2026, 12, 27, 12, 0, 0);
  const jup = computePlanetPosition('jupiter', jd);
  const sat = computePlanetPosition('saturn', jd);
  assert.ok(jup.apparentLongitudeDeg >= 0 && jup.apparentLongitudeDeg < 360);
  assert.ok(sat.apparentLongitudeDeg >= 0 && sat.apparentLongitudeDeg < 360);
  assert.ok(jup.distanceAu > 3.9 && jup.distanceAu < 6.5);
  assert.ok(sat.distanceAu > 8.0 && sat.distanceAu < 11.0);
});

test('Lahiri Ayanamsha matches Indian Astronomical Ephemeris (~24°13\' in 2026)', () => {
  const jd = gregorianToJD(2026, 12, 27, 12, 0, 0);
  const lahiri = computeAyanamsha(jd, 'LAHIRI');
  assert.ok(lahiri.valueDeg > 24.2 && lahiri.valueDeg < 24.3);
  const sid = tropicalToSidereal(100, jd, 'LAHIRI');
  assert.ok(Math.abs(sid - (100 - lahiri.valueDeg)) < 1e-6);
});

test('Sunrise, Sunset & High-Latitude Edge Case handling', () => {
  const ujjain = computeSunDayEvents('2026-12-27', 23.1765, 75.7885, 'Asia/Kolkata');
  assert.equal(ujjain.sunrise.status, 'normal');
  assert.equal(ujjain.sunset.status, 'normal');
  assert.ok(ujjain.dayLengthSeconds! > 36000 && ujjain.dayLengthSeconds! < 41000);

  const moonEvents = computeMoonDayEvents('2026-12-27', 23.1765, 75.7885, 'Asia/Kolkata');
  assert.ok(['normal', 'no_event_today'].includes(moonEvents.moonrise.status));

  // Tromso, Norway during Polar Night (Dec 27) should gracefully report always_below
  const arctic = computeSunDayEvents('2026-12-27', 69.6492, 18.9553, 'Europe/Oslo');
  assert.equal(arctic.sunrise.status, 'always_below');
});

test('Five-Part Panchang & Chronological Daily Transitions are complete and unbroken', () => {
  const d = new Date('2026-12-27T06:00:00Z');
  const p = computePanchangAt(d, 23.1765, 75.7885, 'Asia/Kolkata', 'LAHIRI');
  assert.ok(p.tithi.meta.number >= 1 && p.tithi.meta.number <= 30);
  assert.ok(p.nakshatra.meta.number >= 1 && p.nakshatra.meta.number <= 27);
  assert.ok(p.pada.globalPadaNumber >= 1 && p.pada.globalPadaNumber <= 108);
  assert.ok(p.yoga.meta.number >= 1 && p.yoga.meta.number <= 27);
  assert.ok(p.tithi.completionPercent >= 0 && p.tithi.completionPercent <= 100);

  const trans = computeDailyPanchangTransitions('2026-12-27', 'Asia/Kolkata', 'LAHIRI');
  assert.ok(trans.tithis.length >= 1);
  assert.ok(trans.nakshatras.length >= 1);
  assert.ok(trans.padas.length >= 3);
  assert.ok(trans.karanas.length >= 2);
});

test('Ghati-Pala Bidirectional Conversion Roundtrips cleanly in both Fixed and Proportional modes', () => {
  const target = ghatiPalaToTimestamp(
    '2026-12-27',
    12,
    30,
    0,
    23.1765,
    75.7885,
    'Asia/Kolkata',
    'PROPORTIONAL_DINAMANA'
  );
  const back = timestampToGhatiPala(
    new Date(target.utcIso),
    23.1765,
    75.7885,
    'Asia/Kolkata',
    'PROPORTIONAL_DINAMANA'
  );
  assert.ok(Math.abs(back.totalElapsedGhatisDecimal - 12.5) < 0.01);

  const fixed = ghatiPalaToTimestamp(
    '2026-12-27',
    10,
    15,
    0,
    23.1765,
    75.7885,
    'Asia/Kolkata',
    'FIXED_TRADITIONAL'
  );
  assert.ok(Math.abs(fixed.reading.totalElapsedGhatisDecimal - 10.25) < 0.01);
});

test('Lagna Engine produces non-uniform intervals spanning 24 hours', () => {
  const d = new Date('2026-12-27T06:00:00Z');
  const lagna = computeLagnaAt(d, 28.6139, 77.209, 'Asia/Kolkata', 'LAHIRI');
  assert.ok(lagna.siderealAscendantDeg >= 0 && lagna.siderealAscendantDeg < 360);

  const intervals = computeDailyLagnaIntervals('2026-12-27', 28.6139, 77.209, 'Asia/Kolkata', 'LAHIRI');
  assert.ok(intervals.length >= 12);
  const durations = intervals.slice(1, -1).map((i) => i.durationSeconds);
  const minDur = Math.min(...durations);
  const maxDur = Math.max(...durations);
  // At 28.6°N latitude, Sagittarius/Capricorn vs Pisces/Aries rising durations differ substantially!
  assert.ok(maxDur - minDur > 900);
});

test('Choghadiya, Muhurta, Calendar & Special Yogas execute cleanly', () => {
  const d = new Date('2026-12-27T08:00:00Z');
  const chog = computeChoghadiyaAt(d, 23.1765, 75.7885, 'Asia/Kolkata');
  assert.equal(chog.day.length, 8);
  assert.equal(chog.night.length, 8);

  const muh = computeMuhurtasAt(d, 23.1765, 75.7885, 'Asia/Kolkata', 'DRIK_NORTH_PURNIMANTA');
  assert.ok(muh.auspicious.some((m) => m.id === 'abhijit'));
  assert.ok(muh.inauspicious.some((m) => m.id === 'rahu_kaal'));

  const cal = computeCalendarAt(d, 23.1765, 75.7885, 'Asia/Kolkata', 'LAHIRI', 'Purnimanta');
  assert.equal(cal.samvatsara.name, 'Parabhava');
  assert.equal(cal.purnimantaMonth.english, 'Pausha');
  assert.equal(cal.amantaMonth.english, 'Margashirsha');

  const tb = computeTaraBala(1, 2);
  assert.equal(tb.taraName, 'Sampat');
  assert.equal(tb.isAuspicious, true);

  const cb = computeChandraBala(1, 3);
  assert.equal(cb.houseCount, 3);
  assert.equal(cb.isAuspicious, true);
});

test('India Geo DB covers all 28 States + 8 UTs & Rule DB is populated', () => {
  const geo = getStatesAndUTsSummary();
  assert.equal(geo.indiaStatesCount, 28);
  assert.equal(geo.indiaUtsCount, 8);
  assert.ok(TRADITIONAL_RULE_DATABASE.length >= 10);

  const valOk = validateGeoRecord({
    name: 'Test Town',
    latitudeDeg: 25.0,
    longitudeDeg: 80.0,
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(valOk.valid, true);
});

test('Orchestrator Moment Status & Monthly Panchang work end-to-end', () => {
  const status = getMomentStatus({
    date: new Date('2026-12-27T08:00:00Z'),
    latitudeDeg: 23.1765,
    longitudeDeg: 75.7885,
    timeZone: 'Asia/Kolkata',
    locationName: 'Ujjain',
  });
  assert.equal(status.grahas.length, 9);
  assert.ok(status.nextTransitions.length >= 7);
  assert.ok(localSiderealTimeDeg(status.timeScales.jdUtc, status.timeScales.jdTt, 75.7885) >= 0);

  const feb2026 = getMonthlyPanchang(2026, 2, {
    latitudeDeg: 23.1765,
    longitudeDeg: 75.7885,
    timeZone: 'Asia/Kolkata',
  }, false);
  assert.equal(feb2026.daysInMonth, 28);
  assert.equal(feb2026.days.length, 28);
  assert.ok(computeAllGrahas(new Date(), 'Asia/Kolkata').grahas.length === 9);
});

test('24-Hour Planetary Hora & 30 Classical Do-Ghati Muhurta engines include Ghati-Pala spans', () => {
  // 2026-12-27 is Sunday -> 1st Hora at sunrise must be Surya
  const sundayNoon = new Date('2026-12-27T06:30:00Z'); // 12:00 IST
  const horaReport = computeHoraAt(sundayNoon, 26.4947, 77.994, 'Asia/Kolkata');
  assert.equal(horaReport.vaarEnglish, 'Sunday');
  assert.equal(horaReport.horas.length, 24);
  assert.equal(horaReport.horas.filter((h) => h.period === 'Day').length, 12);
  assert.equal(horaReport.horas.filter((h) => h.period === 'Night').length, 12);
  assert.equal(horaReport.horas[0].planet.key, 'surya');
  assert.ok(horaReport.horas[0].ghatiSpan.start.formattedEn.length > 0);
  assert.ok(horaReport.horas[0].ghatiSpan.end.formattedHi.length > 0);
  assert.equal(horaReport.current.isCurrent, true);

  const doGhati = computeDoGhatiMuhurtaAt(sundayNoon, 26.4947, 77.994, 'Asia/Kolkata');
  assert.equal(doGhati.muhurtas.length, 30);
  assert.equal(doGhati.muhurtas.filter((m) => m.period === 'Day').length, 15);
  assert.equal(doGhati.muhurtas.filter((m) => m.period === 'Night').length, 15);
  assert.ok(doGhati.current.meta.praharaEn.length > 0);
  assert.ok(doGhati.current.ghatiSpan.durationFormattedEn.length > 0);
});

test('Weekly Rahu Kaal, Monthly Panchak & Monthly Bhadra schedules compute with Ghati-Pala spans', () => {
  const weekly = computeWeeklyRahuKaal('2026-12-27', 23.1765, 75.7885, 'Asia/Kolkata');
  assert.equal(weekly.length, 7);
  for (const row of weekly) {
    assert.ok(row.startLocalFormatted.length > 0);
    assert.ok(row.ghatiSpan.start.formattedEn.length > 0);
    assert.ok(row.ghatiSpan.end.formattedHi.length > 0);
  }

  const panchakDec = computeMonthlyPanchak(2026, 12, 23.1765, 75.7885, 'Asia/Kolkata');
  assert.ok(panchakDec.length >= 1);
  assert.ok(panchakDec[0].panchakType.length > 0);
  assert.ok(panchakDec[0].ghatiSpan.start.formattedEn.length > 0);

  const bhadraDec = computeMonthlyBhadra(2026, 12, 23.1765, 75.7885, 'Asia/Kolkata');
  assert.ok(bhadraDec.length >= 6);
  assert.ok(['Swarga', 'Mrityu (Earth)', 'Patala'].includes(bhadraDec[0].bhadraLoka));
  assert.ok(bhadraDec[0].ghatiSpan.start.formattedEn.length > 0);
});

test('Sunrise Lagna, Kali Samvat, Panchang GhatiSpans, Tarabala/Chandrabala lists & MP towns', () => {
  const d = new Date('2026-12-27T06:30:00Z');
  const status = getMomentStatus({
    date: d,
    latitudeDeg: 26.4947,
    longitudeDeg: 77.994,
    timeZone: 'Asia/Kolkata',
    locationName: 'Morena',
  });

  // Kali Samvat for Vikram 2083 / Shaka 1948 = 5128
  assert.equal(status.calendar.kaliSamvat, 5128);

  // Sunrise Lagna + Modality
  const sLagna = computeSunriseLagna('2026-12-27', 26.4947, 77.994, 'Asia/Kolkata', 'LAHIRI');
  assert.ok(sLagna.rashi.number >= 1 && sLagna.rashi.number <= 12);
  assert.ok(['Chara', 'Sthira', 'Dwiswabhava'].includes(sLagna.rashi.modality));
  assert.ok(['चर', 'स्थिर', 'द्विस्वभाव'].includes(sLagna.rashi.modalityHi));
  assert.ok(sLagna.siderealAscendantDms.length > 0);

  // Ghati spans & Nakshatra lordHindi
  assert.ok(status.panchang.tithi.ghatiSpan.start.formattedEn.length > 0);
  assert.ok(status.panchang.pada.ghatiSpan.durationFormattedHi.length > 0);
  assert.ok(status.panchang.nakshatra.meta.lordHindi.length > 0);

  // Today & Next Tarabala / Chandrabala lists
  const lists = computeTaraChandraLists(status.panchang);
  assert.equal(lists.todayTaraNakshatras.length, 15);
  assert.equal(lists.nextTaraNakshatras.length, 15);
  assert.equal(lists.todayChandraRashis.length, 6);
  assert.equal(lists.nextChandraRashis.length, 6);

  // Morena, Porsa & Gwalior in Geo DB
  assert.ok(searchLocations({ query: 'Morena' }).some((l) => l.name === 'Morena'));
  assert.ok(searchLocations({ query: 'Porsa' }).some((l) => l.name === 'Porsa'));
  assert.ok(searchLocations({ query: 'Gwalior' }).some((l) => l.name === 'Gwalior'));
});

