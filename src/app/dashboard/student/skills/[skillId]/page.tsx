import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BrainCircuit,
  ShieldCheck,
  FileCheck2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import type { Skill, SkillEvidence, StudentSkill, SkillCategory } from "@/types/domain";

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export default async function StudentSkillDetailPage({
  params,
}: {
  params: Promise<{ skillId: string }>;
}) {
  const profile = await requireRole("student");
  const { skillId } = await params;
  const supabase = await createClient();

  // Fetch skill metadata
  const { data: skill, error: sError } = await supabase
    .from("skills")
    .select("*, skill_categories(*)")
    .eq("id", skillId)
    .single();

  if (sError && sError.code !== "PGRST116") {
    return (
      <div className="space-y-4 max-w-4xl mx-auto py-8">
        <Link href="/dashboard/student/skills">
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Skill Genome</span>
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertTitle>Database Error: Failed to Load Skill Details</AlertTitle>
          <AlertDescription>{sError.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!skill) {
    notFound();
  }

  // Fetch student skill state
  const { data: studentSkill } = await supabase
    .from("student_skills")
    .select("*")
    .eq("student_id", profile.id)
    .eq("skill_id", skillId)
    .maybeSingle();

  // Fetch evidence records
  const { data: evidence } = await supabase
    .from("skill_evidence")
    .select("*")
    .eq("student_id", profile.id)
    .eq("skill_id", skillId)
    .order("evidence_date", { ascending: false });

  const typedSkill = skill as unknown as Skill & { skill_categories: SkillCategory };
  const typedStudentSkill = studentSkill as StudentSkill | null;
  const typedEvidence = (evidence || []) as SkillEvidence[];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Link href="/dashboard/student/skills">
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-slate-500 hover:text-slate-900 mb-2">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Skill Genome</span>
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">
            {typedSkill.name}
          </h1>
          {typedStudentSkill ? (
            <Badge variant="default" className="text-xs bg-emerald-700 text-white capitalize">
              {typedStudentSkill.level}
            </Badge>
          ) : (
            <Badge variant="outline" className="text-xs text-slate-400">
              Not Assessed
            </Badge>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Category: {typedSkill.skill_categories?.name} &bull; Type: {typedSkill.skill_type}
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Confidence Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">
              {typedStudentSkill ? `${typedStudentSkill.confidence_score}%` : "0%"}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Deterministic evidence weighting
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Freshness Decay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {typedStudentSkill ? `${typedStudentSkill.freshness_score}%` : "100%"}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Time elapsed since evaluation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Verified Evidence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {typedEvidence.length} Proofs
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Total attached records
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Skill Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-emerald-700" />
            <span>Canonical Competency Definition</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-slate-600">
          <p className="leading-relaxed">{typedSkill.description}</p>
          <div className="pt-2 text-[11px] text-slate-400">
            Canonical Slug: <code className="bg-slate-100 px-1 py-0.5 rounded">{typedSkill.slug}</code>
          </div>
        </CardContent>
      </Card>

      {/* Evidence Timeline */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <span>Supporting Proof-of-Skill Timeline</span>
        </h2>

        {typedEvidence.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-8 text-center text-xs text-slate-500 space-y-3">
              <p>No verified evidence records exist for this competency.</p>
              <Link href="/dashboard/student/assessments">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>Take Relevant Assessment</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {typedEvidence.map((ev) => (
              <Card key={ev.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">{ev.title}</CardTitle>
                    <Badge variant="default" className="text-[10px] bg-emerald-700 text-white">
                      {ev.verification_status}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">{ev.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100">
                  <span>Type: {ev.evidence_type} &bull; Confidence: {ev.confidence_score}%</span>
                  <span>Recorded: {new Date(ev.evidence_date).toLocaleDateString()}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
