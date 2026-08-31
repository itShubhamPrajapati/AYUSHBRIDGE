"use client";

import * as React from "react";

export interface RadarDataPoint {
  domain: string;
  shortName: string;
  score: number; // 0 to 100
  assessedCount: number;
  totalSkills: number;
}

interface RadarChartProps {
  data: RadarDataPoint[];
  size?: number;
  className?: string;
}

export function DomainRadarChart({ data, size = 380, className = "" }: RadarChartProps) {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-slate-400">
        No domain data available to render radar chart.
      </div>
    );
  }

  const center = size / 2;
  const radius = center * 0.72;
  const totalAxes = data.length;
  const angleStep = (Math.PI * 2) / totalAxes;

  // Levels (25%, 50%, 75%, 100%)
  const levels = [0.25, 0.5, 0.75, 1.0];

  // Helper to compute (x, y) for a given axis index and normalized value [0, 1]
  const getCoordinates = (index: number, value: number) => {
    // Offset by -PI/2 so the first axis is straight at the top
    const angle = index * angleStep - Math.PI / 2;
    const x = center + radius * value * Math.cos(angle);
    const y = center + radius * value * Math.sin(angle);
    return { x, y };
  };

  // Generate polygon points string for data
  const dataPoints = data.map((d, i) => {
    const normalized = Math.max(0.08, Math.min(1.0, d.score / 100));
    return getCoordinates(i, normalized);
  });

  const polygonPath = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div className="w-full max-w-[420px] aspect-square">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full overflow-visible transition-all duration-300"
          aria-label="Skill Genome Domain Proficiency Radar Chart"
        >
          <defs>
            {/* Emerald Gradient for Data Fill */}
            <linearGradient id="radarEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0F766E" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.15" />
            </linearGradient>

            {/* Glowing filter */}
            <filter id="emeraldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Concentric Grid Rings */}
          {levels.map((level, lvlIdx) => {
            const ringPoints = data
              .map((_, i) => {
                const { x, y } = getCoordinates(i, level);
                return `${x},${y}`;
              })
              .join(" ");

            return (
              <g key={`level-${lvlIdx}`}>
                <polygon
                  points={ringPoints}
                  fill={lvlIdx === levels.length - 1 ? "currentColor" : "none"}
                  className={`${
                    lvlIdx === levels.length - 1
                      ? "text-slate-50/50 stroke-slate-200"
                      : "stroke-slate-200/80"
                  }`}
                  strokeWidth="1"
                  strokeDasharray={lvlIdx === levels.length - 1 ? "none" : "3,3"}
                />
                {/* Level Percentage Indicator on top axis */}
                <text
                  x={center + 6}
                  y={center - radius * level + 4}
                  className="fill-slate-400 text-[9px] font-mono select-none"
                >
                  {Math.round(level * 100)}%
                </text>
              </g>
            );
          })}

          {/* Axis Spokes */}
          {data.map((d, i) => {
            const outer = getCoordinates(i, 1.0);
            const labelPos = getCoordinates(i, 1.22);
            const isHovered = hoveredIndex === i;

            return (
              <g key={`spoke-${i}`}>
                {/* Spoke line */}
                <line
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  className="stroke-slate-200"
                  strokeWidth="1"
                />

                {/* Domain Axis Label */}
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={`text-[11px] font-semibold transition-colors duration-150 select-none cursor-pointer ${
                    isHovered
                      ? "fill-emerald-700 font-bold"
                      : "fill-slate-700"
                  }`}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {d.shortName}
                </text>

                {/* Subtitle / Score text */}
                <text
                  x={labelPos.x}
                  y={labelPos.y + 12}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="text-[9px] font-mono fill-emerald-700 select-none"
                >
                  {d.score}%
                </text>
              </g>
            );
          })}

          {/* Data Polygon */}
          <polygon
            points={polygonPath}
            fill="url(#radarEmeraldGrad)"
            className="stroke-emerald-600 transition-all duration-300"
            strokeWidth="2.5"
            filter="url(#emeraldGlow)"
          />

          {/* Vertex Points & Touch Targets */}
          {dataPoints.map((point, i) => {
            const isHovered = hoveredIndex === i;

            return (
              <g
                key={`point-${i}`}
                className="cursor-pointer group"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(hoveredIndex === i ? null : i)}
              >
                {/* Invisible large touch circle */}
                <circle cx={point.x} cy={point.y} r={18} fill="transparent" />

                {/* Outer Ring */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHovered ? 7 : 4.5}
                  className={`transition-all duration-200 ${
                    isHovered
                      ? "fill-emerald-600 stroke-white shadow-md"
                      : "fill-white stroke-emerald-600"
                  }`}
                  strokeWidth="2"
                />

                {/* Core dot */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHovered ? 3.5 : 2}
                  className="fill-emerald-600"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Domain Breakdown Cards below Chart */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-lg">
        {data.map((d, i) => {
          const isHovered = hoveredIndex === i;
          return (
            <div
              key={d.domain}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                isHovered
                  ? "bg-emerald-50/80 border-emerald-500 shadow-sm"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-800 truncate">
                {d.domain}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-bold text-emerald-700">
                  {d.score}%
                </span>
                <span className="text-[10px] text-slate-500">
                  {d.assessedCount}/{d.totalSkills} skills
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
