"use client";

import * as React from "react";
import Link from "next/link";
import {
  Compass,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Briefcase,
  ArrowRight,
  RefreshCw,
  Award,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCareerAdviceAction } from "@/lib/ai/actions";
import type { CareerAdvisorResult } from "@/lib/ai/schemas/career";

export function CareerAdvisorView() {
  const [goal, setGoal] = React.useState("Ayurvedic Clinical Research & Drug Development");
  const [targetRole, setTargetRole] = React.useState("Clinical Research Associate (Ayurveda)");
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [adviceResult, setAdviceResult] = React.useState<CareerAdvisorResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleGenerateAdvice = async () => {
    setIsGenerating(true);
    setError(null);

    const res = await getCareerAdviceAction({
      careerGoal: goal,
      targetRoleTitle: targetRole,
    });

    setIsGenerating(false);

    if (res.success && res.result) {
      setAdviceResult(res.result);
    } else {
      setError(res.error || "Failed to generate AI career guidance");
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration & Trigger Card */}
      <div className="rounded-xl border border-stone-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Compass className="h-5 w-5 text-emerald-800" />
          <h2 className="text-sm font-bold text-slate-900">
            Define Career Direction & Target Roles
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Primary Career Objective
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Panchakarma Clinical Specialist, ASU Pharmacovigilance"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 text-slate-900"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Target Role Aspiration
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Clinical Research Fellow, Herbal Formulation Scientist"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 text-slate-900"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Synthesizes your live Skill Genome and assessment benchmarks.
          </span>

          <Button
            type="button"
            size="sm"
            onClick={handleGenerateAdvice}
            disabled={isGenerating}
            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold gap-1.5"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Synthesizing Guidance...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Generate Advisory
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Advisory Request Failed: </span>
              {error}
            </div>
          </div>
        )}
      </div>

      {/* Guidance Results */}
      {adviceResult && (
        <div className="space-y-6">
          {/* Executive Summary Card */}
          <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-stone-50 to-amber-50/50 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-emerald-800" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                Executive Synthesis
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {adviceResult.summary}
            </p>
          </div>

          {/* Strengths & Priority Gaps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Demonstrated Strengths */}
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Award className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  Key Demonstrated Strengths
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {adviceResult.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2 p-2 rounded bg-slate-50 border border-slate-100">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{s.explanation}</span>
                  </li>
                ))}
                {adviceResult.strengths.length === 0 && (
                  <li className="text-slate-400">Complete domain assessments to establish verified strengths.</li>
                )}
              </ul>
            </div>

            {/* Priority Gaps */}
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Priority Competency Gaps
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {adviceResult.priority_gaps.map((g, idx) => (
                  <li key={idx} className="p-2.5 rounded bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <Badge
                        className={`text-[9px] uppercase font-bold px-1.5 py-0 ${
                          g.priority === "high"
                            ? "bg-red-100 text-red-800"
                            : g.priority === "medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {g.priority} Priority Gap
                      </Badge>
                    </div>
                    <p className="text-slate-600 text-xs">{g.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommended Career Roles */}
          {adviceResult.recommended_roles.length > 0 && (
            <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Recommended AYUSH Career Pathways
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {adviceResult.recommended_roles.map((r, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs"
                  >
                    <p className="text-slate-700">{r.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Next Best Actions */}
          <div className="rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Actionable Next Steps
              </h3>
            </div>
            <div className="space-y-3">
              {adviceResult.recommended_actions.map((act, actIdx) => (
                <div
                  key={actIdx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {act.type}
                      </Badge>
                      <span className="font-bold text-slate-900">
                        {act.title}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{act.reason}</p>
                  </div>

                  <div className="self-end sm:self-center shrink-0">
                    {act.type === "assessment" ? (
                      <Link href="/dashboard/student/assessments">
                        <Button size="sm" variant="outline" className="text-xs h-7">
                          Take Assessment <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    ) : act.type === "opportunity" ? (
                      <Link href="/dashboard/student/opportunities">
                        <Button size="sm" variant="outline" className="text-xs h-7">
                          View Roles <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href="/dashboard/student/skills">
                        <Button size="sm" variant="outline" className="text-xs h-7">
                          View Genome <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
