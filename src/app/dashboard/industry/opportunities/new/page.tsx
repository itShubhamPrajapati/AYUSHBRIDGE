import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCanonicalSkillsAction } from "@/lib/assessment/actions";
import { OpportunityCreateForm } from "./opportunity-create-form";
import type { Skill } from "@/types/domain";

export default async function NewOpportunityPage() {
  const canonRes = await getCanonicalSkillsAction();
  const skills: Skill[] = (canonRes.success && canonRes.data ? canonRes.data.skills : []) as Skill[];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <Link
          href="/dashboard/industry/opportunities"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Opportunities
        </Link>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          Post New Industry Opportunity
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Specify role requirements, required competencies from the AYUSH taxonomy, and deterministic eligibility rules.
        </p>
      </div>

      <OpportunityCreateForm availableSkills={skills} />
    </div>
  );
}
