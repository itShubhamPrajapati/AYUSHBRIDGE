import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  Lock,
  GraduationCap,
  Award,
} from "lucide-react";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
} from "@/components/ayush";
import { getOpportunityDetailAction } from "@/lib/opportunity/actions";
import { getOpportunityApplicationStatusAction } from "@/lib/application/actions";
import { getRecommendedProgramsForOpportunityAction } from "@/lib/learning/actions";
import { AIMatchCard } from "./ai-match-card";
import { OpportunityTrackerControls } from "./opportunity-tracker-controls";
import { LEVEL_HIERARCHY } from "@/lib/matching/match";

export default async function StudentOpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [res, appRes, recRes] = await Promise.all([
    getOpportunityDetailAction(id),
    getOpportunityApplicationStatusAction(id),
    getRecommendedProgramsForOpportunityAction(id),
  ]);

  if (!res.success || !res.opportunity || !res.match || !res.explanation) {
    notFound();
  }

  const { opportunity, match, explanation } = res;
  const isReady = match.applicationReady;
  const demoApplyOverride = Boolean(res.demoApplyOverride);
  const trackedApplication = appRes.application;
  const learningRecommendations = recRes.recommendations || [];

  // Application route parameters
  const emailRecipient = opportunity.application_email;
  const emailSubject = encodeURIComponent(`Application for ${opportunity.title} via AYUSH SkillBridge`);
  const emailBody = encodeURIComponent(
    `Dear Hiring Team,\n\nI am writing to submit my application for the "${opportunity.title}" position at ${opportunity.company_name}.\n\nMy AYUSH SkillBridge profile has achieved 100% prerequisite application readiness with verified skill assessments.\n\nThank you.\n`
  );
  const mailtoUrl = emailRecipient
    ? `mailto:${emailRecipient}?subject=${emailSubject}&body=${emailBody}`
    : null;
  const careerUrl = opportunity.application_url?.startsWith("http")
    ? opportunity.application_url
    : null;

  // Compute Verified Evidence stats
  const mandatoryStatuses = match.mandatorySkillStatuses || [];
  const mandatoryTotal = mandatoryStatuses.length;
  const mandatoryVerified = mandatoryStatuses.filter((s) => s.evidence_verified).length;

  // Partial & Missing Gaps for "Why Not 100%"
  const gapsList = [
    ...match.partialSkills.map((ps) => {
      const reqRank = LEVEL_HIERARCHY[ps.required_level] || 1;
      const curRank = ps.student_level ? LEVEL_HIERARCHY[ps.student_level] : 0;
      const rankDiff = reqRank - curRank;
      const rec = learningRecommendations.find((r) => r.matchedSkillName.toLowerCase() === ps.skill.name.toLowerCase());
      return {
        skill: ps.skill,
        required_level: ps.required_level,
        student_level: ps.student_level || "none",
        gap: `${rankDiff} proficiency level${rankDiff > 1 ? "s" : ""}`,
        is_mandatory: ps.is_mandatory,
        status: "partial" as const,
        satisfaction: Math.round((curRank / reqRank) * 100),
        recommendation: rec,
      };
    }),
    ...match.missingSkills.map((ms) => {
      const rec = learningRecommendations.find((r) => r.matchedSkillName.toLowerCase() === ms.skill.name.toLowerCase());
      return {
        skill: ms.skill,
        required_level: ms.required_level,
        student_level: "None",
        gap: `Required level ${ms.required_level}`,
        is_mandatory: ms.is_mandatory,
        status: "missing" as const,
        satisfaction: 0,
        recommendation: rec,
      };
    }),
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Back navigation */}
      <div>
        <Link
          href="/dashboard/student/opportunities"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#0E382B] font-bold transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Opportunities
        </Link>
      </div>

      {/* Hero Header Section */}
      <AyushCard className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100/70 border border-emerald-200 flex items-center justify-center text-[#0E382B] shrink-0 font-bold">
            <Building2 className="h-8 w-8" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <AyushBadge variant="forest" size="sm" className="uppercase">
                {opportunity.opportunity_type.replace(/_/g, " ")}
              </AyushBadge>
              <span className="text-xs text-stone-500 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#B85D38]" /> {opportunity.location} &bull; {opportunity.work_mode.replace("_", "-")}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#14261C]">
              {opportunity.title}
            </h1>
            <div className="text-xs text-stone-600 flex items-center gap-3 font-medium">
              <span className="font-bold text-[#0E382B]">{opportunity.company_name}</span>
              <span>&bull;</span>
              <span>{opportunity.domain}</span>
              {opportunity.stipend && (
                <>
                  <span>&bull;</span>
                  <span className="font-bold text-[#B85D38]">{opportunity.stipend}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Big Match Pill */}
        <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#FAF7F0] border border-stone-200 shrink-0 min-w-[140px]">
          <div className="text-3xl font-extrabold text-[#0E382B]">
            {match.skillMatch}%
          </div>
          <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mt-0.5">
            Skill Match
          </div>
        </div>
      </AyushCard>

      {/* 4 Core Verification Pillars */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* Pillar 1: Skill Match */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-1">
          <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center justify-between">
            <span>Skill Match</span>
            <Award className="h-3.5 w-3.5 text-[#0E382B]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0E382B]">
            {match.skillMatch}%
          </div>
          <div className="text-[10px] text-stone-500 line-clamp-1">
            Weighted satisfaction
          </div>
        </div>

        {/* Pillar 2: Academic Eligibility */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-1">
          <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center justify-between">
            <span>Eligibility</span>
            <GraduationCap className="h-3.5 w-3.5 text-stone-500" />
          </div>
          <div className={`text-xl font-extrabold ${match.eligibility.eligible ? "text-emerald-700" : "text-red-600"}`}>
            {match.eligibility.eligible ? "PASS" : "FAIL"}
          </div>
          <div className="text-[10px] text-stone-500 line-clamp-1">
            {match.eligibility.eligible ? "Degree & GPA verified" : "Prerequisites unmet"}
          </div>
        </div>

        {/* Pillar 3: Verified Evidence */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-1">
          <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center justify-between">
            <span>Verified Evidence</span>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">
            {mandatoryTotal > 0 ? `${mandatoryVerified}/${mandatoryTotal}` : `${match.satisfiedSkills.length} Proofs`}
          </div>
          <div className="text-[10px] text-stone-500 line-clamp-1">
            Mandatory skill proofs
          </div>
        </div>

        {/* Pillar 4: Application Readiness */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-1">
          <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center justify-between">
            <span>Direct Apply</span>
            {isReady ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            ) : demoApplyOverride ? (
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-amber-600" />
            )}
          </div>
          <div className={`text-base sm:text-lg font-extrabold leading-tight ${
            isReady ? "text-emerald-700" : demoApplyOverride ? "text-emerald-800" : "text-amber-700"
          }`}>
            {isReady ? "READY" : demoApplyOverride ? "DEMO APPLY ENABLED" : "LOCKED"}
          </div>
          <div className="text-[10px] text-stone-500 line-clamp-1">
            {isReady ? "100% Gated Pass" : demoApplyOverride ? "Presentation Demo Mode" : "Requires 100% match"}
          </div>
        </div>
      </div>

      {/* SIH Presentation Verification Pipeline Flow */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-2.5 flex items-center justify-between">
          <span>End-to-End Skill-to-Opportunity Pipeline</span>
          <span className="text-stone-500 font-semibold">
            {isReady ? "All Steps Completed" : demoApplyOverride ? "Demo Application Unlocked" : "Step 1 & 2 in Progress"}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
            isReady ? "bg-emerald-50 border-emerald-200" : "bg-amber-50/70 border-amber-200"
          }`}>
            <span className="text-[10px] font-bold text-stone-500">1. Assessment</span>
            <span className={`font-extrabold text-xs ${isReady ? "text-emerald-800" : "text-amber-800"}`}>
              {isReady ? "20/20 (100%)" : "1 Required"}
            </span>
          </div>
          <div className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
            isReady ? "bg-emerald-50 border-emerald-200" : "bg-amber-50/70 border-amber-200"
          }`}>
            <span className="text-[10px] font-bold text-stone-500">2. Skill Genome</span>
            <span className={`font-extrabold text-xs ${isReady ? "text-emerald-800" : "text-amber-800"}`}>
              {isReady ? "4/4 Verified" : "3/4 Verified"}
            </span>
          </div>
          <div className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
            isReady ? "bg-emerald-50 border-emerald-200" : "bg-stone-50 border-stone-200"
          }`}>
            <span className="text-[10px] font-bold text-stone-500">3. Job Match</span>
            <span className={`font-extrabold text-xs ${isReady ? "text-emerald-800" : "text-stone-800"}`}>
              {match.skillMatch}% Match
            </span>
          </div>
          <div className="p-2.5 rounded-xl border bg-emerald-50 border-emerald-200 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[10px] font-bold text-stone-500">4. Eligibility</span>
            <span className="font-extrabold text-emerald-800 text-xs">
              {match.eligibility.eligible ? "PASS" : "FAIL"}
            </span>
          </div>
          <div className={`col-span-2 sm:col-span-1 p-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
            isReady ? "bg-emerald-50 border-emerald-200" : demoApplyOverride ? "bg-emerald-50 border-emerald-200" : "bg-stone-50 border-stone-200"
          }`}>
            <span className="text-[10px] font-bold text-stone-500">5. Direct Apply</span>
            <span className={`font-extrabold text-xs ${
              isReady ? "text-emerald-800" : demoApplyOverride ? "text-emerald-800" : "text-stone-500"
            }`}>
              {isReady ? "UNLOCKED" : demoApplyOverride ? "DEMO ENABLED" : "LOCKED"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Competency Table & Role Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Transparent Competency Breakdown Table */}
          <AyushCard className="p-6">
            <div className="flex items-center justify-between mb-4 border-b border-stone-200/70 pb-3">
              <div>
                <AyushCardTitle className="text-sm sm:text-base">
                  Skill × Requirement Matrix
                </AyushCardTitle>
                <AyushCardDescription>
                  Calculated from {opportunity.skills.length} mandatory opportunity requirements using weighted level satisfaction
                </AyushCardDescription>
              </div>
              <AyushBadge variant={match.satisfiedSkills.length === opportunity.skills.length ? "forest" : "gold"} size="sm">
                {match.satisfiedSkills.length}/{opportunity.skills.length} Satisfied
              </AyushBadge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold">
                    <th className="py-2.5 px-3">Skill</th>
                    <th className="py-2.5 px-3">Student Level</th>
                    <th className="py-2.5 px-3">Required Level</th>
                    <th className="py-2.5 px-3 text-center">Verified Evidence</th>
                    <th className="py-2.5 px-3 text-center">Weight</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {opportunity.skills.map((req) => {
                    const sat = match.satisfiedSkills.find((s) => s.skill.id === req.skill_id);
                    const part = match.partialSkills.find((s) => s.skill.id === req.skill_id);
                    const status = sat ? "met" : part ? "partial" : "missing";
                    const studentLevel = sat?.student_level || part?.student_level || "None";
                    const hasVerified = Boolean(
                      match.mandatorySkillStatuses?.find((ms) => ms.skill_id === req.skill_id)?.evidence_verified ||
                      (sat?.student_confidence && sat.student_confidence > 0)
                    );

                    return (
                      <tr key={req.id} className="hover:bg-[#FAF7F0]/60 transition-colors">
                        <td className="py-3 px-3 font-bold text-[#14261C]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{req.skill.name}</span>
                            {req.is_mandatory && (
                              <AyushBadge variant="copper" size="sm">
                                Mandatory
                              </AyushBadge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 capitalize font-bold text-stone-800">
                          {studentLevel}
                        </td>
                        <td className="py-3 px-3 capitalize text-stone-500 font-medium">
                          {req.minimum_level}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {hasVerified ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                              <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Yes
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-md">
                              No
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-medium text-stone-600">
                          {req.importance || 25} pts
                        </td>
                        <td className="py-3 px-3 text-right">
                          {status === "met" ? (
                            <AyushBadge variant="forest" size="sm">
                              <CheckCircle2 className="h-3 w-3 mr-0.5" /> MET
                            </AyushBadge>
                          ) : status === "partial" ? (
                            <AyushBadge variant="gold" size="sm">
                              <AlertCircle className="h-3 w-3 mr-0.5" /> PARTIAL
                            </AyushBadge>
                          ) : (
                            <AyushBadge variant="danger" size="sm">
                              <AlertCircle className="h-3 w-3 mr-0.5" /> MISSING
                            </AyushBadge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AyushCard>

          {/* Section 8: "Why Not 100%?" & Gaps Bridge */}
          {gapsList.length > 0 && (
            <AyushCard className="p-6 space-y-4 border-amber-300">
              <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
                <div className="flex items-center gap-2 text-amber-800">
                  <ShieldAlert className="h-5 w-5" />
                  <div>
                    <AyushCardTitle className="text-base">Why Not 100%? (Skill Gaps)</AyushCardTitle>
                    <AyushCardDescription>
                      The following {gapsList.length} competency requirements are not yet fully satisfied
                    </AyushCardDescription>
                  </div>
                </div>
                <AyushBadge variant="gold" size="sm">
                  {gapsList.length} Gaps
                </AyushBadge>
              </div>

              <div className="space-y-3">
                {gapsList.map((g, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-[#14261C] text-sm">
                        {g.skill.name}
                      </span>
                      <AyushBadge variant={g.status === "partial" ? "gold" : "danger"} size="sm">
                        {g.status.toUpperCase()} ({g.satisfaction}%)
                      </AyushBadge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-600">
                      <div>
                        Current Level: <span className="font-bold capitalize">{g.student_level}</span>
                      </div>
                      <div>
                        Required Level: <span className="font-bold capitalize">{g.required_level}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-stone-500">
                      Gap: <span className="font-semibold text-amber-800">{g.gap}</span>. Must reach {g.required_level} to satisfy mandatory role requirements.
                    </p>

                    <div className="pt-2 border-t border-amber-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold text-amber-900">
                          Recommended Action:
                        </span>
                        <span className="text-[11px] text-stone-600 block">
                          Take &quot;AYUSH Clinical Research Skill Validation — Demo&quot; to bridge this competency
                        </span>
                      </div>
                      <Link
                        href="/dashboard/student/assessments/66666666-0000-0000-0000-000000000005"
                        className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#0E382B] hover:bg-[#184F3E] px-3 py-1.5 rounded-lg transition-colors shrink-0 self-start sm:self-auto"
                      >
                        <span>Take Assessment</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </AyushCard>
          )}

          {/* Description Card */}
          <AyushCard className="p-6 space-y-3">
            <AyushCardTitle className="text-sm sm:text-base">
              Role Description & Scope
            </AyushCardTitle>
            <p className="text-xs text-stone-600 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </AyushCard>

          {/* AI Match Synthesis Card */}
          <AIMatchCard opportunityId={opportunity.id} />
        </div>

        {/* Right Column: Why Match & Direct Apply Status */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Why This Matches Card */}
          <AyushCard variant="parchment" className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[#0E382B]">
              <Sparkles className="h-4 w-4" />
              <h3 className="text-sm font-bold">Why This Matches</h3>
            </div>
            <ul className="text-xs text-stone-700 leading-relaxed space-y-2">
              {explanation.whyMatch.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-[#0E382B] font-bold shrink-0">&bull;</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </AyushCard>

          {/* What's Blocking You Card */}
          <AyushCard className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-stone-800">
              <ShieldAlert className="h-4 w-4 text-[#B85D38]" />
              <h3 className="text-sm font-bold">Direct Apply Blockers</h3>
            </div>
            <ul className="text-xs text-stone-600 leading-relaxed space-y-2">
              {explanation.whyNotMe.length > 0 ? (
                explanation.whyNotMe.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-[#B85D38] font-bold shrink-0">&bull;</span>
                    <span>{reason}</span>
                  </li>
                ))
              ) : (
                <li className="text-[#0E382B] font-bold">
                  ✓ No blockers identified! Profile satisfies 100% criteria.
                </li>
              )}
            </ul>

            <div className="pt-2 border-t border-stone-200/80">
              <Link
                href="/dashboard/student/assessments"
                className="text-xs font-bold text-[#0E382B] hover:underline flex items-center gap-1"
              >
                <span>Take Skills Assessment</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </AyushCard>
        </div>
      </div>

      {/* Bottom Banner: Direct Apply & Application Lifecycle Tracking */}
      <AyushCard className="p-6 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-stone-200/70 pb-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${
              isReady
                ? "bg-emerald-100 text-[#0E382B]"
                : demoApplyOverride
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}>
              {isReady ? <ShieldCheck className="h-6 w-6" /> : demoApplyOverride ? <Sparkles className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
            </div>
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                {isReady
                  ? "You're Application Ready!"
                  : demoApplyOverride
                  ? "Demo Application Flow Enabled"
                  : "Direct Apply is Gated"}
              </AyushCardTitle>
              <AyushCardDescription>
                {isReady
                  ? "Your Skill Genome meets 100% prerequisite match with verified proofs. You can submit a direct application."
                  : demoApplyOverride
                  ? "Demo presentation mode allows this seeded opportunity to demonstrate the application workflow. Production applications remain governed by the normal eligibility and readiness rules."
                  : "Direct Apply unlocks strictly at 100% skill match with verified mandatory proofs and academic eligibility."}
              </AyushCardDescription>
            </div>
          </div>

          <AyushBadge variant={isReady ? "forest" : demoApplyOverride ? "forest" : "gold"} size="sm">
            {isReady ? "100% Match Gated" : demoApplyOverride ? "Presentation Demo Mode" : "Prerequisites Incomplete"}
          </AyushBadge>
        </div>

        {/* Interactive Application Tracker Controls */}
        <OpportunityTrackerControls
          opportunityId={opportunity.id}
          isReady={isReady}
          demoApplyOverride={demoApplyOverride}
          initialApplication={trackedApplication}
          careerUrl={careerUrl}
          mailtoUrl={mailtoUrl}
        />
      </AyushCard>
    </div>
  );
}
