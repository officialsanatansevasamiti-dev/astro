import React, { useMemo, useState } from 'react';
import {
  INDIA_GEO_DATABASE,
  getStatesAndUTsSummary,
  type GeoLocation,
} from '../engine/data/indiaGeo.ts';
import { TRADITIONAL_RULE_DATABASE } from '../engine/data/ruleDatabase.ts';

interface GeoRulesViewProps {
  activeLocationName: string;
  onSelectLocation: (loc: GeoLocation) => void;
}

export const GeoRulesView: React.FC<GeoRulesViewProps> = ({
  activeLocationName,
  onSelectLocation,
}) => {
  const [subTab, setSubTab] = useState<'geo' | 'rules'>('geo');
  const [geoQuery, setGeoQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [ruleQuery, setRuleQuery] = useState('');

  const summary = useMemo(() => getStatesAndUTsSummary(), []);
  const allStates = useMemo(
    () => Array.from(new Set(INDIA_GEO_DATABASE.map((l) => l.stateOrUt))).sort(),
    []
  );

  const filteredLocations = useMemo(() => {
    const q = geoQuery.trim().toLowerCase();
    return INDIA_GEO_DATABASE.filter((loc) => {
      if (stateFilter && loc.stateOrUt !== stateFilter) return false;
      if (typeFilter && loc.settlementType !== typeFilter) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.hindiName.includes(q) ||
        loc.district.toLowerCase().includes(q) ||
        loc.subdistrictTehsil.toLowerCase().includes(q) ||
        loc.stateOrUt.toLowerCase().includes(q)
      );
    });
  }, [geoQuery, stateFilter, typeFilter]);

  const filteredRules = useMemo(() => {
    const q = ruleQuery.trim().toLowerCase();
    if (!q) return TRADITIONAL_RULE_DATABASE;
    return TRADITIONAL_RULE_DATABASE.filter(
      (r) =>
        r.ruleId.toLowerCase().includes(q) ||
        r.englishName.toLowerCase().includes(q) ||
        r.sourceReference.toLowerCase().includes(q) ||
        r.calculationFormula.toLowerCase().includes(q)
    );
  }, [ruleQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setSubTab('geo')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'geo'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            India Geographical Database
          </button>
          <button
            type="button"
            onClick={() => setSubTab('rules')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'rules'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Traditional Rule Database
          </button>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          {subTab === 'geo'
            ? `${summary.indiaStatesCount} States · ${summary.indiaUtsCount} Union Territories · ${summary.totalRecords} Indexed Locations`
            : `${TRADITIONAL_RULE_DATABASE.length} Verified Calculation Rules`}
        </div>
      </div>

      {subTab === 'geo' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              placeholder="Search city, tehsil, district, village, or state..."
              value={geoQuery}
              onChange={(e) => setGeoQuery(e.target.value)}
              className="flex-1 min-w-[240px] px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
            />
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
            >
              <option value="">All States / UTs</option>
              {allStates.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
            >
              <option value="">All Settlement Types</option>
              <option value="Observatory">Observatory</option>
              <option value="City">City</option>
              <option value="Town">Town</option>
              <option value="Village">Village</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Location</th>
                  <th className="py-2 pr-3 font-medium">State / UT</th>
                  <th className="py-2 pr-3 font-medium">District / Tehsil</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium text-right">Latitude</th>
                  <th className="py-2 pr-3 font-medium text-right">Longitude</th>
                  <th className="py-2 pr-3 font-medium text-right">Elev (m)</th>
                  <th className="py-2 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredLocations.map((loc) => {
                  const isActive = loc.name === activeLocationName;
                  return (
                    <tr key={loc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {loc.name}
                        </div>
                        <div className="text-slate-500">{loc.hindiName}</div>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        {loc.stateOrUt}
                        {loc.isUnionTerritory ? ' (UT)' : ''}
                      </td>
                      <td className="py-2.5 pr-3">
                        {loc.district} · {loc.subdistrictTehsil}
                      </td>
                      <td className="py-2.5 pr-3">{loc.settlementType}</td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-right">
                        {loc.latitudeDeg.toFixed(4)}°
                      </td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-right">
                        {loc.longitudeDeg.toFixed(4)}°
                      </td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-right">
                        {loc.elevationMeters}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectLocation(loc)}
                          className={`px-2.5 py-1 text-xs font-medium rounded border whitespace-nowrap ${
                            isActive
                              ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-slate-950'
                              : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isActive ? 'Active' : 'Use Location'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'rules' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <input
            type="search"
            placeholder="Filter rules by ID, source text, or mathematical formula..."
            value={ruleQuery}
            onChange={(e) => setRuleQuery(e.target.value)}
            className="w-full max-w-md px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
          />

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredRules.map((rule) => (
              <article key={rule.ruleId} className="py-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-mono text-amber-700 dark:text-amber-400 font-semibold mr-2">
                      {rule.ruleId}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rule.englishName}
                    </span>
                    <span className="text-slate-500 ml-2">
                      {rule.sanskritName} · {rule.hindiName}
                    </span>
                  </div>
                  <div className="font-mono text-slate-500">
                    v{rule.version} · {rule.validationStatus}
                  </div>
                </div>
                <div className="font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-800 dark:text-slate-200">
                  {rule.calculationFormula}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600 dark:text-slate-400">
                  <span>Source: {rule.sourceReference}</span>
                  <span>·</span>
                  <span>Profile: {rule.traditionProfile}</span>
                  <span>·</span>
                  <span>Scope: {rule.regionalApplicability}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
