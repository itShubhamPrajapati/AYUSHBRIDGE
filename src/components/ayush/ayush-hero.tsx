import React from "react";
import { Sparkles, Leaf } from "lucide-react";
import { AyushBadge } from "./ayush-badge";

interface AyushHeroProps {
  badgeText?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  metrics?: React.ReactNode;
  className?: string;
}

export function AyushHero({
  badgeText = "AYUSH Ministry · SkillBridge Platform",
  title,
  subtitle,
  actions,
  metrics,
  className = "",
}: AyushHeroProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-[#184F3E]/30 bg-gradient-to-br from-[#0E382B] via-[#134838] to-[#0A261D] text-white p-6 sm:p-8 md:p-10 shadow-lg ${className}`}
    >
      {/* Decorative Botanical Pattern */}
      <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
        <Leaf className="w-80 h-80 text-emerald-400 rotate-12 stroke-[0.75]" />
      </div>

      <div className="relative z-10 max-w-3xl space-y-4">
        <div className="flex items-center gap-2">
          <AyushBadge variant="gold" size="sm" className="bg-[#C59B3F]/20 text-[#F6E2B3] border-[#C59B3F]/40 font-semibold">
            <Sparkles className="h-3 w-3 text-[#F6E2B3] mr-0.5" />
            <span>{badgeText}</span>
          </AyushBadge>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight font-serif">
          {title}
        </h1>

        <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-2xl font-normal">
          {subtitle}
        </p>

        {actions && <div className="pt-3 flex items-center gap-3 flex-wrap">{actions}</div>}
      </div>

      {metrics && (
        <div className="relative z-10 mt-8 pt-6 border-t border-emerald-800/60 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {metrics}
        </div>
      )}
    </div>
  );
}
