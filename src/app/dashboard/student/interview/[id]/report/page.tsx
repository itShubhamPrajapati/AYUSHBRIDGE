import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getInterviewReportAction } from "@/lib/interview/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BrainCircuit,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  BookOpen,
  FileCheck,
} from "lucide-react";
import type { CareerRole, Interview, InterviewQuestion, InterviewReport } from "@/types/domain";

interface InterviewReportPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Interview Performance Report | AYUSH SkillBridge",
  description: "Comprehensive adaptive interview evaluation, competency breakdown, and verified Skill Genome evidence proofs.",
};

export default async function InterviewReportPage({ params }: InterviewReportPageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const res = await getInterviewReportAction(id);
  if (!res.success || !res.interview || !res.report) {
    notFound();
  }

  const interview = res.interview as unknown as Interview & { career_roles?: CareerRole };
  const report = res.report as unknown as InterviewReport;
  const questions = (res.questions || []) as unknown as Array<
    InterviewQuestion & {
      skills?: { name: string };
      interview_evaluations?: Array<{
        skill_signal: number;
        relevance: number;
        correctness: number;
        reasoning: number;
        clarity: number;
        completeness: number;
      }>;
      interview_answers?: Array<{
        answer_text: string;
        answer_source: string;
      }>;
    }
  >;

  const roleTitle = interview.career_roles?.name || "Career Role";
  const strengths = (report.strengths as unknown as string[]) || [];
  const gaps = (report.gaps as unknown as string[]) || [];
  const recommendations = (report.recommendations as unknown as string[]) || [];
  const evidenceCreated = (report.evidence_created as unknown as Array<{ skill_id: string; skill_name: string; signal: number }>) || [];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-lg">
              {roleTitle} — Performance Report
            </span>
            <Badge className="bg-[#0E382B] text-white text-xs font-bold">
              Completed
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Interview evaluated on {new Date(report.created_at).toLocaleDateString()} • {questions.length} questions completed ({interview.interview_language.toUpperCase()})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/dashboard/student/interview">
            <Button size="sm" variant="outline" className="text-xs">
              All Interviews
            </Button>
          </Link>
          <Link href="/dashboard/student/skills">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs">
              View Skill Genome <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Score Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Overall Score Card */}
        <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50/50 p-5 text-center space-y-1 md:col-span-1 flex flex-col justify-center">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
            Overall Signal
          </span>
          <div className="text-3xl font-extrabold text-emerald-700">
            {report.overall_score}%
          </div>
          <span className="text-[10px] text-slate-500">
            Interview Evidence
          </span>
        </div>

        {/* Sub-Dimension Cards */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Technical
          </span>
          <div className="text-2xl font-bold text-slate-900">
            {report.technical_score}%
          </div>
          <span className="text-[10px] text-slate-400">Clinical Protocol</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Reasoning
          </span>
          <div className="text-2xl font-bold text-slate-900">
            {report.reasoning_score}%
          </div>
          <span className="text-[10px] text-slate-400">Analytical Depth</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Communication
          </span>
          <div className="text-2xl font-bold text-slate-900">
            {report.communication_score}%
          </div>
          <span className="text-[10px] text-slate-400">Clarity & Structure</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Role Fit
          </span>
          <div className="text-2xl font-bold text-slate-900">
            {report.role_fit_score}%
          </div>
          <span className="text-[10px] text-slate-400">Domain Alignment</span>
        </div>
      </div>

      {/* Platform-Verified Interview Evidence Added Section */}
      {evidenceCreated.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <h3 className="text-sm font-bold text-emerald-950">
              Platform-Verified Interview Evidence Added to Your Skill Genome ({evidenceCreated.length})
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Because this interview was completed with qualifying performance (&ge; 50%), the platform deposited verified interview practice evidence and updated your Skill Genome confidence deterministically:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {evidenceCreated.map((ev) => (
              <div
                key={ev.skill_id}
                className="rounded-lg border border-emerald-200 bg-white p-3 shadow-xs space-y-1 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {ev.skill_name}
                  </span>
                  <Badge className="bg-emerald-700 text-white text-[10px]">
                    {ev.signal}% Signal
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700">
                  <FileCheck className="h-3.5 w-3.5" />
                  <span>Platform-Verified Interview Evidence</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-md bg-white/80 p-3 border border-emerald-100 text-[11px] text-slate-500 space-y-1 mt-2">
            <span className="font-semibold text-slate-700 block">
              Educational & Governance Notice:
            </span>
            <p>
              Platform-verified interview evidence reflects simulated role-readiness performance. It contributes to your Skill Genome confidence calculation but does <strong>NOT</strong> constitute government certification, clinical practice authorization, or professional medical licensure.
            </p>
          </div>
        </div>
      )}

      {/* Strengths & Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            Demonstrated Strengths
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {strengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Gaps & Focus Areas */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-600" />
            Priority Focus Areas
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {gaps.map((gap, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actionable Recommendations */}
      {recommendations.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600" />
            Recommended Next Actions
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <div className="h-4 w-4 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Questions & Answers Audit Trail */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <BrainCircuit className="h-4 w-4 text-emerald-700" />
          Question Breakdown & Answer Record ({questions.length})
        </h3>

        <div className="divide-y divide-slate-100 space-y-4">
          {questions.map((q, idx) => {
            const evalRecord = q.interview_evaluations?.[0];
            const answerRecord = q.interview_answers?.[0];

            return (
              <div key={q.id} className="pt-4 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      Q{idx + 1}. {q.skills?.name || "Skill"}
                    </span>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {q.category} • {q.difficulty}
                    </Badge>
                  </div>
                  {evalRecord && (
                    <Badge className="bg-emerald-700 text-white text-[10px]">
                      Signal: {evalRecord.skill_signal}%
                    </Badge>
                  )}
                </div>

                <p className="font-medium text-slate-800">
                  {q.question_text}
                </p>

                {answerRecord && (
                  <div className="rounded bg-slate-50 p-3 text-[11px] text-slate-700 border border-slate-100">
                    <span className="font-semibold block text-slate-500 mb-1">
                      Your Answer ({answerRecord.answer_source === "voice_transcript" ? "🎤 Voice" : "⌨️ Text"}):
                    </span>
                    {answerRecord.answer_text}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
