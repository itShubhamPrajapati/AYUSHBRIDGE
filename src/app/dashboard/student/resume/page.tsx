import { Metadata } from "next";
import { requireRole } from "@/lib/auth/authorization";
import { ResumeAnalysisView } from "./resume-analysis-view";

export const metadata: Metadata = {
  title: "Resume Intelligence | AYUSH SkillBridge",
  description: "Dual-path AI and deterministic resume text extraction and canonical AYUSH skill mapping",
};

export default async function StudentResumePage() {
  const profile = await requireRole("student");

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <ResumeAnalysisView profileId={profile.id} />
    </div>
  );
}
