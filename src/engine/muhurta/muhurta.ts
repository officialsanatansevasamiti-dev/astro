/**
 * DG VEDIC ENGINE — Complete Muhurta Engine
 *
 * Implements documented traditional rules for:
 * Auspicious Periods:
 * - Abhijit Muhurta (8th Muhurta of Dinamana; optionally flagged on Wednesday)
 * - Brahma Muhurta (14th Muhurta of Ratrimana: 2 Muhurtas before sunrise)
 * - Godhuli Muhurta (Sunset ± 12 min / 24 min window)
 * - Vijay Muhurta (11th Muhurta of Dinamana)
 * - Nishita Kaal (8th Muhurta of Ratrimana / Solar Midnight)
 * - Pradosh Kaal (Sunset + 2h24m / 3 Muhurtas)
 * - Amrit Kaal (Nakshatra-specific Ghati offset from Nakshatra start)
 *
 * Inauspicious Periods:
 * - Rahu Kaal (1/8th Dinamana weekday rule)
 * - Yamaganda (1/8th Dinamana weekday rule)
 * - Gulika Kaal (Day & Night 1/8th division weekday rule)
 * - Dur Muhurta (15th-part Muhurta weekday indices)
 * - Varjyam (Nakshatra-specific Ghati tyajya span)
 * - Bhadra / Vishti Karana (exact Karana window)
 * - Kantaka, Yama Ghantaka, Kulika, Ardha Prahara
 *
 * Supports explicit calculation tradition profiles without silently merging traditions.
 */

import { dateToJD, jdToDate } from '../math/julian.ts';
import { findVedicSolarDayBounds } from '../math/riseSet.ts';
import { formatInTimezone } from '../math/timeScales.ts';
import { computePanchangAt } from '../panchang/panchangCore.ts';
import type { GhatiConvention } from '../time/ghatiPala.ts';
import { computeGhatiPalaSpan, type GhatiPalaSpan } from '../time/ghatiSpan.ts';
import type { AyanamshaId } from '../vedic/ayanamsha.ts';

export type TraditionProfileId =
  | 'DRIK_NORTH_PURNIMANTA'
  | 'DRIK_SOUTH_AMANTA'
  | 'SURYA_SIDDHANTA_TRADITIONAL';

export interface TraditionProfile {
  id: TraditionProfileId;
  name: string;
  lunarMonthSystem: 'Purnimanta' | 'Amanta';
  ayanamshaDefault: AyanamshaId;
  pradoshRule: string;
  brahmaMuhurtaRule: string;
  abhijitWednesdayNote: string;
}

export const TRADITION_PROFILES: Record<TraditionProfileId, TraditionProfile> = {
  DRIK_NORTH_PURNIMANTA: {
    id: 'DRIK_NORTH_PURNIMANTA',
    name: 'Drik Ganita — North Indian (Purnimanta)',
    lunarMonthSystem: 'Purnimanta',
    ayanamshaDefault: 'LAHIRI',
    pradoshRule: 'Sunset to Sunset + 3 Proportional Muhurtas (~2h 24m)',
    brahmaMuhurtaRule: '14th Muhurta of Ratrimana (2 proportional Muhurtas before Sunrise)',
    abhijitWednesdayNote: 'Traditional warning on Wednesday (Budhavara) noted explicitly.',
  },
  DRIK_SOUTH_AMANTA: {
    id: 'DRIK_SOUTH_AMANTA',
    name: 'Drik Ganita — South Indian (Amanta)',
    lunarMonthSystem: 'Amanta',
    ayanamshaDefault: 'LAHIRI',
    pradoshRule: 'Sunset - 1.5 Muhurta to Sunset + 1.5 Muhurta (Madhyastha Pradosh)',
    brahmaMuhurtaRule: 'Fixed 96 min to 48 min before local Sunrise',
    abhijitWednesdayNote: 'Traditional warning on Wednesday (Budhavara) noted explicitly.',
  },
  SURYA_SIDDHANTA_TRADITIONAL: {
    id: 'SURYA_SIDDHANTA_TRADITIONAL',
    name: 'Surya Siddhanta — Traditional Convention',
    lunarMonthSystem: 'Purnimanta',
    ayanamshaDefault: 'SURYA_SIDDHANTA',
    pradoshRule: 'Sunset to Sunset + 6 Ghatis',
    brahmaMuhurtaRule: '4 Ghatis to 2 Ghatis before local Sunrise',
    abhijitWednesdayNote: 'Abhijit omitted on Wednesdays in Yatra Muhurta.',
  },
};

