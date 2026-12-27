import React, { useState } from 'react';
import type { UILang } from '../App.tsx';
import type { GhatiConvention } from '../engine/time/ghatiPala.ts';
import { SiderealWheel } from './SiderealWheel.tsx';

export interface MomentStatusPayload {
  observer: {
    locationName: string;
    latitudeDeg: number;
    longitudeDeg: number;
    timeZone: string;
  };
  configuration: {
    ayanamshaId: string;
    traditionProfileId: string;
    ghatiConvention: GhatiConvention;
    nodeMode: string;
  };
  timeScales: {
    isoUtc: string;
    localFormatted: string;
    timeZone: string;
    jdUtc: number;
    jdTt: number;
    deltaTSeconds: number;
    localSiderealTimeDeg: number;
    trueObliquityDeg: number;
  };
  ayanamsha: {
    name: string;
    valueDms: string;
    formulaDescription: string;
  };
  panchang: any;
  ghatiPala: any;
  lagna: any;
  sunriseLagna?: any;
  choghadiya: any;
  hora?: any;
  doGhatiMuhurta?: any;
  muhurta: any;
  sun: any;
  moon: any;
  grahas: any[];
  planetaryWars: any[];
  calendar: any;
  specialYogas: any;
  taraChandraLists?: any;
  nextTransitions: Array<{
    category: string;
    endingName: string;
    startingName: string;
    transitionLocalFormatted: string;
    remainingFormatted: string;
  }>;
}

interface LiveMomentViewProps {
  data: MomentStatusPayload;
  lang: UILang;
  onChangeLang: (l: UILang) => void;
  isLiveTicking: boolean;
  onToggleLive: () => void;
  ghatiConvention: GhatiConvention;
  onChangeGhatiConvention: (c: GhatiConvention) => void;
  onJumpToTimestamp: (isoUtc: string) => void;
}

function fmtDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function spanText(span: any, hi: boolean): string {
  if (!span) return '—';
  return hi
    ? `${span.start.formattedHi} – ${span.end.formattedHi}`
    : `${span.start.formattedEn} – ${span.end.formattedEn}`;
}

function spanDur(span: any, hi: boolean): string {
  if (!span) return '—';
  return hi ? span.durationFormattedHi : span.durationFormattedEn;
}

const AXIS_HI: Record<string, string> = {
  Tithi: 'तिथि',
  Nakshatra: 'नक्षत्र',
  Pada: 'नक्षत्र चरण',
  'Nitya Yoga': 'नित्य योग',
  Karana: 'करण',
  Lagna: 'लग्न',
  Choghadiya: 'चोघड़िया',
  Hora: 'होरा',
  'Do-Ghati Muhurta': 'दोगटी मुहूर्त',
  Muhurta: 'मुहूर्त',
  'Rahu Kaal': 'राहु काल',
};

