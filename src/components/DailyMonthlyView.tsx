import React, { useEffect, useState } from 'react';
import type { UILang } from '../App.tsx';
import { NAKSHATRAS, RASHIS } from '../engine/panchang/constants.ts';
import type { GhatiConvention } from '../engine/time/ghatiPala.ts';

interface DailyMonthlyViewProps {
  latitudeDeg: number;
  longitudeDeg: number;
  timeZone: string;
  locationName: string;
  ayanamshaId: string;
  traditionProfileId: string;
  ghatiConvention: GhatiConvention;
  selectedDate: string;
  onChangeDate: (dateStr: string) => void;
  lang: UILang;
  onChangeLang: (l: UILang) => void;
}

type SubTab = 'daily' | 'hora_doghati' | 'schedules' | 'monthly' | 'yearly' | 'bala';

export const DailyMonthlyView: React.FC<DailyMonthlyViewProps> = ({
  latitudeDeg,
  longitudeDeg,
  timeZone,
  locationName,
  ayanamshaId,
  traditionProfileId,
  ghatiConvention,
  selectedDate,
  onChangeDate,
  lang,
  onChangeLang,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('daily');
  const [dailyData, setDailyData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [yearlyData, setYearlyData] = useState<any>(null);
  const [weeklyRahu, setWeeklyRahu] = useState<any[]>([]);
  const [monthlyPanchak, setMonthlyPanchak] = useState<any[]>([]);
  const [monthlyBhadra, setMonthlyBhadra] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [monthInput, setMonthInput] = useState(selectedDate.slice(0, 7));
  const [yearInput, setYearInput] = useState(selectedDate.slice(0, 4));

  // Tara & Chandra Bala inputs
  const [janmaNak, setJanmaNak] = useState(1);
  const [janmaRashi, setJanmaRashi] = useState(1);
  const [balaResult, setBalaResult] = useState<any>(null);
  const [taraChandraLists, setTaraChandraLists] = useState<any>(null);

  const hi = lang === 'hi';

  const commonParams = `lat=${latitudeDeg}&lon=${longitudeDeg}&tz=${encodeURIComponent(
    timeZone
  )}&locationName=${encodeURIComponent(
    locationName
  )}&ayanamsha=${ayanamshaId}&profile=${traditionProfileId}&convention=${ghatiConvention}`;

  useEffect(() => {
    if (subTab === 'daily' || subTab === 'hora_doghati') {
      setLoading(true);
      fetch(`/api/v1/panchang/daily?date=${selectedDate}&${commonParams}`)
        .then((r) => r.json())
        .then((j) => setDailyData(j.data))
        .finally(() => setLoading(false));
    } else if (subTab === 'schedules') {
      const [y, m] = monthInput.split('-').map(Number);
      setLoading(true);
      Promise.all([
        fetch(`/api/v1/rahu-kaal/weekly?date=${selectedDate}&${commonParams}`).then((r) => r.json()),
        fetch(`/api/v1/panchak/monthly?year=${y}&month=${m}&${commonParams}`).then((r) => r.json()),
        fetch(`/api/v1/bhadra/monthly?year=${y}&month=${m}&${commonParams}`).then((r) => r.json()),
      ])
        .then(([rahuRes, panchakRes, bhadraRes]) => {
          setWeeklyRahu(rahuRes.data?.days ?? []);
          setMonthlyPanchak(panchakRes.data?.intervals ?? []);
          setMonthlyBhadra(bhadraRes.data?.intervals ?? []);
        })
        .finally(() => setLoading(false));
    } else if (subTab === 'monthly') {
      const [y, m] = monthInput.split('-').map(Number);
      setLoading(true);
      fetch(`/api/v1/panchang/monthly?year=${y}&month=${m}&compact=true&${commonParams}`)
        .then((r) => r.json())
        .then((j) => setMonthlyData(j.data))
        .finally(() => setLoading(false));
    } else if (subTab === 'yearly') {
      setLoading(true);
      fetch(`/api/v1/panchang/yearly?year=${yearInput}&${commonParams}`)
        .then((r) => r.json())
        .then((j) => setYearlyData(j.data))
        .finally(() => setLoading(false));
    } else if (subTab === 'bala') {
      setLoading(true);
      Promise.all([
        fetch(
          `/api/v1/special-yogas?date=${selectedDate}&janmaNakshatra=${janmaNak}&janmaRashi=${janmaRashi}&${commonParams}`
        ).then((r) => r.json()),
        fetch(`/api/v1/tara-chandra-lists?date=${selectedDate}&${commonParams}`).then((r) => r.json()),
      ])
        .then(([syRes, listsRes]) => {
          setBalaResult(syRes.data);
          setTaraChandraLists(listsRes.data);
        })
        .finally(() => setLoading(false));
    }
  }, [
    subTab,
    selectedDate,
    monthInput,
    yearInput,
    janmaNak,
    janmaRashi,
    latitudeDeg,
    longitudeDeg,
    timeZone,
    ayanamshaId,
    traditionProfileId,
    ghatiConvention,
  ]);

  const exportJson = (payload: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const spanShort = (span: any) => {
    if (!span) return '—';
    return hi
      ? `${span.start.formattedHi} → ${span.end.formattedHi}`
      : `${span.start.formattedEn} → ${span.end.formattedEn}`;
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
          {(
            [
              ['daily', hi ? 'दैनिक पंचांग' : 'Daily Transitions'],
              ['hora_doghati', hi ? 'होरा व दोगटी मुहूर्त' : 'Hora & Do-Ghati'],
              ['schedules', hi ? 'राहुकाल, पंचक व भद्रा' : 'Rahu Kaal, Panchak & Bhadra'],
              ['monthly', hi ? 'मासिक पंचांग' : 'Monthly Panchang'],
              ['yearly', hi ? 'वार्षिक तिथियाँ' : 'Yearly Milestones'],
              ['bala', hi ? 'ताराबल व चन्द्रबल' : 'Tara & Chandra Bala'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                subTab === id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Language Switch */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-md text-xs">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2 py-1 rounded font-medium ${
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
              className={`px-2 py-1 rounded font-medium ${
                lang === 'hi'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              हिं
            </button>
          </div>

          {(subTab === 'daily' || subTab === 'hora_doghati' || subTab === 'schedules') && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
              className="px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
            />
          )}
          {(subTab === 'monthly' || subTab === 'schedules') && (
            <input
              type="month"
              value={monthInput}
              onChange={(e) => setMonthInput(e.target.value)}
              className="px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
            />
          )}
          {subTab === 'daily' && dailyData && (
            <button
              type="button"
              onClick={() => exportJson(dailyData, `dg-panchang-${selectedDate}.json`)}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {hi ? 'JSON डाउनलोड' : 'Export JSON'}
            </button>
          )}
          {subTab === 'monthly' && monthlyData && (
            <button
              type="button"
              onClick={() => exportJson(monthlyData, `dg-monthly-${monthInput}.json`)}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {hi ? 'JSON डाउनलोड' : 'Export JSON'}
            </button>
          )}
          {subTab === 'yearly' && (
            <input
              type="number"
              min={1900}
              max={2100}
              value={yearInput}
              onChange={(e) => setYearInput(e.target.value)}
              className="w-24 px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
            />
          )}
        </div>
      </div>

      {loading && (
        <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {hi
            ? 'खगोलीय गणना एवं तालिकाएँ तैयार हो रही हैं...'
            : 'Computing astronomical transitions and rule schedules...'}
        </div>
      )}

      {/* 1. DAILY CHRONOLOGICAL PANCHANG */}
      {!loading && subTab === 'daily' && dailyData && (
        <div className="space-y-6">
          {/* Sun, Moon, Sunrise Lagna & Samvat Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold mt-0.5">
                {dailyData.sunEvents.sunrise.localFormatted?.slice(11, 16) ?? '—'} /{' '}
                {dailyData.sunEvents.sunset.localFormatted?.slice(11, 16) ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'सूर्योदय लग्न' : 'Sunrise Lagna'}
              </div>
              <div className="text-sm font-semibold text-amber-700 dark:text-amber-400 mt-0.5">
                {dailyData.sunriseLagna
                  ? hi
                    ? `${dailyData.sunriseLagna.rashi.hindi} (${dailyData.sunriseLagna.rashi.modalityHi})`
                    : `${dailyData.sunriseLagna.rashi.sanskrit} (${dailyData.sunriseLagna.rashi.modality})`
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'चन्द्रोदय / अस्त' : 'Moonrise / Set'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold mt-0.5">
                {dailyData.moonEvents.moonrise.localFormatted?.slice(11, 16) ?? '—'} /{' '}
                {dailyData.moonEvents.moonset.localFormatted?.slice(11, 16) ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'दिनमान' : 'Dinamana'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold mt-0.5">
                {dailyData.sunEvents.dayLengthFormatted}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'मास व पक्ष' : 'Lunar Month'}
              </div>
              <div className="text-sm font-semibold mt-0.5">
                {hi
                  ? `${dailyData.calendar.purnimantaMonth.hindi} (${dailyData.calendar.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'})`
                  : `${dailyData.calendar.activeMonthName} (${dailyData.calendar.paksha})`}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'कलि / शक / विक्रम' : 'Kali / Shaka / Vikram'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold mt-0.5">
                {dailyData.calendar.kaliSamvat} / {dailyData.calendar.shakaSamvat} /{' '}
                {dailyData.calendar.vikramSamvat}
              </div>
            </div>
          </div>

          {/* All Chronological Panchang Transitions with Clock + Ghati-Pala */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {hi
                ? `${dailyData.date} के समस्त पंचांग परिवर्तन (घड़ी समय एवं घटी-पल)`
                : `Chronological Panchang Transitions for ${dailyData.date} (Clock & Ghati-Pala)`}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              {(
                [
                  [hi ? 'तिथि परिवर्तन' : 'Tithi Transitions', dailyData.transitions.tithis, false],
                  [hi ? 'नक्षत्र व स्वामी' : 'Nakshatra & Swami', dailyData.transitions.nakshatras, true],
                  [hi ? 'नित्य योग' : 'Nitya Yoga Transitions', dailyData.transitions.yogas, false],
                  [hi ? 'करण (भद्रा सहित)' : 'Karana Transitions', dailyData.transitions.karanas, false],
                ] as const
              ).map(([title, items, showLord]) => (
                <div key={title}>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                    {items.map((item: any, idx: number) => (
                      <div key={idx} className="py-2 flex items-start justify-between gap-2">
                        <div>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {hi ? item.meta.hindi : item.meta.english}{' '}
                            <span className="text-slate-500 font-normal">
                              ({hi ? item.meta.english : item.meta.hindi})
                            </span>
                          </div>
                          {showLord && (
                            <div className="text-slate-500 dark:text-slate-400">
                              {hi
                                ? `स्वामी: ${item.meta.lordHindi}`
                                : `Swami: ${item.meta.lord} (${item.meta.lordHindi})`}
                            </div>
                          )}
                          {item.extraLabel && (
                            <div className="text-rose-700 dark:text-rose-400 font-medium">
                              {item.extraLabel}
                            </div>
                          )}
                        </div>
                        <div className="font-mono tabular-nums text-right shrink-0">
                          <div className="text-slate-700 dark:text-slate-200">
                            {item.startLocalFormatted.slice(5, 16)} →{' '}
                            {item.endLocalFormatted.slice(5, 16)}
                          </div>
                          <div className="text-amber-700 dark:text-amber-400">
                            {spanShort(item.ghatiSpan)} (
                            {hi
                              ? item.ghatiSpan?.durationFormattedHi
                              : item.ghatiSpan?.durationFormattedEn}
                            )
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* All Pada (Charan) Transitions with Ghati-Pala */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {hi
                  ? 'नक्षत्र चरण (पद) तालिका — 108 पद सूक्ष्म घटी-पल अवधि'
                  : 'Nakshatra Charan (Pada) Transitions — Exact Clock & Ghati-Pala Spans'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {dailyData.transitions.padas.map((p: any, idx: number) => (
                  <div
                    key={idx}
                    className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded space-y-0.5"
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span>
                        {hi ? p.meta.nakshatra.hindi : p.meta.nakshatra.english}{' '}
                        {hi ? `चरण ${p.meta.padaNumber}` : `P${p.meta.padaNumber}`} ({p.meta.syllable})
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {p.startLocalFormatted.slice(11, 16)}–{p.endLocalFormatted.slice(11, 16)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-mono tabular-nums text-[11px] text-amber-700 dark:text-amber-400">
                      <span>{spanShort(p.ghatiSpan)}</span>
                      <span>
                        {hi ? p.ghatiSpan?.durationFormattedHi : p.ghatiSpan?.durationFormattedEn}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Choghadiya Day & Night (with Ghati-Pala) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {hi
                ? `दिन व रात्रि चोघड़िया (${dailyData.choghadiya.vaarEnglish})`
                : `Day & Night Choghadiya (${dailyData.choghadiya.vaarEnglish})`}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              {(
                [
                  [hi ? 'दिन का चोघड़िया' : 'Daytime Choghadiya', dailyData.choghadiya.day],
                  [hi ? 'रात्रि का चोघड़िया' : 'Nighttime Choghadiya', dailyData.choghadiya.night],
                ] as const
              ).map(([heading, rows]) => (
                <div key={heading}>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{heading}</h3>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-1.5">#</th>
                        <th className="py-1.5">{hi ? 'नाम' : 'Name'}</th>
                        <th className="py-1.5">{hi ? 'प्रकृति' : 'Class'}</th>
                        <th className="py-1.5 text-right">{hi ? 'समय / घटी-पल' : 'Clock / Ghati-Pala'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {rows.map((c: any) => (
                        <tr key={c.index}>
                          <td className="py-1.5 font-mono">{c.index}</td>
                          <td className="py-1.5 font-medium">
                            {hi ? c.meta.hindi : c.meta.name} ({hi ? c.meta.name : c.meta.hindi})
                          </td>
                          <td
                            className={`py-1.5 ${
                              c.meta.classification === 'Auspicious'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : c.meta.classification === 'Inauspicious'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {c.meta.classification}
                          </td>
                          <td className="py-1.5 text-right font-mono tabular-nums">
                            <div>
                              {c.startLocalFormatted.slice(11, 16)} – {c.endLocalFormatted.slice(11, 16)}
                            </div>
                            <div className="text-[11px] text-amber-700 dark:text-amber-400">
                              {spanShort(c.ghatiSpan)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>

          {/* Auspicious & Inauspicious Muhurtas (with Ghati-Pala) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {hi
                ? `दैनिक शुभ एवं अशुभ मुहूर्त (${dailyData.muhurtas.profile.name})`
                : `Muhurta Schedule (${dailyData.muhurtas.profile.name})`}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div>
                <h3 className="font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                  {hi ? 'शुभ मुहूर्त' : 'Auspicious Muhurtas'}
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dailyData.muhurtas.auspicious.map((m: any) => (
                    <div key={m.id} className="py-2 flex justify-between gap-4">
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {hi ? m.hindiName : m.name} · {hi ? m.name : m.hindiName}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">{m.ruleCitation}</div>
                      </div>
                      <div className="font-mono tabular-nums shrink-0 text-right">
                        <div>
                          {m.startLocalFormatted.slice(11, 16)} – {m.endLocalFormatted.slice(11, 16)} (
                          {m.durationFormatted})
                        </div>
                        <div className="text-amber-700 dark:text-amber-400">
                          {spanShort(m.ghatiSpan)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-rose-700 dark:text-rose-400 mb-2">
                  {hi ? 'अशुभ काल (वर्ज्य)' : 'Inauspicious Periods'}
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dailyData.muhurtas.inauspicious.map((m: any) => (
                    <div key={m.id} className="py-2 flex justify-between gap-4">
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {hi ? m.hindiName : m.name} · {hi ? m.name : m.hindiName}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">{m.ruleCitation}</div>
                      </div>
                      <div className="font-mono tabular-nums shrink-0 text-right">
                        <div>
                          {m.startLocalFormatted.slice(11, 16)} – {m.endLocalFormatted.slice(11, 16)} (
                          {m.durationFormatted})
                        </div>
                        <div className="text-amber-700 dark:text-amber-400">
                          {spanShort(m.ghatiSpan)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 2. HORA (24H) & DO-GHATI MUHURTA (30 MUHURTAS) */}
      {!loading && subTab === 'hora_doghati' && dailyData && (
        <div className="space-y-8">
          {/* 24-Hour Planetary Hora Table */}
          {dailyData.hora && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {hi
                    ? `24 घंटे की ग्रह होरा तालिका — ${dailyData.hora.vaarHindi}`
                    : `24-Hour Planetary Hora Table — ${dailyData.hora.vaarEnglish}`}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {hi
                    ? '12 दिन की होरा + 12 रात्रि की होरा (सूर्योदय से अगले सूर्योदय तक)'
                    : '12 Daytime + 12 Nighttime Horas (Sunrise to Next Sunrise)'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 font-medium">#</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'अवधि' : 'Period'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'होरा स्वामी' : 'Hora Planet'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'प्रकृति व मार्गदर्शन' : 'Nature & Guidance'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'आधुनिक समय' : 'Clock Window'}</th>
                      <th className="py-2 text-right font-medium">{hi ? 'घटी-पल अवधि' : 'Ghati-Pala Span'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {dailyData.hora.horas.map((h: any) => (
                      <tr
                        key={h.index}
                        className={
                          h.isCurrent
                            ? 'bg-amber-50/70 dark:bg-amber-950/20'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2 pr-3 font-mono tabular-nums">{h.index}</td>
                        <td className="py-2 pr-3 whitespace-nowrap">{hi ? h.periodHi : h.period}</td>
                        <td className="py-2 pr-3 font-semibold whitespace-nowrap text-slate-900 dark:text-slate-100">
                          {hi ? `${h.planet.hindi} (${h.planet.english})` : `${h.planet.sanskrit} (${h.planet.english})`}
                        </td>
                        <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {hi ? h.planet.natureHi : h.planet.natureEn}
                          </span>{' '}
                          — {hi ? h.planet.guidanceHi : h.planet.guidanceEn}
                        </td>
                        <td className="py-2 pr-3 font-mono tabular-nums whitespace-nowrap">
                          {h.startLocalFormatted.slice(11, 16)} – {h.endLocalFormatted.slice(11, 16)}
                        </td>
                        <td className="py-2 text-right font-mono tabular-nums whitespace-nowrap text-amber-700 dark:text-amber-400">
                          {spanShort(h.ghatiSpan)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 30 Do-Ghati Muhurta Table */}
          {dailyData.doGhatiMuhurta && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {hi
                    ? '30 दोगटी मुहूर्त तालिका (प्रहर एवं शुभता अनुसार)'
                    : '30 Classical Do-Ghati Muhurta Table (Grouped by Prahara)'}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {hi ? '15 दिन के मुहूर्त + 15 रात्रि के मुहूर्त' : '15 Day Muhurtas + 15 Night Muhurtas'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 font-medium">#</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'प्रहर (भाग)' : 'Prahara'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'मुहूर्त नाम' : 'Muhurta Name'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'स्वभाव / फल' : 'Nature'}</th>
                      <th className="py-2 pr-3 font-medium">{hi ? 'आधुनिक समय' : 'Clock Window'}</th>
                      <th className="py-2 text-right font-medium">{hi ? 'घटी-पल अवधि' : 'Ghati-Pala Span'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {dailyData.doGhatiMuhurta.muhurtas.map((m: any) => (
                      <tr
                        key={m.meta.index}
                        className={
                          m.isCurrent
                            ? 'bg-amber-50/70 dark:bg-amber-950/20'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2 pr-3 font-mono tabular-nums">{m.meta.index}</td>
                        <td className="py-2 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {hi ? `${m.meta.praharaHi} (${m.periodHi})` : `${m.meta.praharaEn} (${m.period})`}
                        </td>
                        <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                          {hi ? `${m.meta.hindi} (${m.meta.english})` : `${m.meta.english} (${m.meta.hindi})`}
                        </td>
                        <td
                          className={`py-2 pr-3 font-medium whitespace-nowrap ${
                            m.meta.natureEn === 'Auspicious'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : m.meta.natureEn === 'Inauspicious'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {hi ? m.meta.natureHi : m.meta.natureEn}
                        </td>
                        <td className="py-2 pr-3 font-mono tabular-nums whitespace-nowrap">
                          {m.startLocalFormatted.slice(11, 16)} – {m.endLocalFormatted.slice(11, 16)}
                        </td>
                        <td className="py-2 text-right font-mono tabular-nums whitespace-nowrap text-amber-700 dark:text-amber-400">
                          {spanShort(m.ghatiSpan)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* 3. WEEKLY RAHU KAAL, MONTHLY PANCHAK & MONTHLY BHADRA */}
      {!loading && subTab === 'schedules' && (
        <div className="space-y-8">
          {/* Weekly Rahu Kaal */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {hi
                ? `साप्ताहिक राहुकाल तालिका (${selectedDate} से 7 दिन)`
                : `Weekly Rahu Kaal Schedule (7 Days from ${selectedDate})`}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4 font-medium">{hi ? 'दिनांक' : 'Date'}</th>
                    <th className="py-2 pr-4 font-medium">{hi ? 'वार' : 'Weekday'}</th>
                    <th className="py-2 pr-4 font-medium">{hi ? 'राहुकाल (घड़ी समय)' : 'Rahu Kaal (Clock)'}</th>
                    <th className="py-2 pr-4 font-medium">{hi ? 'राहुकाल (घटी-पल)' : 'Rahu Kaal (Ghati-Pala)'}</th>
                    <th className="py-2 text-right font-medium">{hi ? 'अवधि' : 'Duration'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {weeklyRahu.map((r) => (
                    <tr key={r.date} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 pr-4 font-mono tabular-nums font-medium">{r.date}</td>
                      <td className="py-2 pr-4">{hi ? r.vaarHindi : r.vaarEnglish}</td>
                      <td className="py-2 pr-4 font-mono tabular-nums text-rose-700 dark:text-rose-400 font-medium">
                        {r.startLocalFormatted.slice(11, 16)} – {r.endLocalFormatted.slice(11, 16)}
                      </td>
                      <td className="py-2 pr-4 font-mono tabular-nums text-amber-700 dark:text-amber-400">
                        {spanShort(r.ghatiSpan)}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums text-slate-500">
                        {hi ? r.ghatiSpan?.durationFormattedHi : r.ghatiSpan?.durationFormattedEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Panchak */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {hi ? `मासिक पंचक — ${monthInput}` : `Monthly Panchak — ${monthInput}`}
              </h2>
              {monthlyPanchak.length === 0 ? (
                <p className="text-xs text-slate-500">{hi ? 'कोई पंचक डेटा नहीं' : 'No Panchak windows'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {monthlyPanchak.map((p, i) => (
                    <div key={i} className="py-3 space-y-1">
                      <div className="font-semibold text-rose-700 dark:text-rose-400">
                        {p.panchakType}
                      </div>
                      <div className="font-mono tabular-nums flex justify-between">
                        <span className="text-slate-500">{hi ? 'प्रारंभ:' : 'Start:'}</span>
                        <span>
                          {p.startLocalFormatted.slice(0, 16)} ({hi ? p.startWeekdayHi : p.startWeekdayEn}) ·{' '}
                          {hi ? p.ghatiSpan?.start.formattedHi : p.ghatiSpan?.start.formattedEn}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums flex justify-between">
                        <span className="text-slate-500">{hi ? 'समाप्ति:' : 'End:'}</span>
                        <span>
                          {p.endLocalFormatted.slice(0, 16)} ({hi ? p.endWeekdayHi : p.endWeekdayEn}) ·{' '}
                          {hi ? p.ghatiSpan?.end.formattedHi : p.ghatiSpan?.end.formattedEn}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Monthly Bhadra */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {hi
                  ? `मासिक भद्रा (विष्टि करण) — ${monthInput}`
                  : `Monthly Bhadra (Vishti Karana) — ${monthInput}`}
              </h2>
              {monthlyBhadra.length === 0 ? (
                <p className="text-xs text-slate-500">{hi ? 'कोई भद्रा अंतराल नहीं' : 'No Bhadra windows'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-[520px] overflow-y-auto pr-1">
                  {monthlyBhadra.map((b, i) => (
                    <div key={i} className="py-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-rose-700 dark:text-rose-400">
                          {hi ? `भद्रा निवास: ${b.bhadraLoka}` : `Bhadra Loka: ${b.bhadraLoka}`}
                        </span>
                        <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
                          {hi ? b.ghatiSpan?.durationFormattedHi : b.ghatiSpan?.durationFormattedEn}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums flex justify-between">
                        <span className="text-slate-500">{hi ? 'प्रारंभ:' : 'Start:'}</span>
                        <span>
                          {b.startLocalFormatted.slice(0, 16)} ({hi ? b.startWeekdayHi : b.startWeekdayEn}) ·{' '}
                          {hi ? b.ghatiSpan?.start.formattedHi : b.ghatiSpan?.start.formattedEn}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums flex justify-between">
                        <span className="text-slate-500">{hi ? 'समाप्ति:' : 'End:'}</span>
                        <span>
                          {b.endLocalFormatted.slice(0, 16)} ({hi ? b.endWeekdayHi : b.endWeekdayEn}) ·{' '}
                          {hi ? b.ghatiSpan?.end.formattedHi : b.ghatiSpan?.end.formattedEn}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* 4. MONTHLY PANCHANG MATRIX */}
      {!loading && subTab === 'monthly' && monthlyData && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {hi
                ? `संपूर्ण मासिक पंचांग — ${monthlyData.year}-${String(monthlyData.month).padStart(2, '0')}`
                : `Complete Monthly Panchang — ${monthlyData.year}-${String(monthlyData.month).padStart(2, '0')}`}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {hi
                ? 'किसी भी तारीख पर क्लिक करके विस्तृत दैनिक पंचांग देखें'
                : 'Click any date to inspect the complete daily transition report'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">{hi ? 'दिनांक व वार' : 'Date & Vaar'}</th>
                  <th className="py-2 pr-3 font-medium">{hi ? 'सूर्योदय / अस्त' : 'Sun Rise / Set'}</th>
                  <th className="py-2 pr-3 font-medium">{hi ? 'तिथि परिवर्तन' : 'Tithi Transitions'}</th>
                  <th className="py-2 pr-3 font-medium">{hi ? 'नक्षत्र परिवर्तन' : 'Nakshatra Transitions'}</th>
                  <th className="py-2 pr-3 font-medium">{hi ? 'राहुकाल व अभिजित' : 'Rahu Kaal & Abhijit'}</th>
                  <th className="py-2 font-medium">{hi ? 'मास व व्रत' : 'Month & Vrats'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {monthlyData.days.map((day: any) => (
                  <tr key={day.date} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeDate(day.date);
                          setSubTab('daily');
                        }}
                        className="font-mono font-semibold text-indigo-700 dark:text-indigo-400 hover:underline"
                      >
                        {day.date}
                      </button>
                      <div className="text-slate-500">{hi ? day.vaar.hindi : day.vaar.english}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                      <div>{day.sunrise?.slice(11, 16) ?? '—'}</div>
                      <div className="text-slate-500">{day.sunset?.slice(11, 16) ?? '—'}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      {day.transitions.tithis.map((t: any, i: number) => (
                        <div key={i} className="whitespace-nowrap">
                          {hi ? t.meta.hindi : t.meta.english}{' '}
                          <span className="font-mono text-slate-500">
                            (→{t.endLocalFormatted.slice(11, 16)})
                          </span>
                        </div>
                      ))}
                    </td>
                    <td className="py-2.5 pr-3">
                      {day.transitions.nakshatras.map((n: any, i: number) => (
                        <div key={i} className="whitespace-nowrap">
                          {hi ? n.meta.hindi : n.meta.english}{' '}
                          <span className="font-mono text-slate-500">
                            (→{n.endLocalFormatted.slice(11, 16)})
                          </span>
                        </div>
                      ))}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                      <div className="text-rose-700 dark:text-rose-400">
                        RK {day.muhurtas.rahuKaal?.startLocalFormatted.slice(11, 16)}–
                        {day.muhurtas.rahuKaal?.endLocalFormatted.slice(11, 16)}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-400">
                        AB {day.muhurtas.abhijit?.startLocalFormatted.slice(11, 16)}–
                        {day.muhurtas.abhijit?.endLocalFormatted.slice(11, 16)}
                      </div>
                    </td>
                    <td className="py-2.5">
                      <div className="text-slate-700 dark:text-slate-300">
                        {day.calendar.purnimantaMonth} ({day.calendar.paksha})
                      </div>
                      {day.calendar.vrats.length > 0 && (
                        <div className="text-amber-700 dark:text-amber-400 font-medium">
                          {day.calendar.vrats.join(', ')}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 5. YEARLY MILESTONES */}
      {!loading && subTab === 'yearly' && yearlyData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {hi
                ? `सूर्य संक्रान्ति (${yearlyData.counts.sankrantis})`
                : `Solar Sankrantis (${yearlyData.counts.sankrantis})`}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {yearlyData.sankrantis.map((s: any, i: number) => (
                <div key={i} className="py-2 flex justify-between">
                  <span className="font-medium">{s.rashi}</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {s.timeLocal}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {hi
                ? `वार्षिक प्रमुख पर्व एवं पूर्णिमा (${yearlyData.counts.purnimas} पूर्णिमा)`
                : `Major Festivals & Purnima Dates (${yearlyData.counts.purnimas} Purnimas)`}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {yearlyData.festivals.map((f: any, i: number) => (
                <div key={i} className="py-2 flex justify-between gap-2">
                  <div>
                    <div className="font-medium text-amber-700 dark:text-amber-400">{f.name}</div>
                    <div className="text-slate-500">{f.rule}</div>
                  </div>
                  <span className="font-mono tabular-nums shrink-0">{f.date}</span>
                </div>
              ))}
              {yearlyData.purnimas.map((p: any, i: number) => (
                <div key={`p-${i}`} className="py-2 flex justify-between">
                  <span>{p.monthPurnimanta} Purnima</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    Ends {p.endLocal}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 6. TARA BALA & CHANDRA BALA CALCULATOR + FULL LISTS */}
      {!loading && subTab === 'bala' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {hi ? 'जन्म नक्षत्र चुनें' : 'Janma Nakshatra (Birth Star)'}
                </label>
                <select
                  value={janmaNak}
                  onChange={(e) => setJanmaNak(Number(e.target.value))}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                >
                  {NAKSHATRAS.map((n) => (
                    <option key={n.number} value={n.number}>
                      {n.number}. {hi ? n.hindi : n.english} ({hi ? n.english : n.hindi})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {hi ? 'जन्म राशि चुनें' : 'Janma Rashi (Birth Moon Sign)'}
                </label>
                <select
                  value={janmaRashi}
                  onChange={(e) => setJanmaRashi(Number(e.target.value))}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                >
                  {RASHIS.map((r) => (
                    <option key={r.number} value={r.number}>
                      {r.number}. {hi ? r.hindi : r.sanskrit} / {r.english}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {balaResult && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500">{hi ? 'व्यक्तिगत ताराबल परिणाम' : 'Tara Bala Result'}</div>
                  <div
                    className={`text-lg font-semibold mt-1 ${
                      balaResult.taraBala.isAuspicious
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {balaResult.taraBala.taraName} ({balaResult.taraBala.taraIndex}/9) ·{' '}
                    {balaResult.taraBala.isAuspicious
                      ? hi
                        ? 'शुभ'
                        : 'Auspicious'
                      : hi
                      ? 'अशुभ'
                      : 'Inauspicious'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    {balaResult.taraBala.interpretation}
                  </p>
                  <p className="text-slate-500 mt-2">{balaResult.taraBala.rule}</p>
                </div>

                <div>
                  <div className="text-slate-500">{hi ? 'व्यक्तिगत चन्द्रबल परिणाम' : 'Chandra Bala Result'}</div>
                  <div
                    className={`text-lg font-semibold mt-1 ${
                      balaResult.chandraBala.isAuspicious
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {balaResult.chandraBala.houseCount}th House from {balaResult.chandraBala.janmaRashi} ·{' '}
                    {balaResult.chandraBala.isAuspicious
                      ? hi
                        ? 'शुभ'
                        : 'Auspicious'
                      : hi
                      ? 'सामान्य / सावधानी'
                      : 'Moderate / Cautious'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    {balaResult.chandraBala.interpretation}
                  </p>
                  <p className="text-slate-500 mt-2">{balaResult.chandraBala.rule}</p>
                </div>
              </div>
            )}
          </section>

          {taraChandraLists && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 text-xs space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {hi
                  ? 'आज का एवं अगला ताराबल — चन्द्रबल (पूर्ण सूची)'
                  : 'Complete Auspicious Lists — Today & Next Tarabala / Chandrabala'}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      {hi
                        ? `आज का ताराबल (${taraChandraLists.currentNakshatra.hindi})`
                        : `Today's Tarabala (${taraChandraLists.currentNakshatra.english})`}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {taraChandraLists.todayTaraNakshatras
                        .map((n: any) => (hi ? n.hindi : n.english))
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {hi
                        ? `अगला ताराबल (${taraChandraLists.nextNakshatra.hindi} — ${taraChandraLists.nextNakshatra.startsAtLocal.slice(11, 16)})`
                        : `Next Tarabala (${taraChandraLists.nextNakshatra.english} at ${taraChandraLists.nextNakshatra.startsAtLocal.slice(11, 16)})`}
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {taraChandraLists.nextTaraNakshatras
                        .map((n: any) => (hi ? n.hindi : n.english))
                        .join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      {hi
                        ? `आज का चन्द्रबल (चन्द्र ${taraChandraLists.currentMoonRashi.hindi} राशि में)`
                        : `Today's Chandrabala (Moon in ${taraChandraLists.currentMoonRashi.sanskrit})`}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {taraChandraLists.todayChandraRashis
                        .map((r: any) => (hi ? `${r.hindi} (${r.houseCount})` : `${r.sanskrit} (${r.houseCount})`))
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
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
      )}
    </div>
  );
};
