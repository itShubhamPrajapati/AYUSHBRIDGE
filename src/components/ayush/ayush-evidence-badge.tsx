import { ShieldCheck, Award, FileText, CheckCircle2 } from "lucide-react";
import { AyushBadge } from "./ayush-badge";

interface AyushEvidenceBadgeProps {
  type: "assessment" | "ward_log" | "certification" | "verified";
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function AyushEvidenceBadge({
  type,
  label,
  size = "md",
}: AyushEvidenceBadgeProps) {
  let icon = <CheckCircle2 className="h-3 w-3" />;
  let text = label || "Verified Evidence";
  let variant: "forest" | "herbal" | "gold" | "sage" | "success" = "herbal";

  if (type === "assessment") {
    icon = <ShieldCheck className="h-3 w-3 text-emerald-700" />;
    text = label || "OSCE Verified (80%+)";
    variant = "forest";
  } else if (type === "certification") {
    icon = <Award className="h-3 w-3 text-amber-700" />;
    text = label || "Institutional Certificate";
    variant = "gold";
  } else if (type === "ward_log") {
    icon = <FileText className="h-3 w-3 text-teal-700" />;
    text = label || "Clinical Ward Log";
    variant = "sage";
  }

  return (
    <AyushBadge variant={variant} size={size}>
      {icon}
      <span>{text}</span>
    </AyushBadge>
  );
}
