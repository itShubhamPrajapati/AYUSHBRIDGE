import React from "react";

export interface AyushBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "forest"
    | "herbal"
    | "sage"
    | "gold"
    | "copper"
    | "parchment"
    | "outline"
    | "success"
    | "warning"
    | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
}

export function AyushBadge({
  variant = "forest",
  size = "md",
  className = "",
  children,
  ...props
}: AyushBadgeProps) {
  let variantStyles =
    "bg-[#0E382B]/10 text-[#0E382B] border-[#0E382B]/20";

  switch (variant) {
    case "herbal":
      variantStyles =
        "bg-[#1B6A4C]/10 text-[#1B6A4C] border-[#1B6A4C]/25";
      break;
    case "sage":
      variantStyles =
        "bg-[#789F8A]/15 text-[#2D5240] border-[#789F8A]/30";
      break;
    case "gold":
      variantStyles =
        "bg-[#C59B3F]/15 text-[#8A661C] border-[#C59B3F]/35";
      break;
    case "copper":
      variantStyles =
        "bg-[#B85D38]/12 text-[#9E4622] border-[#B85D38]/30";
      break;
    case "parchment":
      variantStyles =
        "bg-[#FAF7F0] text-[#33463B] border-[#E8E2D5]";
      break;
    case "outline":
      variantStyles =
        "bg-transparent text-stone-700 border-stone-300";
      break;
    case "success":
      variantStyles =
        "bg-emerald-50 text-emerald-800 border-emerald-200";
      break;
    case "warning":
      variantStyles =
        "bg-amber-50 text-amber-800 border-amber-200";
      break;
    case "danger":
      variantStyles =
        "bg-rose-50 text-rose-800 border-rose-200";
      break;
  }

  let sizeStyles = "text-[11px] px-2.5 py-0.5";
  if (size === "sm") sizeStyles = "text-[10px] px-2 py-0.25";
  if (size === "lg") sizeStyles = "text-xs px-3 py-1 font-semibold";

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full border transition-colors ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
