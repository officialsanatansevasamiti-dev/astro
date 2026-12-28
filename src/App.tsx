/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ApiConsoleView } from './components/ApiConsoleView.tsx';
import { DailyMonthlyView } from './components/DailyMonthlyView.tsx';
import { EphemerisLagnaView } from './components/EphemerisLagnaView.tsx';
import { GeoRulesView } from './components/GeoRulesView.tsx';
import { LiveMomentView, type MomentStatusPayload } from './components/LiveMomentView.tsx';
import KundliView from './components/KundliView.tsx';
import { INDIA_GEO_DATABASE, type GeoLocation } from './engine/data/indiaGeo.ts';
import { TRADITION_PROFILES, type TraditionProfileId } from './engine/muhurta/muhurta.ts';
import type { GhatiConvention } from './engine/time/ghatiPala.ts';
import { AYANAMSHA_PROFILES, type AyanamshaId } from './engine/vedic/ayanamsha.ts';
import type { NodeMode } from './engine/vedic/graha.ts';

type ActiveSection = 'live' | 'panchang' | 'ephemeris' | 'georules' | 'api' | 'kundli';
export type UILang = 'en' | 'hi';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('live');
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<UILang>('en');

  // Observer & Calculation Profile State (defaults to Ujjain Reference Meridian)
  const [location, setLocation] = useState<GeoLocation>(INDIA_GEO_DATABASE[0]);
  const [customLat, setCustomLat] = useState(String(INDIA_GEO_DATABASE[0].latitudeDeg));
  const [customLon, setCustomLon] = useState(String(INDIA_GEO_DATABASE[0].longitudeDeg));
  const [customTz, setCustomTz] = useState(INDIA_GEO_DATABASE[0].timeZone);
  const [ayanamshaId, setAyanamshaId] = useState<AyanamshaId>('LAHIRI');
  const [traditionProfileId, setTraditionProfileId] =
    useState<TraditionProfileId>('DRIK_NORTH_PURNIMANTA');
  const [ghatiConvention, setGhatiConvention] =
    useState<GhatiConvention>('PROPORTIONAL_DINAMANA');
  const [nodeMode, setNodeMode] = useState<NodeMode>('TRUE_NODE');

  // Time Control State
  const [isLiveTicking, setIsLiveTicking] = useState(true);
  const [customIso, setCustomIso] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [selectedTime, setSelectedTime] = useState(() =>
    new Date().toTimeString().slice(0, 8)
  );

  // Drawer / Modal for Observer Setup
  const [setupOpen, setSetupOpen] = useState(false);

  // Engine Payload
  const [momentData, setMomentData] = useState<MomentStatusPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const fetchMomentStatus = useCallback(async () => {
    try {
      const base = isLiveTicking ? '/api/v1/time/current-status' : '/api/v1/time/status-at';
      const params = new URLSearchParams({
        lat: String(location.latitudeDeg),
        lon: String(location.longitudeDeg),
        tz: location.timeZone,
        locationName: location.name,
        ayanamsha: ayanamshaId,
        profile: traditionProfileId,
        convention: ghatiConvention,
        nodeMode,
      });

      if (!isLiveTicking) {
        if (customIso) {
          params.set('iso', customIso);
        } else {
          params.set('date', selectedDate);
          params.set('time', selectedTime);
        }
      }

      const res = await fetch(`${base}?${params.toString()}`);
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json = await res.json();
      setMomentData(json.data);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach calculation API');
    }
  }, [
    isLiveTicking,
    customIso,
    selectedDate,
    selectedTime,
    location,
    ayanamshaId,
    traditionProfileId,
    ghatiConvention,
    nodeMode,
  ]);

  useEffect(() => {
    fetchMomentStatus();
    if (!isLiveTicking) return;
    const timer = window.setInterval(fetchMomentStatus, 2000);
    return () => window.clearInterval(timer);
  }, [fetchMomentStatus, isLiveTicking]);

  const handleSelectLocation = (loc: GeoLocation) => {
    setLocation(loc);
    setCustomLat(String(loc.latitudeDeg));
    setCustomLon(String(loc.longitudeDeg));
    setCustomTz(loc.timeZone);
    setActiveSection('live');
  };

  const handleApplySetup = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(customLat);
    const lon = Number(customLon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      setLocation((prev) => ({
        ...prev,
        name:
          Math.abs(lat - prev.latitudeDeg) < 0.0001 &&
          Math.abs(lon - prev.longitudeDeg) < 0.0001
            ? prev.name
            : `Custom (${lat.toFixed(3)}°, ${lon.toFixed(3)}°)`,
        latitudeDeg: Math.max(-89.5, Math.min(89.5, lat)),
        longitudeDeg: Math.max(-180, Math.min(180, lon)),
        timeZone: customTz || 'Asia/Kolkata',
      }));
    }
    setSetupOpen(false);
  };

  const navItems: Array<{ id: ActiveSection; labelEn: string; labelHi: string }> = [
    { id: 'live', labelEn: 'Live Moment', labelHi: 'वर्तमान क्षण' },
    { id: 'kundli', labelEn: 'DG Kundli (New)', labelHi: 'डीजी कुंडली (नया)' },
    { id: 'panchang', labelEn: 'Daily & Monthly', labelHi: 'दैनिक व मासिक' },
    { id: 'ephemeris', labelEn: 'Ephemeris & Lagna', labelHi: 'ग्रह व लग्न' },
    { id: 'georules', labelEn: 'Geo & Rules', labelHi: 'स्थान व नियम' },
    { id: 'api', labelEn: 'API Console', labelHi: 'एपीआई कंसोल' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: Single Row, 3 Zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('live')}
            className="text-base font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'डीजी वैदिक इंजन' : 'DG Vedic Engine'}
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-slate-900 dark:text-slate-100 border-amber-600 dark:border-amber-400'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lang === 'hi' ? item.labelHi : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className="px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              {lang === 'hi' ? 'स्थान व सेटिंग्स' : 'Observer Setup'}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 ${
                activeSection === item.id
                  ? 'text-amber-700 dark:text-amber-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang === 'hi' ? item.labelHi : item.labelEn}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-8">
        {errorMsg && (
          <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Mobile Nav Strip already above; render main */}
        {!momentData ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'खगोलीय गणना और पंचांग प्रणाली प्रारंभ हो रही है...'
              : 'Initializing astronomical ephemeris and Panchang calculation engine...'}
          </div>
        ) : (
          <>
            {activeSection === 'live' && (
              <LiveMomentView
                data={momentData}
                lang={lang}
                onChangeLang={setLang}
                isLiveTicking={isLiveTicking}
                onToggleLive={() => {
                  if (isLiveTicking) {
                    setCustomIso(null);
                    setIsLiveTicking(false);
                  } else {
                    setCustomIso(null);
                    setIsLiveTicking(true);
                  }
                }}
                ghatiConvention={ghatiConvention}
                onChangeGhatiConvention={setGhatiConvention}
                onJumpToTimestamp={(iso) => {
                  setCustomIso(iso);
                  setIsLiveTicking(false);
                }}
              />
            )}

            {activeSection === 'panchang' && (
              <DailyMonthlyView
                latitudeDeg={location.latitudeDeg}
                longitudeDeg={location.longitudeDeg}
                timeZone={location.timeZone}
                locationName={location.name}
                ayanamshaId={ayanamshaId}
                traditionProfileId={traditionProfileId}
                ghatiConvention={ghatiConvention}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
                lang={lang}
                onChangeLang={setLang}
              />
            )}

            {activeSection === 'ephemeris' && (
              <EphemerisLagnaView
                momentData={momentData}
                selectedDate={selectedDate}
                ghatiConvention={ghatiConvention}
                lang={lang}
                onChangeLang={setLang}
              />
            )}

            {activeSection === 'georules' && (
              <GeoRulesView
                activeLocationName={location.name}
                onSelectLocation={handleSelectLocation}
              />
            )}

            {activeSection === 'api' && (
              <ApiConsoleView
                latitudeDeg={location.latitudeDeg}
                longitudeDeg={location.longitudeDeg}
                timeZone={location.timeZone}
                ayanamshaId={ayanamshaId}
                traditionProfileId={traditionProfileId}
                selectedDate={selectedDate}
              />
            )}

            {activeSection === 'kundli' && <KundliView lang={lang} />}
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>DG Vedic Engine · Independent Astronomical & Panchang Architecture by DG Developers</span>
          <span>Meeus / ELP-2000-82 / Standish JPL / Surya Siddhanta & Drik Ganita Rule Engine</span>
        </div>
      </footer>

      {/* Observer & Profile Setup Modal */}
      {setupOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Observer and Calculation Profile Setup"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Observer Location, Moment & Tradition Setup
              </h2>
              <button
                type="button"
                onClick={() => setSetupOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleApplySetup} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">
                  Quick Location Preset (India & Observatories)
                </label>
                <select
                  value={location.id}
                  onChange={(e) => {
                    const found = INDIA_GEO_DATABASE.find((l) => l.id === e.target.value);
                    if (found) {
                      setLocation(found);
                      setCustomLat(String(found.latitudeDeg));
                      setCustomLon(String(found.longitudeDeg));
                      setCustomTz(found.timeZone);
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                >
                  {INDIA_GEO_DATABASE.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} — {l.stateOrUt} ({l.latitudeDeg.toFixed(2)}°, {l.longitudeDeg.toFixed(2)}°)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Latitude (°N)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Longitude (°E)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    IANA Timezone
                  </label>
                  <input
                    type="text"
                    value={customTz}
                    onChange={(e) => setCustomTz(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Ayanamsha Profile
                  </label>
                  <select
                    value={ayanamshaId}
                    onChange={(e) => setAyanamshaId(e.target.value as AyanamshaId)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  >
                    {Object.values(AYANAMSHA_PROFILES).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Tradition Profile
                  </label>
                  <select
                    value={traditionProfileId}
                    onChange={(e) =>
                      setTraditionProfileId(e.target.value as TraditionProfileId)
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  >
                    {Object.values(TRADITION_PROFILES).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Date (Custom Moment)
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setCustomIso(null);
                      setIsLiveTicking(false);
                    }}
                    className="w-full px-2.5 py-2 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Local Time
                  </label>
                  <input
                    type="time"
                    step={1}
                    value={selectedTime}
                    onChange={(e) => {
                      setSelectedTime(e.target.value);
                      setCustomIso(null);
                      setIsLiveTicking(false);
                    }}
                    className="w-full px-2.5 py-2 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    Lunar Node Mode
                  </label>
                  <select
                    value={nodeMode}
                    onChange={(e) => setNodeMode(e.target.value as NodeMode)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
                  >
                    <option value="TRUE_NODE">True Node (Spashta Rahu)</option>
                    <option value="MEAN_NODE">Mean Node (Madhya Rahu)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {darkMode ? 'Light Observatory' : 'Dark Observatory'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIso(null);
                      setIsLiveTicking(true);
                    }}
                    className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Reset to Live Now
                  </button>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950 font-medium rounded hover:opacity-90"
                >
                  Apply Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