export const LiveMomentView: React.FC<LiveMomentViewProps> = ({
  data,
  lang,
  onChangeLang,
  isLiveTicking,
  onToggleLive,
  ghatiConvention,
  onChangeGhatiConvention,
  onJumpToTimestamp,
}) => {
  const [convDate, setConvDate] = useState(data.timeScales.localFormatted.slice(0, 10));
  const [convGhati, setConvGhati] = useState('15');
  const [convPala, setConvPala] = useState('0');
  const [convVipala, setConvVipala] = useState('0');
  const [convResult, setConvResult] = useState<{
    localFormatted: string;
    utcIso: string;
    praharaLabel: string;
  } | null>(null);
  const [convBusy, setConvBusy] = useState(false);

  const handleConvertGhatiToClock = async (e: React.FormEvent) => {
    e.preventDefault();
    setConvBusy(true);
    try {
      const res = await fetch('/api/v1/ghati-pala/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ghati_to_timestamp',
          date: convDate,
          ghati: Number(convGhati),
          pala: Number(convPala),
          vipala: Number(convVipala),
          lat: data.observer.latitudeDeg,
          lon: data.observer.longitudeDeg,
          tz: data.observer.timeZone,
          convention: ghatiConvention,
        }),
      });
      const json = await res.json();
      if (json?.data) {
        setConvResult({
          localFormatted: json.data.localFormatted,
          utcIso: json.data.utcIso,
          praharaLabel: json.data.reading.praharaLabel,
        });
      }
    } finally {
      setConvBusy(false);
    }
  };

  const {
    panchang,
    ghatiPala,
    lagna,
    sunriseLagna,
    choghadiya,
    hora,
    doGhatiMuhurta,
    muhurta,
    sun,
    moon,
    calendar,
    specialYogas,
    taraChandraLists,
  } = data;

  const hi = lang === 'hi';
  const vedicTimeFormattedHi = `${String(ghatiPala.currentGhati).padStart(2, '0')} घटी : ${String(
    ghatiPala.currentPala
  ).padStart(2, '0')} पल : ${String(ghatiPala.currentVipala).padStart(2, '0')} विपल`;

  return (
    <div className="space-y-8">
      {/* Context Strip + EN/HI Toggle + Live Clock Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {data.observer.locationName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {data.observer.latitudeDeg.toFixed(4)}° N, {data.observer.longitudeDeg.toFixed(4)}° E
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{data.observer.timeZone}</span>
          <span aria-hidden="true">·</span>
          <span>
            {data.ayanamsha.name} ({data.ayanamsha.valueDms})
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switch */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-md text-xs">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1 rounded font-medium ${
                lang === 'en'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('hi')}
              className={`px-2.5 py-1 rounded font-medium ${
                lang === 'hi'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLive}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              isLiveTicking
                ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isLiveTicking
              ? hi
                ? 'लाइव घड़ी चालू'
                : 'Live Clock Running'
              : hi
              ? 'रुका हुआ · लाइव चालू करें'
              : 'Paused · Resume Live'}
          </button>
        </div>
      </div>

      {/* Focal Hero Split: Dual Modern + Vedic Chronometer & Sidereal Wheel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {hi
                    ? 'आधुनिक एवं वैदिक समय · पंचांग स्थिति'
                    : 'Modern Clock & Vedic Time · Moment Status'}
                </p>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                  {hi
                    ? `${panchang.vaar.hindi} · ${panchang.tithi.meta.hindi}`
                    : `${panchang.vaar.english} · ${panchang.tithi.meta.english}`}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  {hi
                    ? `${calendar.purnimantaMonth.hindi} (${calendar.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} पक्ष) · कलि सम्वत ${calendar.kaliSamvat} · शक ${calendar.shakaSamvat} · विक्रम ${calendar.vikramSamvat}`
                    : `${calendar.activeMonthName} (${calendar.paksha}) · Kali ${calendar.kaliSamvat} · Shaka ${calendar.shakaSamvat} · Vikram ${calendar.vikramSamvat}`}
                </p>
              </div>

              {/* Convention Segmented Switch */}
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                <button
                  type="button"
                  onClick={() => onChangeGhatiConvention('PROPORTIONAL_DINAMANA')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    ghatiConvention === 'PROPORTIONAL_DINAMANA'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {hi ? 'सापेक्ष 30/30 घटी' : 'Proportional 30/30'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGhatiConvention('FIXED_TRADITIONAL')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    ghatiConvention === 'FIXED_TRADITIONAL'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {hi ? 'स्थिर 24मि घटी' : 'Fixed 24m Ghati'}
                </button>
              </div>
            </div>

            {/* Dual Modern Clock + Vedic Ghati-Pala-Vipala Readout */}
            <div className="py-5 border-y border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {hi
                    ? `वैदिक समय (सूर्योदय से व्यतीत · ${ghatiPala.classification === 'Daytime' ? 'दिन' : 'रात्रि'})`
                    : `Vedic Time (${ghatiPala.classification})`}
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
                  {hi ? vedicTimeFormattedHi : ghatiPala.formattedGhatiPala}
                </div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums mt-1.5">
                  {hi
                    ? `मुहूर्त ${ghatiPala.muhurtaIndex}/30 · ${ghatiPala.praharaLabel}`
                    : `Muhurta ${ghatiPala.muhurtaIndex}/30 · ${ghatiPala.praharaLabel}`}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {hi ? 'आधुनिक समय (स्थानीय घड़ी)' : 'Modern Clock (Local Time)'}
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                  {data.timeScales.localFormatted.slice(11, 19)}
                </div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums mt-1.5">
                  {data.timeScales.localFormatted.slice(0, 10)} · JD (TT) {data.timeScales.jdTt.toFixed(4)} · LST {data.timeScales.localSiderealTimeDeg.toFixed(2)}°
                </div>
              </div>
            </div>

            {/* Dinamana / Ratrimana / Sunrise-Sunset / Remaining Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {hi ? 'दिनमान (दिन)' : 'Dinamana (Day)'}
                </div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {ghatiPala.dinamanaFormatted}
                </div>
                <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {ghatiPala.dinamanaGhatis.toFixed(2)} {hi ? 'घटी' : 'Gh'}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {hi ? 'रात्रिमान (रात्रि)' : 'Ratrimana (Night)'}
                </div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {ghatiPala.ratrimanaFormatted}
                </div>
                <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {ghatiPala.ratrimanaGhatis.toFixed(2)} {hi ? 'घटी' : 'Gh'}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {hi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset'}
                </div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {ghatiPala.sunriseLocalTime.slice(11, 19)}
                </div>
                <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {hi ? 'अस्त' : 'Set'} {ghatiPala.sunsetLocalTime.slice(11, 19)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {hi ? 'अहोरात्र में शेष' : 'Remaining in Day'}
                </div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {ghatiPala.remainingGhati} {hi ? 'घ' : 'Gh'} {ghatiPala.remainingPala}{' '}
                  {hi ? 'प' : 'Pa'}
                </div>
                <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {ghatiPala.remainingGhatisDecimal.toFixed(2)} {hi ? 'घटी शेष' : 'Gh left'}
                </div>
              </div>
            </div>
          </div>

          {/* Bidirectional Ghati-Pala -> Clock Converter */}
          <form
            onSubmit={handleConvertGhatiToClock}
            className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-end gap-3"
          >
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {hi ? 'घटी-पल से समय बदलें' : 'Convert Ghati-Pala on Date'}
              </label>
              <input
                type="date"
                value={convDate}
                onChange={(e) => setConvDate(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {hi ? 'घटी' : 'Ghati'}
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={convGhati}
                onChange={(e) => setConvGhati(e.target.value)}
                className="w-16 px-2 py-1.5 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {hi ? 'पल' : 'Pala'}
              </label>
              <input
                type="number"
                min={0}
                max={59}
                value={convPala}
                onChange={(e) => setConvPala(e.target.value)}
                className="w-16 px-2 py-1.5 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {hi ? 'विपल' : 'Vipala'}
              </label>
              <input
                type="number"
                min={0}
                max={59}
                value={convVipala}
                onChange={(e) => setConvVipala(e.target.value)}
                className="w-16 px-2 py-1.5 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
              />
            </div>
            <button
              type="submit"
              disabled={convBusy}
              className="px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded hover:opacity-90 whitespace-nowrap shrink-0"
            >
              {convBusy ? '...' : hi ? 'स्थानीय समय जानें' : 'To Local Time'}
            </button>

            {convResult && (
              <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  {convResult.localFormatted}
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToTimestamp(convResult.utcIso)}
                  className="underline text-indigo-600 dark:text-indigo-400 hover:opacity-80 whitespace-nowrap"
                >
                  {hi ? 'इस क्षण को देखें' : 'Inspect Moment'}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Right: Sidereal Wheel */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {hi ? 'निरयण भचक्र (ग्रह स्थिति)' : 'Nirayana Celestial Wheel'}
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {hi ? lagna.currentRashi.hindi : lagna.currentRashi.sanskrit} {lagna.degreeInRashiDms}
            </span>
          </div>
          <SiderealWheel
            grahas={data.grahas}
            lagnaDeg={lagna.siderealAscendantDeg}
            lagnaRashiName={
              hi
                ? `${lagna.currentRashi.hindi} (${lagna.currentRashi.modalityHi})`
                : `${lagna.currentRashi.sanskrit} (${lagna.currentRashi.english})`
            }
            ayanamshaDms={data.ayanamsha.valueDms}
          />
        </section>
      </div>

      {/* Vartaman Muhurta Strip: Hora · Choghadiya · Vartaman Lagna · Do-Ghati Muhurta */}
      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {hi
              ? 'वर्तमान मुहूर्त स्थिति (होरा · चोघड़िया · लग्न · दोगटी मुहूर्त)'
              : 'Vartaman Muhurta Snapshot (Hora · Choghadiya · Lagna · Do-Ghati)'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {hi ? 'आधुनिक घड़ी एवं घटी-पल दोनों में समय' : 'Simultaneous Clock Time & Ghati-Pala Spans'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* 1. Vartaman Hora */}
          {hora && (
            <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  {hi
                    ? `वर्तमान होरा (${hora.current.periodHi} ${hora.current.index}/24)`
                    : `Planetary Hora (${hora.current.period} ${hora.current.index}/24)`}
                </span>
                <span className="font-medium text-amber-700 dark:text-amber-400">
                  {hi ? hora.current.planet.natureHi : hora.current.planet.natureEn}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {hi
                  ? `${hora.current.planet.hindi} होरा`
                  : `${hora.current.planet.sanskrit} (${hora.current.planet.english})`}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {hi ? hora.current.planet.guidanceHi : hora.current.planet.guidanceEn}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">{hi ? 'समय' : 'Clock'}</span>
                  <span>
                    {hora.current.startLocalFormatted.slice(11, 16)} –{' '}
                    {hora.current.endLocalFormatted.slice(11, 16)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{hi ? 'घटी-पल' : 'Ghati-Pala'}</span>
                  <span className="text-amber-700 dark:text-amber-400">
                    {spanText(hora.current.ghatiSpan, hi)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{hi ? 'आगामी होरा' : 'Next'}</span>
                  <span>
                    {hi ? hora.next.planet.hindi : hora.next.planet.sanskrit} (
                    {spanDur(hora.current.ghatiSpan, hi)})
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* 2. Vartaman Choghadiya */}
          <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {hi
                  ? `चोघड़िया (${choghadiya.current.period === 'Day' ? 'दिन' : 'रात्रि'} ${choghadiya.current.index}/8)`
                  : `Choghadiya (${choghadiya.current.period} ${choghadiya.current.index}/8)`}
              </span>
              <span
                className={`font-medium ${
                  choghadiya.current.meta.classification === 'Auspicious'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : choghadiya.current.meta.classification === 'Inauspicious'
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {choghadiya.current.meta.classification}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {hi ? choghadiya.current.meta.hindi : choghadiya.current.meta.name}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {hi
                ? `स्वामी: ${choghadiya.current.meta.lord} · आगामी: ${choghadiya.next.meta.hindi}`
                : `Lord: ${choghadiya.current.meta.lord} · Next: ${choghadiya.next.meta.name}`}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'समय' : 'Clock'}</span>
                <span>
                  {choghadiya.current.startLocalFormatted.slice(11, 16)} –{' '}
                  {choghadiya.current.endLocalFormatted.slice(11, 16)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'घटी-पल' : 'Ghati-Pala'}</span>
                <span className="text-amber-700 dark:text-amber-400">
                  {spanText(choghadiya.current.ghatiSpan, hi)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{hi ? 'अवधि' : 'Duration'}</span>
                <span>
                  {choghadiya.current.durationFormatted} ·{' '}
                  {spanDur(choghadiya.current.ghatiSpan, hi)}
                </span>
              </div>
            </div>
          </article>

          {/* 3. Vartaman Lagna (with Modality) */}
          <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'वर्तमान लग्न' : 'Active Lagna'}
              </span>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
                {hi ? lagna.currentRashi.modalityHi : lagna.currentRashi.modality} ·{' '}
                {lagna.completionPercent.toFixed(0)}%
              </span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {hi
                ? `${lagna.currentRashi.hindi} लग्न`
                : `${lagna.currentRashi.sanskrit} (${lagna.currentRashi.english})`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {lagna.degreeInRashiDms} · {hi ? `स्वामी: ${lagna.currentRashi.lordHindi}` : `Lord: ${lagna.currentRashi.lord}`} ·{' '}
              {hi ? `आगामी: ${lagna.nextRashi.hindi}` : `Next: ${lagna.nextRashi.sanskrit}`}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'समय' : 'Clock'}</span>
                <span>
                  {lagna.startLocalFormatted.slice(11, 16)} –{' '}
                  {lagna.endLocalFormatted.slice(11, 16)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'घटी-पल' : 'Ghati-Pala'}</span>
                <span className="text-amber-700 dark:text-amber-400">
                  {spanText(lagna.ghatiSpan, hi)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{hi ? 'अवधि' : 'Duration'}</span>
                <span>
                  {fmtDuration(lagna.durationSeconds)} · {spanDur(lagna.ghatiSpan, hi)}
                </span>
              </div>
            </div>
          </article>

          {/* 4. Vartaman Do-Ghati Muhurta */}
          {doGhatiMuhurta && (
            <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  {hi
                    ? `दोगटी मुहूर्त (${doGhatiMuhurta.current.meta.index}/30 · ${doGhatiMuhurta.current.meta.praharaHi})`
                    : `Do-Ghati (${doGhatiMuhurta.current.meta.index}/30 · ${doGhatiMuhurta.current.meta.praharaEn})`}
                </span>
                <span
                  className={`font-medium ${
                    doGhatiMuhurta.current.meta.natureEn === 'Auspicious'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {hi ? doGhatiMuhurta.current.meta.natureHi : doGhatiMuhurta.current.meta.natureEn}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {hi
                  ? `${doGhatiMuhurta.current.meta.hindi} मुहूर्त`
                  : `${doGhatiMuhurta.current.meta.english} Muhurta`}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {hi
                  ? `प्रहर: ${doGhatiMuhurta.current.meta.praharaHi} (${doGhatiMuhurta.current.periodHi}) · आगामी: ${doGhatiMuhurta.next.meta.hindi}`
                  : `Prahara: ${doGhatiMuhurta.current.meta.praharaEn} (${doGhatiMuhurta.current.period}) · Next: ${doGhatiMuhurta.next.meta.english}`}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">{hi ? 'समय' : 'Clock'}</span>
                  <span>
                    {doGhatiMuhurta.current.startLocalFormatted.slice(11, 16)} –{' '}
                    {doGhatiMuhurta.current.endLocalFormatted.slice(11, 16)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{hi ? 'घटी-पल' : 'Ghati-Pala'}</span>
                  <span className="text-amber-700 dark:text-amber-400">
                    {spanText(doGhatiMuhurta.current.ghatiSpan, hi)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{hi ? 'अवधि' : 'Duration'}</span>
                  <span>
                    {doGhatiMuhurta.current.durationFormatted} ·{' '}
                    {spanDur(doGhatiMuhurta.current.ghatiSpan, hi)}
                  </span>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* Complete Panchang Cards (with Nakshatra Swami, Active Charan/Pada Ghati-Pala, Tithi & Yoga/Karana Ghati-Pala) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Tithi */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {hi
                ? `तिथि (#${panchang.tithi.meta.number}/30)`
                : `Tithi (${panchang.tithi.meta.paksha} · #${panchang.tithi.meta.number}/30)`}
            </span>
            <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
              {panchang.tithi.completionPercent.toFixed(1)}%
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {hi ? panchang.tithi.meta.hindi : panchang.tithi.meta.english}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {hi ? panchang.tithi.meta.english : panchang.tithi.meta.sanskritDevanagari} ·{' '}
            {panchang.tithi.meta.deity}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'प्रारंभ / अंत' : 'Clock'}</span>
              <span>
                {panchang.tithi.startLocalFormatted.slice(5, 16)} →{' '}
                {panchang.tithi.endLocalFormatted.slice(5, 16)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'घटी-पल' : 'Ghati-Pala'}</span>
              <span className="text-amber-700 dark:text-amber-400">
                {spanText(panchang.tithi.ghatiSpan, hi)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>{hi ? 'अवधि' : 'Span'}</span>
              <span>
                {fmtDuration(panchang.tithi.durationSeconds)} · {spanDur(panchang.tithi.ghatiSpan, hi)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 pt-1">
              <span>
                {hi ? 'आगामी:' : 'Next:'} {hi ? panchang.tithi.next.hindi : panchang.tithi.next.english}
              </span>
              <span>{fmtDuration(panchang.tithi.remainingSeconds)} left</span>
            </div>
          </div>
        </article>

        {/* Nakshatra + Swami + Active Charan (Pada) Ghati-Pala */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {hi
                ? `नक्षत्र (#${panchang.nakshatra.meta.number}/27) · चरण ${panchang.pada.padaNumber}/4`
                : `Nakshatra (#${panchang.nakshatra.meta.number}/27) · Pada ${panchang.pada.padaNumber}/4`}
            </span>
            <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
              {panchang.nakshatra.completionPercent.toFixed(1)}%
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {hi
              ? `${panchang.nakshatra.meta.hindi} — चरण ${panchang.pada.padaNumber} (${panchang.pada.syllable})`
              : `${panchang.nakshatra.meta.english} — Pada ${panchang.pada.padaNumber} (${panchang.pada.syllable})`}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {hi
              ? `नक्षत्र स्वामी: ${panchang.nakshatra.meta.lordHindi} · गण: ${panchang.nakshatra.meta.gana}`
              : `Nakshatra Swami: ${panchang.nakshatra.meta.lord} (${panchang.nakshatra.meta.lordHindi}) · Gana: ${panchang.nakshatra.meta.gana}`}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'नक्षत्र अंत' : 'Nak End'}</span>
              <span>
                {panchang.nakshatra.endLocalFormatted.slice(5, 16)} ·{' '}
                {hi ? panchang.nakshatra.ghatiSpan?.end.formattedHi : panchang.nakshatra.ghatiSpan?.end.formattedEn}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                {hi ? `चरण ${panchang.pada.padaNumber} समय` : `Pada ${panchang.pada.padaNumber} Clock`}
              </span>
              <span>
                {panchang.pada.startLocalFormatted.slice(11, 16)} –{' '}
                {panchang.pada.endLocalFormatted.slice(11, 16)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                {hi ? `चरण ${panchang.pada.padaNumber} घटी` : `Pada ${panchang.pada.padaNumber} Ghati`}
              </span>
              <span className="text-amber-700 dark:text-amber-400">
                {spanText(panchang.pada.ghatiSpan, hi)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 pt-1">
              <span>{hi ? 'चरण अवधि' : 'Pada Span'}</span>
              <span>
                {fmtDuration(panchang.pada.durationSeconds)} · {spanDur(panchang.pada.ghatiSpan, hi)}
              </span>
            </div>
          </div>
        </article>

        {/* Nitya Yoga & Karana */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {hi
                ? `योग (#${panchang.yoga.meta.number}/27) व करण`
                : `Yoga (#${panchang.yoga.meta.number}/27) & Karana`}
            </span>
            <span className="font-medium text-amber-700 dark:text-amber-400">
              {panchang.yoga.meta.quality}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {hi
              ? `${panchang.yoga.meta.hindi} · ${panchang.karana.meta.hindi}`
              : `${panchang.yoga.meta.english} · ${panchang.karana.meta.english}`}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {panchang.karana.meta.nature}
            {panchang.karana.bhadraLoka ? ` · Bhadra (${panchang.karana.bhadraLoka})` : ''}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'योग अंत' : 'Yoga End'}</span>
              <span>
                {panchang.yoga.endLocalFormatted.slice(5, 16)} ·{' '}
                {hi ? panchang.yoga.ghatiSpan?.end.formattedHi : panchang.yoga.ghatiSpan?.end.formattedEn}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'करण समय' : 'Karana'}</span>
              <span>
                {panchang.karana.startLocalFormatted.slice(11, 16)} –{' '}
                {panchang.karana.endLocalFormatted.slice(11, 16)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'करण घटी' : 'Karana Gh'}</span>
              <span className="text-amber-700 dark:text-amber-400">
                {spanText(panchang.karana.ghatiSpan, hi)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 pt-1">
              <span>{hi ? 'आगामी करण' : 'Next Karana'}</span>
              <span>{hi ? panchang.karana.next.hindi : panchang.karana.next.english}</span>
            </div>
          </div>
        </article>

        {/* Muhurta & Inauspicious Status */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {hi ? 'अशुभ काल एवं दिशाशूल' : 'Inauspicious Kaal & Disha Shula'}
            </span>
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {muhurta.activeInauspicious.length > 0
                ? hi
                  ? 'अशुभ काल सक्रिय'
                  : 'Kaal Active'
                : hi
                ? 'राहुकाल मुक्त'
                : 'Clear Now'}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {muhurta.activeAuspicious.length > 0
              ? hi
                ? muhurta.activeAuspicious[0].hindiName
                : muhurta.activeAuspicious[0].name
              : muhurta.activeInauspicious.length > 0
              ? hi
                ? muhurta.activeInauspicious[0].hindiName
                : muhurta.activeInauspicious[0].name
              : hi
              ? 'सामान्य दिन / रात्रि'
              : 'Standard Daytime / Night'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {hi ? 'दिशाशूल:' : 'Disha Shula:'} {specialYogas.dishaShula.shulaDirection}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'राहुकाल' : 'Rahu Kaal'}</span>
              <span className={muhurta.rahuKaal?.isActiveNow ? 'text-rose-700 dark:text-rose-400 font-semibold' : ''}>
                {muhurta.rahuKaal?.startLocalFormatted.slice(11, 16)}–
                {muhurta.rahuKaal?.endLocalFormatted.slice(11, 16)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'राहु घटी' : 'Rahu Gh'}</span>
              <span className="text-amber-700 dark:text-amber-400">
                {spanText(muhurta.rahuKaal?.ghatiSpan, hi)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{hi ? 'यमगण्ड' : 'Yamaganda'}</span>
              <span>
                {muhurta.yamaganda?.startLocalFormatted.slice(11, 16)}–
                {muhurta.yamaganda?.endLocalFormatted.slice(11, 16)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>{hi ? 'गुलिक काल' : 'Gulika'}</span>
              <span>
                {muhurta.gulika?.startLocalFormatted.slice(11, 16)}–
                {muhurta.gulika?.endLocalFormatted.slice(11, 16)}
              </span>
            </div>
          </div>
        </article>
      </div>

      {/* Upcoming Chronological Transitions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {hi ? 'आगामी क्रमिक परिवर्तन (सभी पंचांग एवं मुहूर्त अक्ष)' : 'Upcoming Chronological Transitions'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {hi
              ? 'शेष समय के अनुसार क्रमबद्ध खगोलीय परिवर्तन'
              : 'Brent root-solved exact boundary crossings ordered by remaining time'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-medium">{hi ? 'अंग' : 'Axis'}</th>
                <th className="py-2 pr-4 font-medium">{hi ? 'वर्तमान (समाप्त होने वाला)' : 'Active Now (Ending)'}</th>
                <th className="py-2 pr-4 font-medium">{hi ? 'आगामी (प्रारंभ होने वाला)' : 'Starting Next'}</th>
                <th className="py-2 pr-4 font-medium">{hi ? 'परिवर्तन समय' : 'Transition Local Time'}</th>
                <th className="py-2 text-right font-medium">{hi ? 'शेष समय' : 'Time Remaining'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {data.nextTransitions.map((t) => (
                <tr key={t.category} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                    {hi ? AXIS_HI[t.category] ?? t.category : t.category}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{t.endingName}</td>
                  <td className="py-2.5 pr-4 text-indigo-700 dark:text-indigo-400 font-medium">
                    {t.startingName}
                  </td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {t.transitionLocalFormatted}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                    {t.remainingFormatted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Sun/Moon + Calendar/Samvat/Sunrise Lagna */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {hi
              ? 'सूर्य-चन्द्र खगोलीय स्थिति एवं सूर्योदय लग्न'
              : 'Sun & Moon Horizon State + Sunrise Lagna'}
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs font-mono tabular-nums">
            <div className="space-y-1.5">
              <div className="text-slate-500 dark:text-slate-400 font-sans font-medium">
                {hi ? 'सूर्य एवं सूर्योदय लग्न' : 'Surya & Sunrise Lagna'}
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'उदय लग्न' : 'Sunrise Lagna'}</span>
                <span className="font-sans font-semibold text-amber-700 dark:text-amber-400">
                  {sunriseLagna
                    ? hi
                      ? `${sunriseLagna.rashi.hindi} (${sunriseLagna.rashi.modalityHi})`
                      : `${sunriseLagna.rashi.sanskrit} (${sunriseLagna.rashi.modality})`
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'उन्नतांश' : 'Altitude'}</span>
                <span>{sun.horizontal.apparentAltitudeDeg.toFixed(3)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'दिगंश' : 'Azimuth'}</span>
                <span>{sun.horizontal.azimuthDeg.toFixed(2)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'सूर्योदय / मध्याह्न' : 'Rise / Noon'}</span>
                <span>
                  {sun.dayEvents.sunrise.localFormatted?.slice(11, 16) ?? '—'} /{' '}
                  {sun.dayEvents.solarNoon.localFormatted?.slice(11, 16) ?? '—'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-slate-500 dark:text-slate-400 font-sans font-medium">
                {hi ? 'चन्द्र स्थिति (Chandra)' : 'Chandra (Moon)'}
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'चन्द्र राशि' : 'Moon Rashi'}</span>
                <span className="font-sans font-semibold">
                  {hi ? panchang.moonRashi.hindi : panchang.moonRashi.sanskrit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'प्रकाश कला' : 'Illumination'}</span>
                <span>{(moon.ephemeris.illuminatedFraction * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'चन्द्रोदय' : 'Moonrise'}</span>
                <span>{moon.dayEvents.moonrise.localFormatted?.slice(11, 19) ?? 'No Rise'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{hi ? 'चन्द्रास्त' : 'Moonset'}</span>
                <span>{moon.dayEvents.moonset.localFormatted?.slice(11, 19) ?? 'No Set'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {hi ? 'हिन्दू संवत, पंचक एवं विशेष योग' : 'Hindu Samvat, Panchak & Active Yogas'}
          </h3>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'अमांत / पूर्णिमांत: ' : 'Amanta / Purnimanta: '}
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {hi
                  ? `${calendar.amantaMonth.hindi} / ${calendar.purnimantaMonth.hindi}`
                  : `${calendar.amantaMonth.english} / ${calendar.purnimantaMonth.english}`}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'अयन व ऋतु: ' : 'Ayana & Ritu: '}
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {hi
                  ? `${calendar.ayana.hindi} · ${calendar.ritu.hindi}`
                  : `${calendar.ayana.english} · ${calendar.ritu.sanskrit}`}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'कलि / शक / विक्रम: ' : 'Kali / Shaka / Vikram: '}
              </span>
              <span className="font-mono tabular-nums font-semibold">
                {calendar.kaliSamvat} / {calendar.shakaSamvat} / {calendar.vikramSamvat}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'पंचक स्थिति: ' : 'Panchak: '}
              </span>
              <span
                className={`font-medium ${
                  specialYogas.panchak.isActive
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {specialYogas.panchak.isActive
                  ? specialYogas.panchak.type
                  : hi
                  ? 'निष्क्रिय (पंचक नहीं)'
                  : 'Inactive'}
              </span>
            </div>
            <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">
                {hi ? 'आज के विशेष योग: ' : 'Active Special Yogas: '}
              </span>
              {specialYogas.yogas.filter((y: any) => y.isActive).length > 0
                ? specialYogas.yogas
                    .filter((y: any) => y.isActive)
                    .map((y: any) => (hi ? y.hindiName : y.name))
                    .join(' · ')
                : hi
                ? 'वर्तमान में कोई विशेष सिद्धि/पुष्कर योग सक्रिय नहीं है'
                : 'No special Siddhi/Pushkara Yoga active right now'}
            </div>
          </div>
        </section>
      </div>

      {/* Auspicious Tarabala & Chandrabala Complete Lists ("आज का ताराबल / अगला ताराबल" & "आज का चन्द्रबल / अगला चन्द्रबल") */}
      {taraChandraLists && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {hi
                ? 'आज का एवं अगला ताराबल — चन्द्रबल'
                : 'Auspicious Tarabala & Chandrabala Lists (Today & Next)'}
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {hi
                ? `वर्तमान नक्षत्र: ${taraChandraLists.currentNakshatra.hindi} → अगला: ${taraChandraLists.nextNakshatra.hindi} (${taraChandraLists.nextNakshatra.startsAtLocal.slice(11, 16)})`
                : `Transit Nakshatra: ${taraChandraLists.currentNakshatra.english} → Next: ${taraChandraLists.nextNakshatra.english} (${taraChandraLists.nextNakshatra.startsAtLocal.slice(11, 16)})`}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="space-y-4">
              <div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  {hi
                    ? `आज का ताराबल (${taraChandraLists.currentNakshatra.hindi} में शुभ जन्म नक्षत्र)`
                    : `Today's Tarabala (Qualifying Birth Nakshatras in ${taraChandraLists.currentNakshatra.english})`}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {taraChandraLists.todayTaraNakshatras
                    .map((n: any) => (hi ? n.hindi : n.english))
                    .join(' · ')}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {hi
                    ? `अगला ताराबल (${taraChandraLists.nextNakshatra.hindi} के प्रारंभ पर)`
                    : `Next Tarabala (On ${taraChandraLists.nextNakshatra.english} Ingress)`}
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {taraChandraLists.nextTaraNakshatras
                    .map((n: any) => (hi ? n.hindi : n.english))
                    .join(' · ')}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  {hi
                    ? `आज का चन्द्रबल (चन्द्र ${taraChandraLists.currentMoonRashi.hindi} राशि में — शुभ जन्म राशियाँ)`
                    : `Today's Chandrabala (Moon in ${taraChandraLists.currentMoonRashi.sanskrit} — 1,3,6,7,10,11)`}
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {taraChandraLists.todayChandraRashis
                    .map((r: any) => (hi ? `${r.hindi} (${r.houseCount})` : `${r.sanskrit} (${r.houseCount})`))
                    .join(' · ')}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {hi
                    ? `अगला चन्द्रबल (${taraChandraLists.nextMoonRashi.hindi} राशि प्रवेश पर)`
                    : `Next Chandrabala (Moon in ${taraChandraLists.nextMoonRashi.sanskrit})`}
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {taraChandraLists.nextChandraRashis
                    .map((r: any) => (hi ? `${r.hindi} (${r.houseCount})` : `${r.sanskrit} (${r.houseCount})`))
                    .join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
