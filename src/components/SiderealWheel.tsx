import React, { useState } from 'react';
import { RASHIS } from '../engine/panchang/constants.ts';
import type { GrahaState } from '../engine/vedic/graha.ts';

interface SiderealWheelProps {
  grahas: GrahaState[];
  lagnaDeg: number;
  lagnaRashiName: string;
  ayanamshaDms: string;
}

const GRAHA_ABBR: Record<string, string> = {
  surya: 'Su',
  chandra: 'Mo',
  mangal: 'Ma',
  budha: 'Me',
  guru: 'Ju',
  shukra: 'Ve',
  shani: 'Sa',
  rahu: 'Ra',
  ketu: 'Ke',
};

export const SiderealWheel: React.FC<SiderealWheelProps> = ({
  grahas,
  lagnaDeg,
  lagnaRashiName,
  ayanamshaDms,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 190;
  const rRashiInner = 152;
  const rNakInner = 132;
  const rPlanetTrack = 104;

  // Offset angle so Lagna (Ascendant) sits cleanly at the 9-o'clock Eastern Horizon (180 deg SVG)
  const toSvgAngleRad = (siderealDeg: number) => {
    const rel = siderealDeg - lagnaDeg;
    const svgDeg = 180 - rel; // counter-clockwise zodiac from Eastern Horizon
    return (svgDeg * Math.PI) / 180;
  };

  const polar = (r: number, rad: number) => ({
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  });

  // De-overlap nearby planets radially
  const sortedGrahas = [...grahas].sort(
    (a, b) => a.siderealLongitudeDeg - b.siderealLongitudeDeg
  );
  const radialOffsets = new Map<string, number>();
  for (let i = 0; i < sortedGrahas.length; i++) {
    let tier = 0;
    for (let j = 0; j < i; j++) {
      let diff = Math.abs(
        sortedGrahas[i].siderealLongitudeDeg - sortedGrahas[j].siderealLongitudeDeg
      );
      if (diff > 180) diff = 360 - diff;
      if (diff < 12) tier += 1;
    }
    radialOffsets.set(sortedGrahas[i].key, rPlanetTrack - (tier % 3) * 24);
  }

  const hoveredGraha = grahas.find((g) => g.key === hoveredKey) ?? null;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[400px] h-auto select-none"
        role="img"
        aria-label="Nirayana Sidereal Zodiac and Graha Positions Wheel"
      >
        {/* Concentric rings */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter}
          className="fill-slate-50 dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-700"
          strokeWidth={1}
        />
        <circle
          cx={cx}
          cy={cy}
          r={rRashiInner}
          className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={1}
        />
        <circle
          cx={cx}
          cy={cy}
          r={rNakInner}
          className="fill-none stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={1}
        />
        <circle
          cx={cx}
          cy={cy}
          r={48}
          className="fill-slate-50 dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={1}
        />

        {/* 12 Rashi boundaries & labels */}
        {RASHIS.map((rashi, idx) => {
          const degStart = idx * 30;
          const degMid = degStart + 15;
          const p1 = polar(rRashiInner, toSvgAngleRad(degStart));
          const p2 = polar(rOuter, toSvgAngleRad(degStart));
          const labelPt = polar((rOuter + rRashiInner) / 2, toSvgAngleRad(degMid));

          return (
            <g key={rashi.number}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={1}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-slate-700 dark:fill-slate-300 text-[10px] font-medium"
              >
                {rashi.sanskrit.slice(0, 4)}
              </text>
            </g>
          );
        })}

        {/* 27 Nakshatra ticks */}
        {Array.from({ length: 27 }, (_, idx) => {
          const deg = idx * (360 / 27);
          const p1 = polar(rNakInner, toSvgAngleRad(deg));
          const p2 = polar(rRashiInner, toSvgAngleRad(deg));
          return (
            <line
              key={idx}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth={0.75}
            />
          );
        })}

        {/* Eastern Horizon / Lagna Line */}
        <line
          x1={cx - rOuter}
          y1={cy}
          x2={cx - 48}
          y2={cy}
          className="stroke-amber-600 dark:stroke-amber-400"
          strokeWidth={1.75}
          strokeDasharray="4 3"
        />
        <text
          x={cx - rOuter + 6}
          y={cy - 8}
          className="fill-amber-700 dark:fill-amber-400 text-[9px] font-mono font-semibold"
        >
          LAGNA
        </text>

        {/* Graha markers */}
        {grahas.map((g) => {
          const r = radialOffsets.get(g.key) ?? rPlanetTrack;
          const rad = toSvgAngleRad(g.siderealLongitudeDeg);
          const pt = polar(r, rad);
          const tickOut = polar(rNakInner, rad);
          const isHovered = hoveredKey === g.key;
          const isSunOrMoon = g.key === 'surya' || g.key === 'chandra';

          return (
            <g
              key={g.key}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredKey(g.key)}
              onMouseLeave={() => setHoveredKey(null)}
            >
              <line
                x1={pt.x}
                y1={pt.y}
                x2={tickOut.x}
                y2={tickOut.y}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={0.75}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 13 : 11}
                className={
                  isSunOrMoon
                    ? 'fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400'
                    : g.motionState === 'Retrograde'
                    ? 'fill-indigo-500/15 stroke-indigo-600 dark:stroke-indigo-400'
                    : 'fill-slate-100 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400'
                }
                strokeWidth={isHovered ? 2 : 1.25}
              />
              <text
                x={pt.x}
                y={pt.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-slate-900 dark:fill-slate-100 text-[9px] font-mono font-semibold"
              >
                {GRAHA_ABBR[g.key]}
                {g.motionState === 'Retrograde' && g.key !== 'rahu' && g.key !== 'ketu'
                  ? 'R'
                  : ''}
              </text>
            </g>
          );
        })}

        {/* Center Info */}
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono uppercase"
        >
          Nirayana
        </text>
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-semibold"
        >
          {lagnaRashiName}
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
        >
          {ayanamshaDms.slice(0, 9)}
        </text>
      </svg>

      {/* Hover / Active Readout */}
      <div className="mt-2 min-h-[36px] text-center text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
        {hoveredGraha ? (
          <span>
            {hoveredGraha.english} ({hoveredGraha.sanskrit}) · {hoveredGraha.rashi.sanskrit}{' '}
            {hoveredGraha.degreeInRashiDms} · {hoveredGraha.nakshatra.english} P{hoveredGraha.pada} ·{' '}
            {hoveredGraha.motionState}
          </span>
        ) : (
          <span>Hover any Graha marker for Sidereal DMS, Nakshatra Pada & motion</span>
        )}
      </div>
    </div>
  );
};
