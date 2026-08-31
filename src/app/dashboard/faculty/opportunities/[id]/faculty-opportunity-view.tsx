"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  Users,
  Send,
  XCircle,
  FileCheck2,
  Briefcase,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  applyFacultyCollaborationAction,
  withdrawFacultyCollaborationAction,
} from "@/lib/collaboration/actions";
import type {
  CollaborationOpportunityWithSkills,
  FacultyCollaborationApplication,
  CollaborationParticipation,
  FacultyEligibilityResult,
} from "@/types/domain";

interface FacultyOpportunityViewProps {
  opportunity: CollaborationOpportunityWithSkills;
  initialApplication?: FacultyCollaborationApplication | null;
  initialParticipation?: CollaborationParticipation | null;
  eligibility?: FacultyEligibilityResult;
}

export function FacultyOpportunityView({
  opportunity,
  initialApplication,
  initialParticipation,
  eligibility,
}: FacultyOpportunityViewProps) {
  const [application, setApplication] = React.useState<FacultyCollaborationApplication | null>(
    initialApplication || null
  );
  const [participation] = React.useState<CollaborationParticipation | null>(
    initialParticipation || null
  );
  const [isApplying, setIsApplying] = React.useState(false);
  const [isWithdrawing, setIsWithdrawing] = React.useState(false);
  const [coverNote, setCoverNote] = React.useState(initialApplication?.cover_note || "");
  const [experienceYears, setExperienceYears] = React.useState<number>(
    initialApplication?.experience_years || 5
  );
  const [specialization, setSpecialization] = React.useState(
    initialApplication?.specialization || ""
  );
  const [feedback, setFeedback] = React.useState<{ text: string; type: "success" | "error" } | null>(
    null
  );

  const isEligible = eligibility?.isEligible ?? true;

  // Handle Application Submission
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsApplying(true);
    setFeedback(null);

    try {
      const res = await applyFacultyCollaborationAction({
        opportunity_id: opportunity.id,
        cover_note: coverNote,
        experience_years: experienceYears,
        specialization,
      });

      if (res.success && res.application) {
        setApplication(res.application);
        setFeedback({
          text: "Application submitted successfully! The organizing committee will review your profile.",
          type: "success",
        });
      } else {
        setFeedback({
          text: res.error || "Failed to submit application.",
          type: "error",
        });
      }
    } catch {
      setFeedback({ text: "An unexpected error occurred while applying.", type: "error" });
    } finally {
      setIsApplying(false);
    }
  };

  // Handle Withdrawal
  const handleWithdraw = async () => {
    if (!application) return;
    if (!confirm("Are you sure you want to withdraw your expression of interest?")) return;

    setIsWithdrawing(true);
    setFeedback(null);

    try {
      const res = await withdrawFacultyCollaborationAction({
        application_id: application.id,
      });

      if (res.success && res.application) {
        setApplication(res.application);
        setFeedback({
          text: "Application has been withdrawn.",
          type: "success",
        });
      } else {
        setFeedback({
          text: res.error || "Failed to withdraw application.",
          type: "error",
        });
      }
    } catch {
      setFeedback({ text: "An unexpected error occurred while withdrawing.", type: "error" });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const canWithdraw =
    application &&
    (application.status === "applied" ||
      application.status === "interested" ||
      application.status === "under_review");

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/faculty/opportunities"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Collaboration Catalog
        </Link>
      </div>

      {/* Hero Header Card */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
              {opportunity.collaboration_type.replace(/_/g, " ")}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> {opportunity.duration} &bull;{" "}
              {opportunity.delivery_mode.replace("_", "-")}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-400" /> Capacity: {opportunity.capacity} Faculty
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {opportunity.title}
          </h1>

          <div className="text-xs text-slate-600 flex items-center gap-2 font-medium">
            <Building2 className="h-4 w-4 text-emerald-600" />
            <span>{opportunity.organization_name}</span>
            <span>&bull;</span>
            <span>{opportunity.domain}</span>
          </div>
        </div>

        {/* Application Status Pill */}
        {application && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[200px] text-right">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              My Application Status
            </div>
            <Badge
              variant="outline"
              className={`text-xs px-3 py-1 font-bold capitalize ${
                application.status === "accepted" || application.status === "completed"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : application.status === "under_review" || application.status === "shortlisted"
                  ? "bg-blue-100 text-blue-800 border-blue-300"
                  : application.status === "rejected"
                  ? "bg-red-100 text-red-800 border-red-300"
                  : "bg-amber-100 text-amber-800 border-amber-300"
              }`}
            >
              {application.status.replace(/_/g, " ")}
            </Badge>
            <div className="text-[11px] text-slate-400 mt-2 font-medium">
              Applied: {new Date(application.applied_at).toLocaleDateString()}
            </div>
          </div>
        )}
      </section>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description, Eligibility, Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* Eligibility Breakdown */}
          {eligibility && (
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                isEligible
                  ? "bg-emerald-50/50 border-emerald-200"
                  : "bg-amber-50/50 border-amber-200"
              }`}
            >
              <div className="flex items-center gap-2">
                {isEligible ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                )}
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  {isEligible ? "Faculty Eligibility Verified" : "Eligibility Considerations"}
                </h3>
              </div>

              <div className="space-y-1.5 text-xs">
                {eligibility.reasons.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-700">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </div>
                ))}
                {eligibility.blockers.map((b, i) => (
                  <div key={i} className="flex items-start gap-2 text-red-700">
                    <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Collaboration Scope & Program Overview
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </div>

          {/* Targeted Competencies */}
          {opportunity.skills && opportunity.skills.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Mapped Canonical AYUSH Competencies
              </h3>

              <div className="space-y-2.5">
                {opportunity.skills.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <Award className="h-4 w-4 text-emerald-600" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {s.skill?.name || "AYUSH Competency"}
                        </h4>
                        <span className="text-[10px] text-slate-400 capitalize">
                          Domain: {s.skill?.category_id || "Clinical / Pharmacology"}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 capitalize">
                      {s.minimum_level} Proficiency
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Participation Outcome if recorded */}
          {participation && (
            <div className="bg-purple-50/50 border border-purple-200 rounded-xl p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-purple-600" />
                <h3 className="text-sm font-bold text-purple-900">
                  Collaboration Participation & Outcome
                </h3>
              </div>

              <div className="space-y-2 text-xs text-purple-950">
                <div>
                  <span className="font-semibold">Participation Status: </span>
                  <span className="capitalize font-bold">{participation.participation_status}</span>
                </div>
                {participation.outcome && (
                  <div>
                    <span className="font-semibold">Recorded Outcome: </span>
                    <p className="mt-1 p-3 rounded-lg bg-white border border-purple-200 text-slate-800">
                      {participation.outcome}
                    </p>
                  </div>
                )}
                {participation.outcome_reference && (
                  <div className="text-[11px] text-purple-700 font-mono">
                    Ref: {participation.outcome_reference}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Column: Application Action Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {application ? "Application Status" : "Submit Expression of Interest"}
            </h3>

            {!application || application.status === "withdrawn" ? (
              <form onSubmit={handleApply} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Years of Academic Experience
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Specialization / Research Interests
                  </label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Kayachikitsa, Clinical Trial Protocol Design"
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Cover Note & Objectives *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Briefly state your academic objectives, research alignment, and expected deliverables..."
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-[#0E382B]"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isApplying || !isEligible}
                  className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-10 shadow-xs gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isApplying ? "Submitting..." : "Apply / Express Interest"}</span>
                </Button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status</span>
                    <span className="font-bold capitalize text-slate-900">
                      {application.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Applied On</span>
                    <span className="font-semibold">
                      {new Date(application.applied_at).toLocaleDateString()}
                    </span>
                  </div>
                  {application.specialization && (
                    <div className="pt-1 text-[11px] text-slate-600">
                      Specialization: {application.specialization}
                    </div>
                  )}
                </div>

                {canWithdraw && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleWithdraw}
                    disabled={isWithdrawing}
                    className="w-full text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 h-9"
                  >
                    <span>{isWithdrawing ? "Withdrawing..." : "Withdraw Application"}</span>
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Truthful Information Banner */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex items-start gap-3">
            <Briefcase className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-900">Official Process: </span>
              Application submissions are delivered directly to the organizing industry or academic institution committee for review.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
