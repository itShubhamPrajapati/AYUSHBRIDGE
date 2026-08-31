import React from "react";

interface AyushCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "parchment" | "forest" | "glass" | "bordered";
  className?: string;
  children: React.ReactNode;
}

export function AyushCard({
  variant = "default",
  className = "",
  children,
  ...props
}: AyushCardProps) {
  let variantStyle = "bg-white border-stone-200/80 shadow-sm";

  if (variant === "parchment") {
    variantStyle = "bg-[#FAF7F0] border-[#E8E2D5] text-[#1E2E25] shadow-sm";
  } else if (variant === "forest") {
    variantStyle = "bg-[#0E382B] border-[#184F3E] text-white shadow-md";
  } else if (variant === "glass") {
    variantStyle = "bg-white/95 backdrop-blur-md border-stone-200/80 shadow-sm";
  } else if (variant === "bordered") {
    variantStyle = "bg-transparent border-2 border-stone-200";
  }

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${variantStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AyushCardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 sm:p-6 pb-3 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function AyushCardTitle({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`text-base sm:text-lg font-bold text-[#14261C] tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function AyushCardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={`text-xs text-stone-500 mt-1 leading-relaxed ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function AyushCardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 sm:p-6 pt-2 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function AyushCardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`p-5 sm:p-6 pt-0 border-t border-stone-100 mt-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