export interface MuhurtaWindow {
  id: string;
  name: string;
  sanskritName: string;
  hindiName: string;
  category: 'Auspicious' | 'Inauspicious';
  ruleCitation: string;
  startUtcIso: string;
  startLocalFormatted: string;
  endUtcIso: string;
  endLocalFormatted: string;
  durationSeconds: number;
  durationFormatted: string;
  ghatiSpan: GhatiPalaSpan;
  isActiveNow: boolean;
  remainingSeconds: number | null;
  note?: string;
}

export interface MuhurtaReport {
  profile: TraditionProfile;
  auspicious: MuhurtaWindow[];
  inauspicious: MuhurtaWindow[];
  activeAuspicious: MuhurtaWindow[];
  activeInauspicious: MuhurtaWindow[];
}

// Nakshatra Varjyam start Ghatis (out of 60 Ghatis span, duration = 4 Ghatis) — Muhurta Chintamani / Kalaprakashika
const VARJYAM_START_GHATI_27: readonly number[] = [
  50, 24, 30, 40, 14, 21, 30, 20, 32,
  30, 20, 18, 21, 20, 14, 14, 10, 14,
  56, 24, 20, 10, 10, 18, 16, 24, 30,
];

// Amrit Kaal start Ghatis (traditionally Varjyam + 24 Ghatis mod 60, duration = 4 Ghatis)
const AMRIT_KAAL_START_GHATI_27: readonly number[] = VARJYAM_START_GHATI_27.map(
  (v) => (v + 24) % 60
);

function buildWindow(
  id: string,
  name: string,
  sanskritName: string,
  hindiName: string,
  category: 'Auspicious' | 'Inauspicious',
  ruleCitation: string,
  sJd: number,
  eJd: number,
  refJd: number,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  ghatiConvention: GhatiConvention,
  note?: string
): MuhurtaWindow {
  const sD = jdToDate(sJd);
  const eD = jdToDate(eJd);
  const sIso = sD.toISOString();
  const eIso = eD.toISOString();
  const durSec = Math.max(0, (eJd - sJd) * 86400);
  const mins = Math.round(durSec / 60);
  const isActive = refJd >= sJd && refJd < eJd;
  return {
    id,
    name,
    sanskritName,
    hindiName,
    category,
    ruleCitation,
    startUtcIso: sIso,
    startLocalFormatted: formatInTimezone(sD, timeZone, true),
    endUtcIso: eIso,
    endLocalFormatted: formatInTimezone(eD, timeZone, true),
    durationSeconds: durSec,
    durationFormatted: mins >= 60 ? `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m` : `${mins}m`,
    ghatiSpan: computeGhatiPalaSpan(sIso, eIso, latitudeDeg, longitudeDeg, timeZone, ghatiConvention),
    isActiveNow: isActive,
    remainingSeconds: isActive ? Math.max(0, (eJd - refJd) * 86400) : null,
    note,
  };
}

/**
 * Computes all Auspicious & Inauspicious Muhurtas for the Vedic solar day containing `date`.
 */
