import React from "react";
import { Leaf } from "lucide-react";

interface AyushMetricProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  accentColor?: "forest" | "herbal" | "gold" | "copper" | "sage";
  className?: string;
}

export function AyushMetric({
  label,
  value,
  subtext,
  icon,
  accentColor = "herbal",
  className = "",
}: AyushMetricProps) {
  let accentBg = "bg-[#0E382B]/10 text-[#0E382B]";
  let valueColor = "text-[#122119]";

  if (accentColor === "gold") {
    accentBg = "bg-[#C59B3F]/15 text-[#8A661C]";
  } else if (accentColor === "copper") {
    accentBg = "bg-[#B85D38]/15 text-[#9E4622]";
  } else if (accentColor === "sage") {
    accentBg = "bg-[#789F8A]/20 text-[#244A37]";
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md ${className}`}
    >
      {/* Subtle botanical top indicator line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#1B6A4C]/30 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            {label}
          </span>
          <div className={`text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 ${valueColor}`}>
            {value}
          </div>
          {subtext && (
            <p className="text-[11px] text-stone-500 mt-1 font-medium flex items-center gap-1">
              <Leaf className="h-2.5 w-2.5 text-emerald-700 shrink-0" />
              <span>{subtext}</span>
            </p>
          )}
        </div>

        {icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${accentBg}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
