"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  MessageSquare,
  Mic,
  Languages,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Clock,
  Award,
} from "lucide-react";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
} from "@/components/ayush";
import { Button } from "@/components/ui/button";
import { startInterviewAction } from "@/lib/interview/actions";
import type { CareerRole, Opportunity, Interview, InterviewLanguage, InterviewMode } from "@/types/domain";

interface InterviewSetupViewProps {
  careerRoles: CareerRole[];
  opportunities: Opportunity[];
  pastInterviews: Array<Interview & { career_role: { name: string; domain: string }; report?: { overall_score: number } | null }>;
  rolesError?: string | null;
}

export function InterviewSetupView({
  careerRoles,
  opportunities,
  pastInterviews,
  rolesError,
}: InterviewSetupViewProps) {
  const router = useRouter();

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(careerRoles[0]?.id || "");
  const [selectedOppId, setSelectedOppId] = React.useState<string>("");
  const [language, setLanguage] = React.useState<InterviewLanguage>("en");
  const [mode, setMode] = React.useState<InterviewMode>("text");
  const [isStarting, setIsStarting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedRoleId && careerRoles.length > 0 && careerRoles[0]) {
      setSelectedRoleId(careerRoles[0].id);
    }
  }, [careerRoles, selectedRoleId]);

  const handleStartInterview = async () => {
    if (!selectedRoleId) {
      setError("Please select a target career role");
      return;
    }

    setIsStarting(true);
    setError(null);

    const res = await startInterviewAction({
      careerRoleId: selectedRoleId,
      opportunityId: selectedOppId || null,
      mode,
      language,
    });

    setIsStarting(false);

    if (res.success && res.interview) {
      router.push(`/dashboard/student/interview/${res.interview.id}`);
    } else {
      setError(res.error || "Failed to start interview session");
    }
  };

  const selectedRole = careerRoles.find((r) => r.id === selectedRoleId);

  return (
    <div className="space-y-8">
      {/* Configuration & Start Card */}
      <AyushCard className="p-6 space-y-6">
        <div className="border-b border-stone-200/70 pb-3">
          <AyushCardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-700" />
            <span>Configure Your Adaptive AI Clinical Interview</span>
          </AyushCardTitle>
          <AyushCardDescription>
            Questions are generated adaptively based on your target role, opportunity requirements, and Skill Genome.
          </AyushCardDescription>
        </div>

        {rolesError && (
          <div className="rounded-xl bg-red-50 p-3.5 text-xs text-red-700 flex items-start gap-2 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Failed to load career roles: {rolesError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {/* Target Role Selector */}
          <div>
            <label className="font-bold text-stone-700 block mb-1.5">
              1. Target Career Role *
            </label>
            {careerRoles.length === 0 && !rolesError ? (
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs">
                No active career roles are currently available.
              </div>
            ) : (
              <select
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                disabled={careerRoles.length === 0}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-stone-900"
              >
                {careerRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.domain})
                  </option>
                ))}
              </select>
            )}
            {selectedRole && (
              <p className="text-[11px] text-stone-500 mt-1.5 italic">
                {selectedRole.description}
              </p>
            )}
          </div>

          {/* Optional Opportunity Grounding */}
          <div>
            <label className="font-bold text-stone-700 block mb-1.5">
              2. Ground in Specific Opportunity (Optional)
            </label>
            <select
              value={selectedOppId}
              onChange={(e) => setSelectedOppId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-stone-900"
            >
              <option value="">-- General Career Role Preparation --</option>
              {opportunities.map((opp) => (
                <option key={opp.id} value={opp.id}>
                  {opp.title} ({opp.domain})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-stone-500 mt-1.5">
              Select an opportunity to prioritize its mandatory competencies.
            </p>
          </div>

          {/* Language Selector */}
          <div>
            <label className="font-bold text-stone-700 block mb-1.5 flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5 text-[#0E382B]" />
              3. Preferred Interview Language *
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition-all ${
                  language === "en"
                    ? "border-[#0E382B] bg-emerald-100/70 text-[#0E382B]"
                    : "border-stone-200 hover:bg-[#FAF7F0] text-stone-700"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hi")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition-all ${
                  language === "hi"
                    ? "border-[#0E382B] bg-emerald-100/70 text-[#0E382B]"
                    : "border-stone-200 hover:bg-[#FAF7F0] text-stone-700"
                }`}
              >
                हिंदी (Hindi)
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hinglish")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition-all ${
                  language === "hinglish"
                    ? "border-[#0E382B] bg-emerald-100/70 text-[#0E382B]"
                    : "border-stone-200 hover:bg-[#FAF7F0] text-stone-700"
                }`}
              >
                Hinglish
              </button>
            </div>
            <p className="text-[10px] text-stone-400 mt-1">
              You may answer naturally in English, Hindi, or Hinglish regardless of selection.
            </p>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="font-bold text-stone-700 block mb-1.5">
              4. Interaction Mode *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("text")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  mode === "text"
                    ? "border-[#0E382B] bg-emerald-100/70 text-[#0E382B]"
                    : "border-stone-200 hover:bg-[#FAF7F0] text-stone-700"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" /> Text Typing
              </button>
              <button
                type="button"
                onClick={() => setMode("voice")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  mode === "voice"
                    ? "border-[#0E382B] bg-emerald-100/70 text-[#0E382B]"
                    : "border-stone-200 hover:bg-[#FAF7F0] text-stone-700"
                }`}
              >
                <Mic className="h-3.5 w-3.5 text-[#B85D38]" /> Voice Ready
              </button>
            </div>
            <p className="text-[10px] text-stone-400 mt-1">
              Voice mode uses browser-native speech recognition. Transcript is always reviewed before submission.
            </p>
          </div>
        </div>

        {/* Pre-Interview Trust & Duration Banner */}
        <div className="rounded-2xl border border-stone-200 bg-[#FAF7F0] p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-[#0E382B] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-[#14261C]">
                Format: 6 to 10 Adaptive Questions (~15–20 minutes)
              </span>
              <p className="text-[11px] text-stone-500">
                Evaluates correctness, clinical reasoning, communication clarity, and completeness. Completed sessions create platform-verified interview evidence that contributes to your Skill Genome confidence scores.
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleStartInterview}
            disabled={isStarting || !selectedRoleId || careerRoles.length === 0}
            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold px-5 shrink-0 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
          >
            {isStarting ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin text-[#E6C687]" />
                Initializing Session...
              </>
            ) : (
              <>
                Start AI Interview <ArrowRight className="h-3.5 w-3.5 ml-1.5 text-[#E6C687]" />
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-3.5 text-xs text-red-700 flex items-start gap-2 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </AyushCard>

      {/* Past Interview History */}
      {pastInterviews.length > 0 && (
        <AyushCard className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
            <AyushCardTitle className="text-base flex items-center gap-2">
              <Award className="h-5 w-5 text-[#C59B3F]" />
              <span>Your Interview History ({pastInterviews.length})</span>
            </AyushCardTitle>
          </div>

          <div className="divide-y divide-stone-100 text-xs">
            {pastInterviews.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#14261C]">
                      {item.career_role?.name || "Career Interview"}
                    </span>
                    <AyushBadge variant="parchment" size="sm" className="capitalize">
                      {item.mode} ({item.interview_language.toUpperCase()})
                    </AyushBadge>
                    <AyushBadge
                      variant={item.status === "completed" ? "forest" : "gold"}
                      size="sm"
                    >
                      {item.status === "completed" ? "Completed" : "In Progress"}
                    </AyushBadge>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    Started on {item.created_at ? new Date(item.created_at).toISOString().split("T")[0] : "Recently"}
                    {item.report?.overall_score !== undefined && (
                      <span className="ml-2 font-bold text-[#0E382B]">
                        • Score: {item.report.overall_score}%
                      </span>
                    )}
                  </p>
                </div>

                <div>
                  {item.status === "completed" ? (
                    <Link href={`/dashboard/student/interview/${item.id}/report`}>
                      <Button size="sm" variant="outline" className="text-xs h-8 rounded-xl font-bold">
                        View Report <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/dashboard/student/interview/${item.id}`}>
                      <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs h-8 rounded-xl font-bold">
                        Resume Session <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </AyushCard>
      )}
    </div>
  );
}
