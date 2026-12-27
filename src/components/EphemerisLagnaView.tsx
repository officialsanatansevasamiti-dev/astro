import React, { useEffect, useState } from 'react';
import type { UILang } from '../App.tsx';
import type { GhatiConvention } from '../engine/time/ghatiPala.ts';
import type { MomentStatusPayload } from './LiveMomentView.tsx';

interface EphemerisLagnaViewProps {
  momentData: MomentStatusPayload & {
    ayanamshaComparison?: Array<{
      id: string;
      name: string;
      valueDeg: number;
      valueDms: string;
      precessionRateArcsecPerYear: number;
      formulaDescription: string;
      reference: string;
    }>;
    combustionRule?: string;
  };
  selectedDate: string;
  ghatiConvention: GhatiConvention;
  lang: UILang;
  onChangeLang: (l: UILang) => void;
}

export const EphemerisLagnaView: React.FC<EphemerisLagnaViewProps> = ({
  momentData,
  selectedDate,
  ghatiConvention,
  lang,
  onChangeLang,
}) => {
  const [lagnaIntervals, setLagnaIntervals] = useState<any[]>([]);
  const [sunriseLagna, setSunriseLagna] = useState<any>(null);
  const [loadingLagna, setLoadingLagna] = useState(false);

  useEffect(() => {
    setLoadingLagna(true);
    const { latitudeDeg, longitudeDeg, timeZone } = momentData.observer;
    fetch(
      `/api/v1/lagna?date=${selectedDate}&lat=${latitudeDeg}&lon=${longitudeDeg}&tz=${encodeURIComponent(
        timeZone
      )}&ayanamsha=${momentData.configuration.ayanamshaId}&convention=${ghatiConvention}`
    )
      .then((r) => r.json())
      .then((j) => {
        setLagnaIntervals(j.data?.dailyIntervals ?? []);
        setSunriseLagna(j.data?.sunriseLagna ?? null);
      })
      .finally(() => setLoadingLagna(false));
  }, [
    selectedDate,
    momentData.observer.latitudeDeg,
    momentData.observer.longitudeDeg,
    momentData.observer.timeZone,
    momentData.configuration.ayanamshaId,
    ghatiConvention,
  ]);

  const hi = lang === 'hi';

  return (
    <div className="space-y-8">
      {/* Workspace Header Strip with Language Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {momentData.observer.locationName}
          </span>{' '}
          · <span className="font-mono">{momentData.ayanamsha.name}</span>
        </div>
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
      </div>

      {/* 9 Grahas Ephemeris Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {hi ? 'नवग्रह — निरयण एवं सायण स्थिति' : 'Nine Grahas — Sidereal & Tropical Ephemeris'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {momentData.combustionRule} · Node Mode: {momentData.configuration.nodeMode}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            JD (TT) {momentData.timeScales.jdTt.toFixed(6)}
          </span>
        </div>

        {momentData.planetaryWars.length > 0 && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded text-xs">
            {momentData.planetaryWars.map((w, i) => (
              <div key={i}>
                <strong>Graha Yuddha (Planetary War):</strong> {w.planetA} vs {w.planetB} (Sep:{' '}
                {w.separationDeg.toFixed(3)}°) — Winner: <strong>{w.winner}</strong> ({w.rule})
              </div>
            ))}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">{hi ? 'ग्रह' : 'Graha'}</th>
                <th className="py-2 pr-3 font-medium">{hi ? 'निरयण स्पष्ट' : 'Nirayana (Sidereal)'}</th>
                <th className="py-2 pr-3 font-medium">{hi ? 'सायण अंश' : 'Sayana (Tropical)'}</th>
                <th className="py-2 pr-3 font-medium">{hi ? 'राशि व अंश' : 'Rashi & Degree'}</th>
                <th className="py-2 pr-3 font-medium">{hi ? 'नक्षत्र व चरण' : 'Nakshatra & Pada'}</th>
                <th className="py-2 pr-3 font-medium text-right">{hi ? 'गति (°/दिन)' : 'Speed (°/d)'}</th>
                <th className="py-2 pr-3 font-medium">{hi ? 'अवस्था व अस्त' : 'Motion & Combustion'}</th>
                <th className="py-2 font-medium">{hi ? 'अगला राशि प्रवेश' : 'Next Rashi Ingress'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {momentData.grahas.map((g) => (
                <tr key={g.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {hi ? g.hindi : g.english}
                    </div>
                    <div className="text-slate-500">
                      {g.sanskrit} · {hi ? g.english : g.hindi}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                    {g.siderealDms}
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {g.tropicalLongitudeDeg.toFixed(4)}°
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className="font-medium">{hi ? g.rashi.hindi : g.rashi.sanskrit}</span>{' '}
                    <span className="font-mono tabular-nums text-slate-500">
                      {g.degreeInRashiDms}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    {hi ? g.nakshatra.hindi : g.nakshatra.english} P{g.pada}{' '}
                    <span className="text-slate-500">({g.padaSyllable})</span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-right">
                    {g.speedDegPerDay >= 0 ? '+' : ''}
                    {g.speedDegPerDay.toFixed(4)}
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span
                      className={
                        g.motionState === 'Retrograde'
                          ? 'text-indigo-700 dark:text-indigo-400 font-medium'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {g.motionState}
                    </span>
                    {g.isCombust && (
                      <span className="ml-2 text-rose-700 dark:text-rose-400 font-medium">
                        · Combust (Asta)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 font-mono tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-400">
                    {g.nextRashiIngress
                      ? `${hi ? g.nextRashiIngress.rashi.hindi : g.nextRashiIngress.rashi.sanskrit} · ${g.nextRashiIngress.localFormatted.slice(
                          0,
                          16
                        )}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Non-Uniform Sidereal Lagna Talika + Sunrise Lagna */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {hi
                ? `दैनिक लग्न तालिका — ${selectedDate}`
                : `24-Hour Sidereal Lagna Talika for ${selectedDate}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {hi
                ? `अक्षांश ${momentData.observer.latitudeDeg.toFixed(4)}° के लिए सूर्योदय लग्न, स्वभाव (चर/स्थिर/द्विस्वभाव) और घटी-पल अवधि`
                : `Solved via spherical horizon-ecliptic intersection for latitude ${momentData.observer.latitudeDeg.toFixed(4)}° with Clock & Ghati-Pala spans`}
            </p>
          </div>
        </div>

        {/* Sunrise Lagna Summary Row */}
        {sunriseLagna && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'सूर्योदय समय' : 'Local Sunrise Time'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {sunriseLagna.sunriseLocalFormatted?.slice(11, 19) ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'सूर्योदय के समय लग्न' : 'Sunrise Lagna (Surya-Udaya)'}
              </div>
              <div className="text-sm font-semibold text-amber-700 dark:text-amber-400 mt-0.5">
                {hi
                  ? `${sunriseLagna.rashi.hindi} (${sunriseLagna.rashi.modalityHi})`
                  : `${sunriseLagna.rashi.sanskrit} / ${sunriseLagna.rashi.english} (${sunriseLagna.rashi.modality})`}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">
                {hi ? 'स्पष्ट लग्न अंश व नक्षत्र' : 'Sunrise Degree & Nakshatra'}
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {sunriseLagna.degreeInRashiDms} · {hi ? sunriseLagna.nakshatra.hindi : sunriseLagna.nakshatra.english} P{sunriseLagna.pada}
              </div>
            </div>
          </div>
        )}

        {loadingLagna ? (
          <div className="py-6 text-xs text-slate-500">
            {hi ? 'लग्न अंतराल की गणना हो रही है...' : 'Solving Lagna transitions...'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">{hi ? 'लग्न राशि' : 'Lagna Rashi'}</th>
                  <th className="py-2 pr-4 font-medium">{hi ? 'स्वभाव' : 'Modality'}</th>
                  <th className="py-2 pr-4 font-medium">{hi ? 'प्रारंभ (समय)' : 'Start (Clock)'}</th>
                  <th className="py-2 pr-4 font-medium">{hi ? 'समाप्ति (समय)' : 'End (Clock)'}</th>
                  <th className="py-2 pr-4 font-medium">{hi ? 'घटी-पल (प्रारंभ → समाप्ति)' : 'Ghati-Pala Span'}</th>
                  <th className="py-2 text-right font-medium">{hi ? 'अवधि (समय / घटी)' : 'Duration'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {lagnaIntervals.map((l, idx) => (
                  <tr
                    key={idx}
                    className={
                      l.isActiveAtReference
                        ? 'bg-amber-50/70 dark:bg-amber-950/20 font-medium'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="py-2 pr-4 whitespace-nowrap text-slate-900 dark:text-slate-100">
                      {hi ? `${l.rashi.hindi} (${l.rashi.english})` : `${l.rashi.sanskrit} (${l.rashi.english})`}
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {hi ? l.rashi.modalityHi : l.rashi.modality}
                    </td>
                    <td className="py-2 pr-4 font-mono tabular-nums whitespace-nowrap">
                      {l.startLocalFormatted.slice(11, 19)}
                    </td>
                    <td className="py-2 pr-4 font-mono tabular-nums whitespace-nowrap">
                      {l.endLocalFormatted.slice(11, 19)}
                    </td>
                    <td className="py-2 pr-4 font-mono tabular-nums whitespace-nowrap text-amber-700 dark:text-amber-400">
                      {hi
                        ? `${l.ghatiSpan?.start.formattedHi ?? '—'} → ${l.ghatiSpan?.end.formattedHi ?? '—'}`
                        : `${l.ghatiSpan?.start.formattedEn ?? '—'} → ${l.ghatiSpan?.end.formattedEn ?? '—'}`}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums whitespace-nowrap">
                      {l.durationFormatted} ·{' '}
                      <span className="text-slate-500">
                        {hi ? l.ghatiSpan?.durationFormattedHi : l.ghatiSpan?.durationFormattedEn}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ayanamsha & Precision Model Inspector */}
      {momentData.ayanamshaComparison && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Ayanamsha & Precession Model Comparison
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Ayanamsha Profile</th>
                  <th className="py-2 pr-4 font-medium">Value (DMS)</th>
                  <th className="py-2 pr-4 font-medium">Decimal Deg</th>
                  <th className="py-2 pr-4 font-medium">Rate ("/yr)</th>
                  <th className="py-2 font-medium">Mathematical Formula</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {momentData.ayanamshaComparison.map((a) => (
                  <tr
                    key={a.id}
                    className={
                      a.id === momentData.configuration.ayanamshaId
                        ? 'bg-amber-50/60 dark:bg-amber-950/20'
                        : ''
                    }
                  >
                    <td className="py-2.5 pr-4 font-medium whitespace-nowrap">
                      {a.name}
                      {a.id === momentData.configuration.ayanamshaId ? ' (Active)' : ''}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums whitespace-nowrap">
                      {a.valueDms}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">
                      {a.valueDeg.toFixed(6)}°
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums">
                      {a.precessionRateArcsecPerYear.toFixed(4)}"
                    </td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-400">
                      {a.formulaDescription}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
