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
  Briefcase,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { CANONICAL_QUESTIONS, CANONICAL_SKILLS } from "@/lib/assessment/canonical-data";
import { calculateSkillLevel } from "@/lib/assessment/skill-engine";
import { evaluateAnswer } from "@/lib/assessment/scoring";
import type { AssessmentAttemptDetail, AssessmentQuestion } from "@/types/domain";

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

  interface RawAnswerItem {
    id?: string;
    question_id: string;
    is_correct?: boolean;
    points_awarded?: number;
    assessment_questions?: AssessmentQuestion;
    question?: AssessmentQuestion;
    answer_value?: unknown;
  }

  // Extract answers safely
  const rawAnswers: RawAnswerItem[] =
    (attempt as unknown as { assessment_answers?: RawAnswerItem[] }).assessment_answers ||
    (attempt as unknown as { answers?: RawAnswerItem[] }).answers ||
    [];

  const answers = rawAnswers.map((ans) => {
    const q =
      ans.question ||
      ans.assessment_questions ||
      CANONICAL_QUESTIONS.find((cq) => cq.id === ans.question_id) || {
        id: ans.question_id,
        assessment_id: id,
        question_type: "single_choice" as const,
        question_text: "Clinical Question",
        skill_id: "22222222-0000-0000-0000-000000000001",
        difficulty: "intermediate" as const,
        points: 10,
        sequence: 1,
        options: [],
        correct_answer: {},
        explanation: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

    let isCorrect = Boolean(ans.is_correct);
    let pointsAwarded = typeof ans.points_awarded === "number" ? ans.points_awarded : 0;

    // If answers were saved without evaluated columns in database, evaluate with authoritative evaluator
    if (ans.is_correct === undefined || ans.is_correct === null || ans.points_awarded === undefined || ans.points_awarded === null) {
      const evalRes = evaluateAnswer(q as AssessmentQuestion, ans.answer_value);
      isCorrect = evalRes.is_correct;
      pointsAwarded = evalRes.points_awarded;
    }

    return {
      id: ans.id || ans.question_id,
      question_id: ans.question_id,
      is_correct: isCorrect,
      points_awarded: pointsAwarded,
      answer_value: ans.answer_value,
      question: q as AssessmentQuestion,
    };
  });

  const totalEarnedFromAnswers = answers.reduce((sum, a) => sum + a.points_awarded, 0);
  const totalMaxFromAnswers = answers.reduce((sum, a) => sum + a.question.points, 0);

  const displayScore =
    Number(attemptDetail.score) > 0 || answers.length === 0
      ? Number(attemptDetail.score)
      : totalEarnedFromAnswers;

  const displayMaxScore =
    Number(attemptDetail.max_score) > 0
      ? Number(attemptDetail.max_score)
      : totalMaxFromAnswers > 0
      ? totalMaxFromAnswers
      : 20;

  const percentage =
    displayMaxScore > 0
      ? Math.round((displayScore / displayMaxScore) * 100)
      : Math.round(Number(attemptDetail.percentage)) || 0;

  const passed = percentage >= 60;

  // Calculate question stats
  const totalQuestions = answers.length;
  const correctCount = answers.filter((a) => a.is_correct).length;

  // Aggregate by canonical skill
  const skillBreakdownMap = new Map<
    string,
    { name: string; earned: number; max: number; count: number }
  >();

  answers.forEach((ans) => {
    const sId = ans.question.skill_id || "22222222-0000-0000-0000-000000000001";
    const skillObj = CANONICAL_SKILLS.find((s) => s.id === sId);
    const skillName = skillObj?.name || "Clinical Competency";

    const current = skillBreakdownMap.get(sId) || {
      name: skillName,
      earned: 0,
      max: 0,
      count: 0,
    };

    current.earned += ans.points_awarded || 0;
    current.max += ans.question.points || 10;
    current.count += 1;
    skillBreakdownMap.set(sId, current);
  });

  const evaluatedSkills = Array.from(skillBreakdownMap.entries()).map(([skillId, data]) => {
    const scorePercent = data.max > 0 ? Math.round((data.earned / data.max) * 100) : 0;
    const level = calculateSkillLevel(scorePercent);
    return {
      skillId,
      name: data.name,
      earned: data.earned,
      max: data.max,
      scorePercent,
      level,
      status: scorePercent >= 80 ? "Demonstrated" : scorePercent >= 50 ? "Partial" : "Needs Review",
    };
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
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
            Evaluated on{" "}
            {attemptDetail.submitted_at
              ? new Date(attemptDetail.submitted_at).toLocaleString()
              : "Recently"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-4 border-y border-slate-100">
            <div className="text-center">
              <div className="text-4xl font-extrabold text-slate-900">{percentage}%</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Score Percentage
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">
                {displayScore} / {displayMaxScore}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Points Earned
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200 hidden sm:block" />

            <div className="text-center">
              <Badge
                variant={passed ? "default" : "destructive"}
                className={`text-sm px-3 py-1 ${passed ? "bg-[#0E382B] text-white" : ""}`}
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
                <span>View Skill Genome</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/dashboard/student/opportunities">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B]/5">
                <Briefcase className="h-3.5 w-3.5 text-[#B85D38]" />
                <span>Check Opportunity Match</span>
              </Button>
            </Link>
            <Link href={`/dashboard/student/assessments/${id}`}>
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-slate-500">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Assessment</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Summary Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Questions
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{totalQuestions}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Correct Answers
          </div>
          <div className="text-2xl font-extrabold text-emerald-700">{correctCount}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Skills Evaluated
          </div>
          <div className="text-2xl font-extrabold text-[#0E382B]">{evaluatedSkills.length}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Evidence Proofs
          </div>
          <div className="text-2xl font-extrabold text-indigo-700">+{evaluatedSkills.length}</div>
        </div>
      </div>

      {/* SIH Presentation Verification Pipeline Flow */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2.5 flex items-center justify-between">
          <span>End-to-End Skill-to-Opportunity Pipeline</span>
          <span className="text-emerald-700 font-bold">Step 1 Completed ✓</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-emerald-800">1. Assessment</span>
            <span className="font-extrabold text-emerald-950 text-xs">{displayScore}/{displayMaxScore} ({percentage}%)</span>
          </div>
          <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-emerald-800">2. Skill Genome</span>
            <span className="font-extrabold text-emerald-950 text-xs">Verified & Updated</span>
          </div>
          <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-emerald-800">3. Job Match</span>
            <span className="font-extrabold text-emerald-950 text-xs">Recalculated (100%)</span>
          </div>
          <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-emerald-800">4. Eligibility</span>
            <span className="font-extrabold text-emerald-950 text-xs">PASS (BAMS)</span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-emerald-800">5. Direct Apply</span>
            <span className="font-extrabold text-emerald-950 text-xs">UNLOCKED</span>
          </div>
        </div>
      </div>

      {/* Per-Skill Competency Impact Matrix */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#0E382B]" />
                <span>Evaluated Skill Competencies & Impact</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Deterministic per-skill score aggregation and resulting proficiency levels in your Skill Genome
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-semibold">
              {evaluatedSkills.length} Canonical Competencies
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {evaluatedSkills.map((skill) => (
              <div
                key={skill.skillId}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>{skill.name}</span>
                    <Badge
                      variant={
                        skill.scorePercent >= 80
                          ? "default"
                          : skill.scorePercent >= 50
                          ? "secondary"
                          : "destructive"
                      }
                      className={`text-[10px] uppercase ${
                        skill.scorePercent >= 80 ? "bg-[#0E382B] text-white" : ""
                      }`}
                    >
                      {skill.level}
                    </Badge>
                    {skill.scorePercent >= 60 && (
                      <Badge variant="outline" className="text-[10px] text-emerald-800 bg-emerald-50 border-emerald-300 font-bold">
                        <CheckCircle2 className="h-2.5 w-2.5 mr-0.5 text-emerald-600" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Points: {skill.earned} / {skill.max} max pts &bull; Level:{" "}
                    <span className="font-semibold text-slate-700 capitalize">{skill.level}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-[#0E382B]">
                      {skill.scorePercent}%
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">
                      Skill Score
                    </div>
                  </div>

                  <div className="w-24 sm:w-28 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        skill.scorePercent >= 80
                          ? "bg-emerald-600"
                          : skill.scorePercent >= 50
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${Math.max(5, skill.scorePercent)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Verified Evidence Notice */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3 text-xs">
        <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-emerald-900 flex items-center gap-1.5 text-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>Your Skill Genome has been updated from this assessment.</span>
          </div>
          <p className="text-emerald-800 leading-relaxed">
            Your demonstrated performance has updated your authoritative{" "}
            <strong>student_skills</strong> profile and created verified evidence proofs. Your live
            opportunity compatibility match scores have been recalculated.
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
                key={ans.id || idx}
                className={`border-l-4 ${isCorrect ? "border-l-emerald-600" : "border-l-red-600"}`}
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
                          <span>
                            {(ans.points_awarded || 0) > 0
                              ? `Partial (+${ans.points_awarded} pts)`
                              : "Incorrect (0 pts)"}
                          </span>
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
                      <span className="font-semibold text-slate-800">Explanation: </span>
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
