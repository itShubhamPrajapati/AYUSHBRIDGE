import { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/authorization";
import { ResumeAnalysisView } from "./resume-analysis-view";

export const metadata: Metadata = {
  title: "Resume Intelligence | AYUSH SkillBridge",
  description: "AI-powered clinical resume text extraction and canonical AYUSH skill mapping",
};

export default async function StudentResumePage() {
  const profile = await requireRole("student");

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0E382B] via-[#164738] to-[#1B5E4B] p-6 text-white shadow-sm border border-emerald-900/20">
        <div className="flex items-center gap-2 mb-1.5">
          <Badge className="bg-[#C59B3F]/20 text-[#F3E5AB] border-[#C59B3F]/30 text-[10px] font-bold">
            AYUSH AI Resume Intelligence
          </Badge>
          <span className="text-xs text-emerald-200">Competency Extraction</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
          Resume Upload & Canonical Skill Extraction
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl">
          Upload your clinical CV or resume. AI models extract your competencies and map them
          faithfully to the canonical AYUSH Skill Taxonomy for your review.
        </p>
      </div>

      {/* Analysis Interface */}
      <ResumeAnalysisView profileId={profile.id} />
    </div>
  );
}

