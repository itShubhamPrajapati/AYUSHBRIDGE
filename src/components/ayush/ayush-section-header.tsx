import React from "react";
import { Leaf } from "lucide-react";

interface AyushSectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function AyushSectionHeader({
  title,
  subtitle,
  badge,
  action,
  className = "",
}: AyushSectionHeaderProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-stone-200/80 ${className}`}>
      <div>
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-emerald-100/80 text-emerald-800">
            <Leaf className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#14261C]">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-xs text-stone-500 mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
