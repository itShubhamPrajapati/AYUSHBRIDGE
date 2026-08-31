"use client";

import * as React from "react";
import {
  CheckCircle2,
  XCircle,
  FileCheck2,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  reviewFacultyApplicationAction,
  recordCollaborationParticipationAction,
} from "@/lib/collaboration/actions";
import type {
  FacultyCollaborationApplication,
  CollaborationParticipation,
  Profile,
} from "@/types/domain";

interface ApplicantReviewControlsProps {
  application: FacultyCollaborationApplication & {
    faculty: Partial<Profile>;
    participation?: CollaborationParticipation | null;
  };
}

export function ApplicantReviewControls({ application }: ApplicantReviewControlsProps) {
  const [status, setStatus] = React.useState(application.status);
  const [participation, setParticipation] = React.useState(application.participation || null);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Participation Outcome dialog/form state
  const [isRecordingOutcome, setIsRecordingOutcome] = React.useState(false);
  const [outcomeText, setOutcomeText] = React.useState(participation?.outcome || "");
  const [outcomeRef, setOutcomeRef] = React.useState(participation?.outcome_reference || "");

  const handleReview = async (nextStatus: "under_review" | "shortlisted" | "accepted" | "rejected") => {
    setIsUpdating(true);
    setError(null);

    try {
      const res = await reviewFacultyApplicationAction({
        application_id: application.id,
        status: nextStatus,
      });

      if (res.success && res.application) {
        setStatus(res.application.status);
        if (res.participation) {
          setParticipation(res.participation);
        }
      } else {
        setError(res.error || "Failed to update review status.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setError(null);

    try {
      const res = await recordCollaborationParticipationAction({
        application_id: application.id,
        participation_status: "completed",
        outcome: outcomeText,
        outcome_reference: outcomeRef || `OUTCOME-AYUSH-${Date.now().toString().slice(-6)}`,
      });

      if (res.success && res.participation) {
        setParticipation(res.participation);
        setStatus("completed");
        setIsRecordingOutcome(false);
      } else {
        setError(res.error || "Failed to record outcome.");
      }
    } catch {
      setError("An unexpected error occurred while recording outcome.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900">
            {application.faculty.full_name || "Faculty Applicant"}
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {application.specialization || "AYUSH Academician"} &bull; {application.experience_years || 0} Years Exp.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">Status:</span>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-bold capitalize border ${
              status === "accepted" || status === "completed"
                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                : status === "under_review" || status === "shortlisted"
                ? "bg-blue-100 text-blue-800 border-blue-300"
                : status === "rejected"
                ? "bg-red-100 text-red-800 border-red-300"
                : "bg-amber-100 text-amber-800 border-amber-300"
            }`}
          >
            {status.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      {application.cover_note && (
        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
          &quot;{application.cover_note}&quot;
        </p>
      )}

      {error && <div className="text-xs text-red-600">{error}</div>}

      {/* Organizer Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
        {status === "applied" && (
          <Button
            size="sm"
            variant="outline"
            disabled={isUpdating}
            onClick={() => handleReview("under_review")}
            className="text-xs h-7 px-3 text-blue-700 hover:bg-blue-50 border-blue-200"
          >
            <span>Move to Under Review</span>
          </Button>
        )}

        {(status === "applied" || status === "under_review") && (
          <Button
            size="sm"
            variant="outline"
            disabled={isUpdating}
            onClick={() => handleReview("shortlisted")}
            className="text-xs h-7 px-3 text-indigo-700 hover:bg-indigo-50 border-indigo-200"
          >
            <span>Shortlist Faculty</span>
          </Button>
        )}

        {(status === "applied" || status === "under_review" || status === "shortlisted") && (
          <>
            <Button
              size="sm"
              disabled={isUpdating}
              onClick={() => handleReview("accepted")}
              className="text-xs h-7 px-3 bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold gap-1"
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Accept Faculty</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isUpdating}
              onClick={() => handleReview("rejected")}
              className="text-xs h-7 px-3 text-red-600 hover:bg-red-50 border-red-200 gap-1"
            >
              <XCircle className="h-3 w-3" />
              <span>Reject</span>
            </Button>
          </>
        )}

        {status === "accepted" && (
          <Button
            size="sm"
            onClick={() => setIsRecordingOutcome(!isRecordingOutcome)}
            className="text-xs h-7 px-3 bg-purple-700 hover:bg-purple-800 text-white font-bold gap-1"
          >
            <FileCheck2 className="h-3 w-3" />
            <span>{isRecordingOutcome ? "Cancel" : "Record Participation Outcome"}</span>
          </Button>
        )}

        {status === "completed" && participation?.outcome && (
          <div className="w-full text-xs p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-900">
            <div className="flex items-center gap-1 font-bold mb-1">
              <Award className="h-3.5 w-3.5 text-purple-600" />
              <span>Completed Outcome:</span>
            </div>
            <p className="italic">{participation.outcome}</p>
            {participation.outcome_reference && (
              <span className="text-[10px] text-purple-600 font-mono block mt-1">
                Ref: {participation.outcome_reference}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Outcome Recording Form */}
      {isRecordingOutcome && (
        <form onSubmit={handleSaveOutcome} className="p-3 bg-purple-50/50 rounded-lg border border-purple-200 space-y-2.5 mt-2">
          <h5 className="text-xs font-bold text-purple-900">
            Record Official Collaboration Outcome
          </h5>

          <textarea
            required
            rows={2}
            value={outcomeText}
            onChange={(e) => setOutcomeText(e.target.value)}
            placeholder="Describe collaborative research output, publications, syllabus modernization, or clinical protocols delivered..."
            className="w-full text-xs p-2 rounded border border-purple-200 bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
          />

          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={outcomeRef}
              onChange={(e) => setOutcomeRef(e.target.value)}
              placeholder="Publication / Grant / Outcome Reference ID (Optional)"
              className="text-xs p-1.5 rounded border border-purple-200 bg-white flex-1"
            />
            <Button
              type="submit"
              disabled={isUpdating}
              className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold h-8 px-4"
            >
              <span>Save & Complete</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