export function computeMuhurtasAt(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  timeZone: string,
  profileId: TraditionProfileId = 'DRIK_NORTH_PURNIMANTA',
  ayanamshaOverride?: AyanamshaId,
  ghatiConvention: GhatiConvention = 'PROPORTIONAL_DINAMANA'
): MuhurtaReport {
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamsha = ayanamshaOverride ?? profile.ayanamshaDefault;
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const panchang = computePanchangAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamsha, ghatiConvention);
  const wd = panchang.vaar.index; // 0=Sun..6=Sat

  const dinaDays = bounds.sunsetJd - bounds.prevSunriseJd;
  const ratriDays = bounds.nextSunriseJd - bounds.sunsetJd;
  const dayMuh = dinaDays / 15.0; // 1 daytime Muhurta
  const nightMuh = ratriDays / 15.0; // 1 nighttime Muhurta
  const day8 = dinaDays / 8.0; // 1/8th Dinamana
  const night8 = ratriDays / 8.0; // 1/8th Ratrimana

  const auspicious: MuhurtaWindow[] = [];
  const inauspicious: MuhurtaWindow[] = [];

  // 1. Abhijit Muhurta (8th Muhurta of Dinamana)
  auspicious.push(
    buildWindow(
      'abhijit',
      'Abhijit Muhurta',
      'Abhijit Muhūrta',
      'अभिजित मुहूर्त',
      'Auspicious',
      '8th Muhurta (midpoint) of Dinamana (7/15 to 8/15 from Sunrise)',
      bounds.prevSunriseJd + 7 * dayMuh,
      bounds.prevSunriseJd + 8 * dayMuh,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention,
      wd === 3 ? profile.abhijitWednesdayNote : undefined
    )
  );

  // 2. Brahma Muhurta (2 Muhurtas before next Sunrise)
  if (profileId === 'DRIK_SOUTH_AMANTA') {
    auspicious.push(
      buildWindow(
        'brahma',
        'Brahma Muhurta',
        'Brāhma Muhūrta',
        'ब्रह्म मुहूर्त',
        'Auspicious',
        '96m to 48m before local Sunrise (Drik South Fixed Muhurta rule)',
        bounds.nextSunriseJd - 96 / 1440,
        bounds.nextSunriseJd - 48 / 1440,
        jdUtc,
        latitudeDeg,
        longitudeDeg,
        timeZone,
        ghatiConvention
      )
    );
  } else {
    auspicious.push(
      buildWindow(
        'brahma',
        'Brahma Muhurta',
        'Brāhma Muhūrta',
        'ब्रह्म मुहूर्त',
        'Auspicious',
        '14th Muhurta of Ratrimana (13/15 to 14/15 of Night)',
        bounds.sunsetJd + 13 * nightMuh,
        bounds.sunsetJd + 14 * nightMuh,
        jdUtc,
        latitudeDeg,
        longitudeDeg,
        timeZone,
        ghatiConvention
      )
    );
  }

  // 3. Godhuli Muhurta (Sunset ± 12 minutes)
  auspicious.push(
    buildWindow(
      'godhuli',
      'Godhuli Muhurta',
      'Godhūli Muhūrta',
      'गोधूलि मुहूर्त',
      'Auspicious',
      '12 minutes before to 12 minutes after local Sunset',
      bounds.sunsetJd - 12 / 1440,
      bounds.sunsetJd + 12 / 1440,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 4. Vijay Muhurta (11th Muhurta of Dinamana)
  auspicious.push(
    buildWindow(
      'vijay',
      'Vijay Muhurta',
      'Vijaya Muhūrta',
      'विजय मुहूर्त',
      'Auspicious',
      '11th Muhurta of Dinamana (10/15 to 11/15 from Sunrise)',
      bounds.prevSunriseJd + 10 * dayMuh,
      bounds.prevSunriseJd + 11 * dayMuh,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 5. Nishita Kaal (8th Muhurta of Ratrimana)
  auspicious.push(
    buildWindow(
      'nishita',
      'Nishita Kaal',
      'Niśītha Kāla',
      'निशीथ काल',
      'Auspicious',
      '8th Muhurta (midpoint) of Ratrimana (7/15 to 8/15 from Sunset)',
      bounds.sunsetJd + 7 * nightMuh,
      bounds.sunsetJd + 8 * nightMuh,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 6. Pradosh Kaal
  const pradoshStart =
    profileId === 'DRIK_SOUTH_AMANTA' ? bounds.sunsetJd - 1.5 * nightMuh : bounds.sunsetJd;
  const pradoshEnd =
    profileId === 'DRIK_SOUTH_AMANTA' ? bounds.sunsetJd + 1.5 * nightMuh : bounds.sunsetJd + 3 * nightMuh;
  auspicious.push(
    buildWindow(
      'pradosh',
      'Pradosh Kaal',
      'Pradoṣa Kāla',
      'प्रदोष काल',
      'Auspicious',
      profile.pradoshRule,
      pradoshStart,
      pradoshEnd,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 7. Amrit Kaal (from current Nakshatra)
  const nakStartJd = dateToJD(new Date(panchang.nakshatra.startUtcIso));
  const nakEndJd = dateToJD(new Date(panchang.nakshatra.endUtcIso));
  const nakSpanJd = nakEndJd - nakStartJd;
  const nakIdx0 = panchang.nakshatra.meta.number - 1;
  const amritStartFrac = AMRIT_KAAL_START_GHATI_27[nakIdx0] / 60.0;
  const amritEndFrac = amritStartFrac + 4.0 / 60.0;
  auspicious.push(
    buildWindow(
      'amrit_kaal',
      'Amrit Kaal',
      'Amṛta Kāla',
      'अमृत काल',
      'Auspicious',
      `Nakshatra ${panchang.nakshatra.meta.english} Amrit offset (${AMRIT_KAAL_START_GHATI_27[nakIdx0]}–${AMRIT_KAAL_START_GHATI_27[nakIdx0] + 4} Ghatis of Nakshatra)`,
      nakStartJd + amritStartFrac * nakSpanJd,
      nakStartJd + amritEndFrac * nakSpanJd,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // --- INAUSPICIOUS PERIODS ---
  // 1. Rahu Kaal: Sun=8, Mon=2, Tue=7, Wed=5, Thu=6, Fri=4, Sat=3 (1-indexed 8th parts of Dinamana)
  const rahuSlot = [8, 2, 7, 5, 6, 4, 3][wd] - 1;
  inauspicious.push(
    buildWindow(
      'rahu_kaal',
      'Rahu Kaal',
      'Rāhu Kāla',
      'राहु काल',
      'Inauspicious',
      `Slot ${rahuSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + rahuSlot * day8,
      bounds.prevSunriseJd + (rahuSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 2. Yamaganda: Sun=5, Mon=4, Tue=3, Wed=2, Thu=1, Fri=7, Sat=6
  const yamaSlot = [5, 4, 3, 2, 1, 7, 6][wd] - 1;
  inauspicious.push(
    buildWindow(
      'yamaganda',
      'Yamaganda',
      'Yamagaṇḍa',
      'यमगण्ड',
      'Inauspicious',
      `Slot ${yamaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + yamaSlot * day8,
      bounds.prevSunriseJd + (yamaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 3. Gulika Kaal (Day): Sun=7, Mon=6, Tue=5, Wed=4, Thu=3, Fri=2, Sat=1
  const gulikaSlot = [7, 6, 5, 4, 3, 2, 1][wd] - 1;
  inauspicious.push(
    buildWindow(
      'gulika_day',
      'Gulika Kaal (Day)',
      'Gulika Kāla (Diva)',
      'गुलिक काल (दिन)',
      'Inauspicious',
      `Slot ${gulikaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + gulikaSlot * day8,
      bounds.prevSunriseJd + (gulikaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 4. Gulika Kaal (Night): Sun=3, Mon=2, Tue=1, Wed=7, Thu=6, Fri=5, Sat=4
  const gulikaNightSlot = [3, 2, 1, 7, 6, 5, 4][wd] - 1;
  inauspicious.push(
    buildWindow(
      'gulika_night',
      'Gulika Kaal (Night)',
      'Gulika Kāla (Rātri)',
      'गुलिक काल (रात्रि)',
      'Inauspicious',
      `Slot ${gulikaNightSlot + 1}/8 of Ratrimana for ${panchang.vaar.english}`,
      bounds.sunsetJd + gulikaNightSlot * night8,
      bounds.sunsetJd + (gulikaNightSlot + 1) * night8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 5. Dur Muhurta (1-indexed out of 15 Day Muhurtas)
  const durSlots: Record<number, number[]> = {
    0: [14], // Sun
    1: [9, 12], // Mon
    2: [4], // Tue (+ night slot 7)
    3: [8], // Wed
    4: [6, 12], // Thu
    5: [4, 9], // Fri
    6: [1, 2], // Sat
  };
  durSlots[wd].forEach((slot1, idx) => {
    inauspicious.push(
      buildWindow(
        `dur_muhurta_${idx + 1}`,
        `Dur Muhurta ${durSlots[wd].length > 1 ? idx + 1 : ''}`.trim(),
        'Durmuhūrta',
        'दुर्मुहूर्त',
        'Inauspicious',
        `Day Muhurta ${slot1}/15 for ${panchang.vaar.english} (Muhurta Chintamani)`,
        bounds.prevSunriseJd + (slot1 - 1) * dayMuh,
        bounds.prevSunriseJd + slot1 * dayMuh,
        jdUtc,
        latitudeDeg,
        longitudeDeg,
        timeZone,
        ghatiConvention
      )
    );
  });

  // 6. Varjyam (Nakshatra Tyajya)
  const varjStartFrac = VARJYAM_START_GHATI_27[nakIdx0] / 60.0;
  const varjEndFrac = varjStartFrac + 4.0 / 60.0;
  inauspicious.push(
    buildWindow(
      'varjyam',
      'Varjyam (Tyajya)',
      'Varjyam',
      'वर्ज्यम्',
      'Inauspicious',
      `Nakshatra ${panchang.nakshatra.meta.english} Varjyam (${VARJYAM_START_GHATI_27[nakIdx0]}–${VARJYAM_START_GHATI_27[nakIdx0] + 4} Ghatis of Nakshatra)`,
      nakStartJd + varjStartFrac * nakSpanJd,
      nakStartJd + varjEndFrac * nakSpanJd,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  // 7. Bhadra (if current Karana is Vishti)
  if (panchang.karana.meta.isBhadra) {
    inauspicious.push(
      buildWindow(
        'bhadra',
        `Bhadra (${panchang.karana.bhadraLoka})`,
        'Bhadrā (Viṣṭi Karaṇa)',
        'भद्रा (विष्टि करण)',
        'Inauspicious',
        `Vishti Karana active; Loka determined by Moon in ${panchang.moonRashi.sanskrit}`,
        dateToJD(new Date(panchang.karana.startUtcIso)),
        dateToJD(new Date(panchang.karana.endUtcIso)),
        jdUtc,
        latitudeDeg,
        longitudeDeg,
        timeZone,
        ghatiConvention
      )
    );
  }

  // 8. Kulika, Kantaka, Yama Ghantaka, Ardha Prahara (Traditional 8th-part Day slots)
  const kulikaSlot = [7, 6, 5, 4, 3, 2, 1][wd] - 1;
  const kantakaSlot = [6, 5, 4, 3, 2, 1, 7][wd] - 1;
  const yamaGhantakaSlot = [4, 3, 2, 1, 7, 6, 5][wd] - 1;
  const ardhaPraharaSlot = [3, 2, 1, 7, 6, 5, 4][wd] - 1;

  inauspicious.push(
    buildWindow(
      'kulika',
      'Kulika',
      'Kulika',
      'कुलिक',
      'Inauspicious',
      `Slot ${kulikaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + kulikaSlot * day8,
      bounds.prevSunriseJd + (kulikaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    ),
    buildWindow(
      'kantaka',
      'Kantaka (Mrityu)',
      'Kaṇṭaka',
      'कंटक',
      'Inauspicious',
      `Slot ${kantakaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + kantakaSlot * day8,
      bounds.prevSunriseJd + (kantakaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    ),
    buildWindow(
      'yama_ghantaka',
      'Yama Ghantaka',
      'Yamaghaṇṭaka',
      'यमघंटक',
      'Inauspicious',
      `Slot ${yamaGhantakaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + yamaGhantakaSlot * day8,
      bounds.prevSunriseJd + (yamaGhantakaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    ),
    buildWindow(
      'ardha_prahara',
      'Ardha Prahara',
      'Ardhaprahara',
      'अर्धप्रहर',
      'Inauspicious',
      `Slot ${ardhaPraharaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + ardhaPraharaSlot * day8,
      bounds.prevSunriseJd + (ardhaPraharaSlot + 1) * day8,
      jdUtc,
      latitudeDeg,
      longitudeDeg,
      timeZone,
      ghatiConvention
    )
  );

  return {
    profile,
    auspicious,
    inauspicious,
    activeAuspicious: auspicious.filter((m) => m.isActiveNow),
    activeInauspicious: inauspicious.filter((m) => m.isActiveNow),
  };
}
