/**
 * DG KUNDLI ENGINE — Observatory Dashboard UI
 *
 * Professional Saffron, Maroon, Antique Gold & Cream Vedic Horoscope Dashboard
 * supporting North/South Indian Charts, Navagraha, Shodashvarga, Ashtakavarga,
 * Shadbala, Yogas, Sade Sati, Vimshottari Dasha, and Report Export.
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Compass,
  FileText,
  Layers,
  Award,
  ShieldAlert,
  ChevronRight,
  Globe,
  RefreshCw,
} from 'lucide-react';
import type { BhinnaAshtakavargaResult } from '../engine/kundli/ashtakavarga.ts';
import type { PlanetShadbalaResult } from '../engine/kundli/shadbala.ts';
import type { DetectedYoga } from '../engine/kundli/yogaEngine.ts';

interface UILangProps {
  lang: 'en' | 'hi';
}

export default function KundliView({ lang }: UILangProps) {
  const [formData, setFormData] = useState({
    name: 'आरव शर्मा (Aarav Sharma)',
    date: '2000-06-15',
    time: '10:30:00',
    timeZone: 'Asia/Kolkata',
    latitudeDeg: 23.1765,
    longitudeDeg: 75.7885,
    elevationMeters: 491,
    locationName: 'Ujjain (Mahakaleshwar)',
    ayanamshaId: 'LAHIRI',
  });

  const [loading, setLoading] = useState(false);
  const [kundliId, setKundliId] = useState<string | null>(null);
  const [kundliData, setKundliData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'charts' | 'planets' | 'varga' | 'ashtaka' | 'shadbala' | 'yogas' | 'dasha' | 'report'
  >('overview');
  const [selectedVarga, setSelectedVarga] = useState('D1');
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/v1/kundli/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (json.data?.kundliId) {
        setKundliId(json.data.kundliId);
        const detailRes = await fetch(`/api/v1/kundli/${json.data.kundliId}`);
        const detailJson = await detailRes.json();
        setKundliData(detailJson.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  const natal = kundliData?.natal;
  const planets = natal?.planets ?? [];
  const lagna = natal?.lagna;
  const shodashvarga = kundliData?.shodashvarga ?? [];
  const ashtakavarga = kundliData?.ashtakavarga;
  const shadbala = kundliData?.shadbala ?? [];
  const yogas = kundliData?.yogas ?? [];
  const vimshottari = kundliData?.vimshottari;
  const sadeSati = kundliData?.sadeSati;

  const currentVarga = shodashvarga.find((v: any) => v.vargaId === selectedVarga) ?? shodashvarga[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-rose-950 to-amber-950 text-amber-50 p-6 rounded-2xl shadow-xl border border-amber-500/30">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-4 h-4" /> DG VEDIC ENGINE • MODULE 2.0
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-1 text-white">
              {lang === 'hi' ? 'डीजी कुंडली एवं ज्योतिषीय संगणना प्रणाली' : 'DG KUNDLI & ASTROLOGICAL COMPUTATION SYSTEM'}
            </h1>
            <p className="text-amber-200/80 text-sm mt-1">
              {lang === 'hi'
                ? 'स्वतः खगोलीय संगणना, शोधशवर्ग, अष्टकवर्ग, षडबल, विंशोत्तरी दशा और योग विश्लेषण'
                : 'Independent Astronomical Horoscopes, Shodashvarga, Ashtakavarga, Shadbala, Vimshottari & Yoga Engine'}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-amber-900/40 p-3 rounded-xl border border-amber-600/40">
            <div>
              <div className="text-xs text-amber-300 font-medium">
                {lang === 'hi' ? 'वर्तमान जातक / नेटिव' : 'Active Profile'}
              </div>
              <div className="text-sm font-bold text-white">{formData.name}</div>
            </div>
            <button
              onClick={() => handleGenerate()}
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 shadow"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {lang === 'hi' ? 'पुनर्गणना' : 'Recompute'}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Input Bar */}
      <div className="bg-white p-4 rounded-xl shadow-md border border-amber-200 flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-700" />
          <span className="font-semibold text-gray-700">{lang === 'hi' ? 'जन्मतिथि:' : 'DOB:'}</span>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="border border-amber-300 rounded px-2 py-1 text-gray-800"
          />
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-700" />
          <span className="font-semibold text-gray-700">{lang === 'hi' ? 'जन्म समय:' : 'Time:'}</span>
          <input
            type="text"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className="border border-amber-300 rounded px-2 py-1 w-24 text-gray-800 tabular-nums"
          />
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-amber-700" />
          <span className="font-semibold text-gray-700">{lang === 'hi' ? 'स्थान:' : 'Place:'}</span>
          <select
            value={formData.locationName}
            onChange={(e) => {
              const val = e.target.value;
              if (val.includes('Ujjain')) {
                setFormData({ ...formData, locationName: val, latitudeDeg: 23.1765, longitudeDeg: 75.7885 });
              } else if (val.includes('New Delhi')) {
                setFormData({ ...formData, locationName: val, latitudeDeg: 28.6139, longitudeDeg: 77.209 });
              } else if (val.includes('Varanasi')) {
                setFormData({ ...formData, locationName: val, latitudeDeg: 25.3176, longitudeDeg: 82.9739 });
              } else if (val.includes('Mumbai')) {
                setFormData({ ...formData, locationName: val, latitudeDeg: 19.076, longitudeDeg: 72.8777 });
              } else if (val.includes('Morena')) {
                setFormData({ ...formData, locationName: val, latitudeDeg: 26.4947, longitudeDeg: 77.994 });
              }
            }}
            className="border border-amber-300 rounded px-2 py-1 text-gray-800"
          >
            <option value="Ujjain (Mahakaleshwar)">Ujjain (MP)</option>
            <option value="New Delhi (Jantar Mantar)">New Delhi (DL)</option>
            <option value="Varanasi (Kashi)">Varanasi (UP)</option>
            <option value="Mumbai">Mumbai (MH)</option>
            <option value="Morena">Morena (MP)</option>
          </select>
        </div>
        <button
          onClick={() => handleGenerate()}
          className="bg-amber-900 hover:bg-amber-800 text-white font-medium px-4 py-1.5 rounded transition shadow text-xs uppercase tracking-wider ml-auto"
        >
          {lang === 'hi' ? 'कुंडली बनाएं' : 'Generate Kundli'}
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-amber-200 pb-2">
        {[
          { id: 'overview', labelEn: 'Overview & Lagna', labelHi: 'सिंहावलोकन एवं लग्न' },
          { id: 'charts', labelEn: 'Charts (North / South)', labelHi: 'कुंडली चक्र (उत्तर/दक्षिण)' },
          { id: 'planets', labelEn: 'Navagraha Table', labelHi: 'ग्रह स्थिति सारणी' },
          { id: 'varga', labelEn: 'Shodashvarga (16 Varga)', labelHi: 'षोडशवर्ग (16 चार्ट)' },
          { id: 'ashtaka', labelEn: 'Ashtakavarga', labelHi: 'अष्टकवर्ग' },
          { id: 'shadbala', labelEn: 'Shadbala & Ishta Phala', labelHi: 'षडबल एवं इष्ट फल' },
          { id: 'yogas', labelEn: 'Yoga Detection', labelHi: 'योग विश्लेषण' },
          { id: 'dasha', labelEn: 'Vimshottari Dasha', labelHi: 'विंशोत्तरी दशा' },
          { id: 'report', labelEn: 'Complete Report', labelHi: 'पूर्ण रिपोर्ट' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition ${
              activeTab === tab.id
                ? 'bg-amber-900 text-white shadow'
                : 'bg-amber-100/60 text-amber-900 hover:bg-amber-200/80'
            }`}
          >
            {lang === 'hi' ? tab.labelHi : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow border border-amber-200">
          <RefreshCw className="w-10 h-10 animate-spin text-amber-700 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">
            {lang === 'hi' ? 'खगोलीय गणनाएँ की जा रही हैं...' : 'Computing astronomical positions & Vedic charts...'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'overview' && kundliData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Fundamental Details Card */}
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 md:col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2 border-b border-amber-100 pb-2">
                  <Compass className="w-5 h-5 text-amber-700" />
                  {lang === 'hi' ? 'जन्म विवरण एवं आधारभूत लक्षण' : 'Birth Details & Fundamental Parameters'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'लग्न राशि' : 'Lagna (Ascendant)'}</span>
                    <strong className="text-amber-950 text-base">{lagna?.currentRashi.sanskrit} ({lagna?.currentRashi.english})</strong>
                    <div className="text-xs text-gray-600 tabular-nums mt-0.5">{lagna?.siderealAscendantDms}</div>
                  </div>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'चन्द्र राशि' : 'Moon Rashi'}</span>
                    <strong className="text-amber-950 text-base">
                      {planets.find((p: any) => p.key === 'chandra')?.rashi.sanskrit}
                    </strong>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {planets.find((p: any) => p.key === 'chandra')?.nakshatra.english} (Pada {planets.find((p: any) => p.key === 'chandra')?.pada})
                    </div>
                  </div>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'अंशोदया / अयांश' : 'Ayanamsha'}</span>
                    <strong className="text-amber-950 text-base">Lahiri (24°13\')</strong>
                    <div className="text-xs text-gray-600 mt-0.5">Sidereal Mode</div>
                  </div>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'लग्नेश / राशिेश' : 'Lagna / Rashi Lord'}</span>
                    <strong className="text-amber-950">{lagna?.currentRashi.lord.sanskrit}</strong>
                  </div>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'नक्षत्र स्वामी' : 'Nakshatra Lord'}</span>
                    <strong className="text-amber-950">
                      {planets.find((p: any) => p.key === 'chandra')?.nakshatra.lord}
                    </strong>
                  </div>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <span className="text-xs text-gray-500 block">{lang === 'hi' ? 'सड़े साती स्थिति' : 'Sade Sati Status'}</span>
                    <strong className={sadeSati?.isCurrentlyActive ? 'text-rose-700' : 'text-emerald-700'}>
                      {sadeSati?.isCurrentlyActive ? (sadeSati?.activePhase ?? 'Active') : 'Not Active'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Jaimini Karakas Card */}
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-4">
                <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2 border-b border-amber-100 pb-2">
                  <Award className="w-5 h-5 text-amber-700" />
                  {lang === 'hi' ? 'जैमिनी चर कारक' : 'Jaimini Chara Karakas'}
                </h3>
                <div className="space-y-2 text-sm">
                  {kundliData?.jaiminiKarakas?.map((k: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-amber-50/60 px-3 py-2 rounded-lg border border-amber-100">
                      <span className="font-semibold text-amber-950">{k.karakaRole}</span>
                      <span className="text-gray-700 font-medium">{k.planetName} ({k.degreeInRashi}°)</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'charts' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-amber-950">
                  {lang === 'hi' ? 'लग्न चक्र (D1 Rashi Chart)' : 'Lagna Kundli (D1 Rashi Chart)'}
                </h3>
                <div className="flex gap-2 bg-amber-100/60 p-1 rounded-lg">
                  <button
                    onClick={() => setChartStyle('north')}
                    className={`px-3 py-1 rounded text-xs font-bold transition ${chartStyle === 'north' ? 'bg-amber-900 text-white' : 'text-amber-900'}`}
                  >
                    North Indian
                  </button>
                  <button
                    onClick={() => setChartStyle('south')}
                    className={`px-3 py-1 rounded text-xs font-bold transition ${chartStyle === 'south' ? 'bg-amber-900 text-white' : 'text-amber-900'}`}
                  >
                    South Indian
                  </button>
                </div>
              </div>

              {/* Chart Render Box */}
              <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-200 flex flex-col items-center justify-center min-h-[400px]">
                {chartStyle === 'north' ? (
                  <div className="text-center space-y-3">
                    <div className="text-sm font-semibold text-amber-900">
                      {lang === 'hi' ? 'उत्तर भारतीय डायमंड चार्ट (North Indian Diamond Layout)' : 'North Indian Diamond Layout (Houses 1 to 12)'}
                    </div>
                    <div className="grid grid-cols-4 gap-2 max-w-2xl mx-auto">
                      {kundliData.natal.bhavaCusps.map((b: any) => (
                        <div key={b.houseNumber} className="bg-white p-4 rounded-xl border-2 border-amber-700/40 shadow-sm text-center">
                          <div className="text-xs font-bold text-amber-800">House {b.houseNumber} ({b.rashi.sanskrit})</div>
                          <div className="text-xs text-gray-600 mt-1">
                            {b.occupants.length > 0 ? (
                              b.occupants.map((o: any) => (
                                <span key={o.key} className="inline-block bg-amber-100 text-amber-950 px-1.5 py-0.5 rounded m-0.5 font-bold">
                                  {o.symbol}{o.retrogradeSymbol}{o.combustSymbol}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400 italic">Empty</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <div className="text-sm font-semibold text-amber-900">South Indian Fixed Grid Chart</div>
                    <div className="grid grid-cols-4 gap-2 max-w-xl mx-auto">
                      {['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'].map((rName, idx) => {
                        const rNum = idx + 1;
                        const rPlanets = planets.filter((p: any) => p.rashi.number === rNum);
                        return (
                          <div key={rName} className="bg-white p-3 rounded-lg border border-amber-600/40 text-left min-h-[90px]">
                            <div className="text-[11px] font-bold text-amber-900">{rName}</div>
                            <div className="text-xs text-gray-700 mt-1 flex flex-wrap gap-1">
                              {rPlanets.map((pl: any) => (
                                <span key={pl.key} className="bg-amber-100 text-amber-950 px-1 rounded font-semibold text-[10px]">
                                  {pl.symbol}{pl.retrogradeSymbol}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="mt-4 text-xs text-gray-500 flex gap-4">
                  <span>* = Retrograde (Vakri)</span>
                  <span>^ = Combust (Asta)</span>
                  <span>↑ = Exalted</span>
                  <span>↓ = Debilitated</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'planets' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 overflow-x-auto">
              <h3 className="text-lg font-bold text-amber-950 mb-4">
                {lang === 'hi' ? 'नवग्रह स्थिति एवं डिग्निटी सारणी' : 'Navagraha Position & Dignity Table'}
              </h3>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-amber-900 text-amber-50">
                    <th className="p-3">Graha</th>
                    <th className="p-3">Rashi</th>
                    <th className="p-3">Degree (DMS)</th>
                    <th className="p-3">Nakshatra (Pada)</th>
                    <th className="p-3">House</th>
                    <th className="p-3">Motion</th>
                    <th className="p-3">Dignity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {planets.map((p: any) => (
                    <tr key={p.key} className="hover:bg-amber-50/50">
                      <td className="p-3 font-bold text-amber-950">{p.english} ({p.sanskrit})</td>
                      <td className="p-3">{p.rashi.sanskrit}</td>
                      <td className="p-3 tabular-nums">{p.degreeInRashiDms}</td>
                      <td className="p-3">{p.nakshatra.english} ({p.pada})</td>
                      <td className="p-3 text-center">{p.house}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${p.isRetrograde ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {p.motionDirection} {p.retrogradeSymbol} {p.combustSymbol}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-amber-900">{p.dignity} {p.exaltedSymbol} {p.debilitatedSymbol}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'varga' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h3 className="text-lg font-bold text-amber-950">
                  {lang === 'hi' ? 'षोडशवर्ग (16 विभाजन चार्ट)' : 'Shodashvarga (16 Divisional Charts)'}
                </h3>
                <select
                  value={selectedVarga}
                  onChange={(e) => setSelectedVarga(e.target.value)}
                  className="border border-amber-300 rounded-lg px-3 py-1.5 text-sm font-semibold bg-amber-50 text-amber-950"
                >
                  {shodashvarga.map((v: any) => (
                    <option key={v.vargaId} value={v.vargaId}>
                      {v.vargaId} — {v.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-200">
                <div className="text-sm font-bold text-amber-900 mb-1">{currentVarga.nameEn} ({currentVarga.nameHi})</div>
                <p className="text-xs text-gray-600 mb-4">{currentVarga.descriptionEn}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {currentVarga.placements.map((pl: any) => (
                    <div key={pl.planetKey} className="bg-white p-3 rounded-xl border border-amber-200 shadow-sm">
                      <div className="text-xs font-bold text-amber-950">{pl.planetName}</div>
                      <div className="text-sm font-semibold text-amber-800 mt-1">{pl.rashiName}</div>
                      <div className="text-[11px] text-gray-500 tabular-nums">Degree: {pl.degreeInRashi.toFixed(1)}°</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ashtaka' && ashtakavarga && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-6">
              <h3 className="text-lg font-bold text-amber-950">
                {lang === 'hi' ? 'बृहत् अष्टकवर्ग (Sarvashtakavarga & Bhinna)' : 'Brihat Ashtakavarga (Sarvashtakavarga & Bhinna)'}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs border-collapse border border-amber-200">
                  <thead>
                    <tr className="bg-amber-900 text-amber-50">
                      <th className="p-2.5 text-left">Sign</th>
                      {['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'].map((s) => (
                        <th key={s} className="p-2">{s}</th>
                      ))}
                      <th className="p-2 bg-amber-950">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100 font-medium">
                    {ashtakavarga.bhinna.map((b: BhinnaAshtakavargaResult) => (
                      <tr key={b.planetKey} className="hover:bg-amber-50/50">
                        <td className="p-2.5 text-left font-bold text-amber-950">{b.planetName}</td>
                        {b.bindusByRashi.map((val: number, idx: number) => (
                          <td key={idx} className="p-2 tabular-nums">{val}</td>
                        ))}
                        <td className="p-2 font-bold bg-amber-50 text-amber-950">{b.totalBindus}</td>
                      </tr>
                    ))}
                    <tr className="bg-amber-100/80 font-bold text-amber-950">
                      <td className="p-2.5 text-left">Sarvashtakavarga (SAV)</td>
                      {ashtakavarga.sarvashtakavarga.bindusByRashi.map((val: number, idx: number) => (
                        <td key={idx} className="p-2 text-sm tabular-nums text-amber-900">{val}</td>
                      ))}
                      <td className="p-2 bg-amber-900 text-white">{ashtakavarga.sarvashtakavarga.totalBindus}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'shadbala' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 overflow-x-auto">
              <h3 className="text-lg font-bold text-amber-950 mb-4">
                {lang === 'hi' ? 'षडबल एवं इष्ट फल सारणी' : 'Shadbala & Ishta Phala Table'}
              </h3>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-amber-900 text-amber-50">
                    <th className="p-3">Graha</th>
                    <th className="p-3">Total Rupas</th>
                    <th className="p-3">Required (Rupas)</th>
                    <th className="p-3">Strength Status</th>
                    <th className="p-3">Ishta Phala</th>
                    <th className="p-3">Kashta Phala</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {shadbala.map((s: PlanetShadbalaResult) => (
                    <tr key={s.planetKey} className="hover:bg-amber-50/50">
                      <td className="p-3 font-bold text-amber-950">{s.planetName}</td>
                      <td className="p-3 tabular-nums font-semibold">{s.totalShadbalaRupas} Rupas</td>
                      <td className="p-3 tabular-nums">{s.requiredRupas} Rupas</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${s.isStrong ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {s.isStrong ? 'Strong (बलवान)' : 'Weak (कमजोर)'}
                        </span>
                      </td>
                      <td className="p-3 tabular-nums font-medium text-amber-900">{s.ishtaPhala}</td>
                      <td className="p-3 tabular-nums font-medium text-gray-700">{s.kashtaPhala}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'yogas' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-4">
              <h3 className="text-lg font-bold text-amber-950">
                {lang === 'hi' ? 'योग पहचान एवं नियम (Yoga Engine)' : 'Detected Natal Yogas & Formation Rules'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {yogas.map((y: DetectedYoga) => (
                  <div key={y.id} className={`p-4 rounded-xl border ${y.isPresent ? 'bg-emerald-50/60 border-emerald-300' : 'bg-gray-50/60 border-gray-200 opacity-60'}`}>
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-amber-950">{y.nameEn} ({y.nameHi})</h4>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${y.isPresent ? 'bg-emerald-200 text-emerald-900' : 'bg-gray-200 text-gray-700'}`}>
                        {y.isPresent ? 'PRESENT (घटित)' : 'ABSENT'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{y.ruleEn}</p>
                    <div className="text-[11px] text-amber-800 font-medium mt-2">Category: {y.category}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'dasha' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-4">
              <h3 className="text-lg font-bold text-amber-950">
                {lang === 'hi' ? 'विंशोत्तरी महादशा चक्र (120-Year Cycle)' : 'Vimshottari Mahadasha Cycle (120-Year Cycle)'}
              </h3>
              <div className="text-sm text-gray-700 mb-2">
                Starting Mahadasha: <strong className="text-amber-950">{vimshottari?.startingLord}</strong> (Balance at Birth: {vimshottari?.balanceYears} Years)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-amber-900 text-amber-50">
                      <th className="p-3">Mahadasha Lord</th>
                      <th className="p-3">Duration</th>
                      <th className="p-3">Start Date (UTC)</th>
                      <th className="p-3">End Date (UTC)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {vimshottari?.mahadashas.map((m: any, idx: number) => (
                      <tr key={idx} className="hover:bg-amber-50/50">
                        <td className="p-3 font-bold text-amber-950">{m.lord} Mahadasha</td>
                        <td className="p-3 tabular-nums">{m.durationYears} Years</td>
                        <td className="p-3 tabular-nums">{new Date(m.startIso).toLocaleDateString()}</td>
                        <td className="p-3 tabular-nums">{new Date(m.endIso).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'report' && kundliData && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-amber-200 space-y-6">
              <div className="flex justify-between items-center border-b border-amber-100 pb-4">
                <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-700" />
                  {lang === 'hi' ? 'पूर्ण कुंडली तकनीकी रिपोर्ट (JSON / Printable)' : 'Complete Kundli Technical Report & JSON Export'}
                </h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(kundliData, null, 2));
                      const dlAnchorElem = document.createElement('a');
                      dlAnchorElem.setAttribute('href', dataStr);
                      dlAnchorElem.setAttribute('download', `kundli_${formData.name.replace(/\s+/g, '_')}.json`);
                      dlAnchorElem.click();
                    }}
                    className="bg-amber-900 hover:bg-amber-800 text-white font-medium px-4 py-2 rounded-lg text-xs transition shadow flex items-center gap-1.5"
                  >
                    <Globe className="w-4 h-4" /> Export JSON
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-medium px-4 py-2 rounded-lg text-xs transition border border-amber-300"
                  >
                    Print Report
                  </button>
                </div>
              </div>
              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 text-xs font-mono text-gray-800 max-h-96 overflow-y-auto">
                <pre>{JSON.stringify(kundliData, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
