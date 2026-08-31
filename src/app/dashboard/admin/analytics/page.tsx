import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getPolicymakerAnalyticsAction } from "@/lib/policymaker/actions";
import { PolicymakerAnalyticsView } from "./policymaker-analytics-view";

export const metadata = {
  title: "National Policymaker & Ministry Analytics | AYUSH SkillBridge",
  description: "Comprehensive national data intelligence across AYUSH student populations, skill demand vs supply, internships, and placement conversion.",
};

export default async function PolicymakerAnalyticsPage() {
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "admin" && profile.role !== "institution")) {
    redirect("/login");
  }

  const res = await getPolicymakerAnalyticsAction();
  if (!res.success || !res.data) {
    redirect("/dashboard/admin");
  }

  return (
    <PolicymakerAnalyticsView
      kpis={res.data.kpis}
      skills={res.data.skills}
      institutions={res.data.institutions}
    />
  );
}
