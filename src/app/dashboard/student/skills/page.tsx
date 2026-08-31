import { requireRole } from "@/lib/auth/authorization";
import { getStudentSkillGenomeAction, getCanonicalSkillsAction } from "@/lib/assessment/actions";
import { createClient } from "@/lib/supabase/server";
import { SkillGenomeView } from "./skill-genome-view";
import type { CareerRole } from "@/types/domain";

export default async function StudentSkillsPage() {
  await requireRole("student");
  const supabase = await createClient();

  const [genomeRes, canonRes, { data: careerRoles }] = await Promise.all([
    getStudentSkillGenomeAction(),
    getCanonicalSkillsAction(),
    supabase
      .from("career_roles")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true }),
  ]);

  if (!genomeRes.success || !genomeRes.data) {
    return (
      <div className="p-8 text-center text-sm text-red-600">
        Failed to load Skill Genome data: {genomeRes.error || "Unknown error"}
      </div>
    );
  }

  const canonicalSkills = canonRes.success && canonRes.data ? canonRes.data.skills : [];
  const canonicalCategories = canonRes.success && canonRes.data ? canonRes.data.categories : [];

  return (
    <SkillGenomeView
      initialGenome={genomeRes.data}
      careerRoles={(careerRoles || []) as CareerRole[]}
      canonicalSkills={canonicalSkills}
      canonicalCategories={canonicalCategories}
    />
  );
}
