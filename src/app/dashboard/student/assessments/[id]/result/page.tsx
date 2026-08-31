import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Award,
  ArrowRight,
  BrainCircuit,
  RotateCcw,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import type { AssessmentAttemptDetail } from "@/types/domain";

export default async function AssessmentResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("student");
  const { id } = await params;
  const supabase = await createClient();

  // Fetch the latest submitted attempt for this student and assessment
  const { data: attempt } = await supabase
    .from("assessment_attempts")
    .select("*, assessments(*), assessment_answers(*, assessment_questions(*))")
    .eq("assessment_id", id)
    .eq("student_id", profile.id)
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!attempt) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto text-center py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <FileCheck2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">No Submitted Attempt Found</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You have not completed or submitted this evaluation session yet. Start the assessment to evaluate your skills.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link href="/dashboard/student/assessments">
              <Button variant="outline" size="sm" className="text-xs">
                Back to Catalog
              </Button>
            </Link>
            <Link href={`/dashboard/student/assessments/${id}`}>
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5">
                <span>Start Assessment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const attemptDetail = attempt as unknown as AssessmentAttemptDetail;
  const passed = Number(attemptDetail.percentage) >= 60;
  const answers = attemptDetail.answers || [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Top Banner / Score Card */}
      <Card className="border-t-4 border-t-emerald-600 shadow-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Award className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl text-slate-900">
            {attemptDetail.assessment?.title || "Assessment"} Result
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Evaluated on {attemptDetail.submitted_at ? new Date(attemptDetail.submitted_at).toLocaleString() : "Recently"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-4 border-y border-slate-100">
            <div className="text-center">
              <div className="text-4xl font-extrabold text-slate-900">
                {attemptDetail.percentage}%
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Score Percentage
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">
                {attemptDetail.score} / {attemptDetail.max_score}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Points Earned
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="text-center">
              <Badge
                variant={passed ? "default" : "destructive"}
                className={`text-sm px-3 py-1 ${
                  passed ? "bg-[#0E382B] text-white" : ""
                }`}
              >
                {passed ? "Demonstrated Competency" : "Needs Review"}
              </Badge>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Outcome Status
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/dashboard/student/skills">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white gap-1.5 text-xs">
                <BrainCircuit className="h-4 w-4" />
                <span>View Updated Skill Genome</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href={`/dashboard/student/assessments/${id}`}>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Assessment</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Verified Evidence Notice */}
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 flex items-start gap-3 text-xs">
        <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-emerald-900">
            System-Verified Skill Evidence Generated
          </div>
          <p className="text-emerald-800 leading-relaxed">
            Your performance in this evaluation has been deterministically scored and anchored in your persistent Skill Genome. Associated competency levels and confidence scores have been updated.
          </p>
        </div>
      </div>

      {/* Question Review Breakdown */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-emerald-600" />
          <span>Question Performance Review</span>
        </h2>

        <div className="space-y-4">
          {answers.map((ans, idx) => {
            const q = ans.question;
            const isCorrect = ans.is_correct;

            return (
              <Card
                key={ans.id}
                className={`border-l-4 ${
                  isCorrect
                    ? "border-l-emerald-600"
                    : "border-l-red-600"
                }`}
              >
                <CardHeader className="pb-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Question {idx + 1} &bull; {q.points} Pts
                    </span>
                    <Badge
                      variant={isCorrect ? "default" : "destructive"}
                      className="text-[10px] gap-1"
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Correct (+{ans.points_awarded} pts)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          <span>{ans.points_awarded > 0 ? `Partial (+${ans.points_awarded} pts)` : "Incorrect (0 pts)"}</span>
                        </>
                      )}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm sm:text-base font-medium text-slate-900">
                    {q.question_text}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-2 text-xs">
                  {q.explanation && (
                    <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Explanation:{" "}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
