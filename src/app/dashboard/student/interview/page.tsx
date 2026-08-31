import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { InterviewSetupView } from "./interview-setup-view";
import { getStudentInterviewsAction } from "@/lib/interview/actions";
import { BrainCircuit } from "lucide-react";
import type { CareerRole, Opportunity } from "@/types/domain";

export const metadata = {
  title: "Adaptive AI Interview | AYUSH SkillBridge",
  description: "Role-grounded adaptive mock interviews for AYUSH professionals with live voice-ready capabilities and Skill Genome evidence verification.",
};

export default async function StudentInterviewPage() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "student") {
    redirect("/login");
  }

  const supabase = await createClient();

  const [rolesRes, oppsRes, pastRes] = await Promise.all([
    supabase.from("career_roles").select("*").eq("is_active", true).order("name"),
    supabase.from("opportunities").select("*").eq("status", "published").order("created_at", { ascending: false }),
    getStudentInterviewsAction(),
  ]);

  const careerRoles: CareerRole[] = (rolesRes.data || []) as unknown as CareerRole[];
  const opportunities: Opportunity[] = (oppsRes.data || []) as unknown as Opportunity[];
  const pastInterviews = pastRes.interviews || [];
  const rolesError = rolesRes.error ? rolesRes.error.message : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-emerald-800" />
          Adaptive AI Mock Interview
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Prepare for clinical, pharmaceutical, research, and regulatory roles with dynamic AI questioning, multilingual conversation, and verified Skill Genome evidence proofs.
        </p>
      </div>

      <InterviewSetupView
        careerRoles={careerRoles}
        opportunities={opportunities}
        pastInterviews={pastInterviews}
        rolesError={rolesError}
      />
    </div>
  );
}
