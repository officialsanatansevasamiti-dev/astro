import React, { useState } from 'react';

interface ApiConsoleViewProps {
  latitudeDeg: number;
  longitudeDeg: number;
  timeZone: string;
  ayanamshaId: string;
  traditionProfileId: string;
  selectedDate: string;
}

const ENDPOINT_PRESETS = [
  { label: 'Current Moment Status', path: '/api/v1/time/current-status' },
  { label: 'Next Chronological Transitions', path: '/api/v1/time/next-transitions' },
  { label: 'Daily Panchang (All Transitions)', path: '/api/v1/panchang/daily' },
  { label: 'Monthly Panchang (Compact)', path: '/api/v1/panchang/monthly?compact=true' },
  { label: 'Planetary Hora (24 Hours)', path: '/api/v1/hora' },
  { label: 'Do-Ghati Muhurta (30 Muhurtas)', path: '/api/v1/do-ghati-muhurta' },
  { label: 'Weekly Rahu Kaal Schedule', path: '/api/v1/rahu-kaal/weekly' },
  { label: 'Monthly Panchak Schedule', path: '/api/v1/panchak/monthly' },
  { label: 'Monthly Bhadra (Vishti) Schedule', path: '/api/v1/bhadra/monthly' },
  { label: 'Tara & Chandra Auspicious Lists', path: '/api/v1/tara-chandra-lists' },
  { label: 'Ghati-Pala Bidirectional Reading', path: '/api/v1/ghati-pala' },
  { label: 'Sidereal Lagna & Sunrise Lagna', path: '/api/v1/lagna' },
  { label: 'Day & Night Choghadiya', path: '/api/v1/choghadiya' },
  { label: 'Muhurta Schedule', path: '/api/v1/muhurta' },
  { label: 'Nine Graha Positions', path: '/api/v1/graha/positions' },
  { label: 'Sun & Moon Events', path: '/api/v1/planetary-events' },
  { label: 'Vedic Calendar & Festivals', path: '/api/v1/calendar' },
  { label: 'Special Yogas & Balas', path: '/api/v1/special-yogas' },
  { label: 'India Geo Search (Morena)', path: '/api/v1/locations?q=Morena' },
  { label: 'Traditional Rule Database', path: '/api/v1/rules' },
  { label: 'Calculation Profiles', path: '/api/v1/profiles' },
  { label: 'Recent Engine Logs', path: '/api/v1/logs' },
];

export const ApiConsoleView: React.FC<ApiConsoleViewProps> = ({
  latitudeDeg,
  longitudeDeg,
  timeZone,
  ayanamshaId,
  traditionProfileId,
  selectedDate,
}) => {
  const [selectedEndpoint, setSelectedEndpoint] = useState(ENDPOINT_PRESETS[0].path);
  const [responseJson, setResponseJson] = useState<string>('');
  const [metaInfo, setMetaInfo] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const buildFullUrl = (basePath: string) => {
    const sep = basePath.includes('?') ? '&' : '?';
    if (
      basePath.includes('/locations') ||
      basePath.includes('/rules') ||
      basePath.includes('/profiles') ||
      basePath.includes('/logs')
    ) {
      return basePath;
    }
    return `${basePath}${sep}date=${selectedDate}&lat=${latitudeDeg}&lon=${longitudeDeg}&tz=${encodeURIComponent(
      timeZone
    )}&ayanamsha=${ayanamshaId}&profile=${traditionProfileId}`;
  };

  const executeQuery = async (pathOverride?: string) => {
    const url = buildFullUrl(pathOverride ?? selectedEndpoint);
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(url);
      const text = await res.text();
      const dt = (performance.now() - t0).toFixed(1);
      setMetaInfo(`HTTP ${res.status} · ${dt} ms · GET ${url}`);
      try {
        setResponseJson(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResponseJson(text);
      }
    } catch (err) {
      setMetaInfo('Request failed');
      setResponseJson(String(err));
    } finally {
      setLoading(false);
    }
  };

  const fullUrl = buildFullUrl(selectedEndpoint);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          Versioned REST Endpoints (/api/v1)
        </h2>
        <div className="space-y-1">
          {ENDPOINT_PRESETS.map((ep) => (
            <button
              key={ep.path}
              type="button"
              onClick={() => {
                setSelectedEndpoint(ep.path);
                executeQuery(ep.path);
              }}
              className={`w-full text-left px-3 py-2 rounded text-xs transition-colors ${
                selectedEndpoint === ep.path
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div>{ep.label}</div>
              <div className="font-mono text-[11px] opacity-75 truncate">{ep.path}</div>
            </button>
          ))}
        </div>
      </aside>

      <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all">
            GET {fullUrl}
          </div>
          <button
            type="button"
            onClick={() => executeQuery()}
            disabled={loading}
            className="px-4 py-2 text-xs font-medium bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950 rounded hover:opacity-90 whitespace-nowrap shrink-0"
          >
            {loading ? 'Executing...' : 'Send Request'}
          </button>
        </div>

        {metaInfo && (
          <div className="py-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            {metaInfo}
          </div>
        )}

        <pre className="mt-2 flex-1 min-h-[480px] max-h-[680px] overflow-auto p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono text-xs text-slate-800 dark:text-slate-200">
          {responseJson || 'Select an endpoint on the left or click "Send Request" to inspect the live JSON response from DG Vedic Engine.'}
        </pre>
      </section>
    </div>
  );
};
