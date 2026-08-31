import React from "react";
import { Sprout } from "lucide-react";

interface AyushEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function AyushEmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: AyushEmptyStateProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-stone-200 bg-[#FAF7F0]/60 p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="p-3.5 rounded-full bg-emerald-100/80 text-emerald-800 shadow-inner">
        {icon || <Sprout className="h-7 w-7" />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="text-base font-bold text-stone-900">
          {title}
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed">
          {description}
        </p>
      </div>

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
