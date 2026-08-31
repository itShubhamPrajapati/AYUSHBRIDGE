"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  MapPin,
  CheckCircle2,
  CircleDot,
  FileText,
  Save,
  Trash2,
  ExternalLink,
  Mail,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  updateApplicationStatusAction,
  updateStudentNotesAction,
  withdrawApplicationAction,
} from "@/lib/application/actions";
import {
  ALLOWED_APPLICATION_TRANSITIONS,
} from "@/lib/validation/application";
import type {
  StudentApplication,
  ApplicationStatus,
  OpportunityWithSkills,
  OpportunityMatchResult,
  ApplicationTimelineEvent,
} from "@/types/domain";

interface ApplicationDetailViewProps {
  initialApplication: StudentApplication;
  opportunity: OpportunityWithSkills;
  match?: OpportunityMatchResult;
  initialTimeline: ApplicationTimelineEvent[];
}

export function ApplicationDetailView({
  initialApplication,
  opportunity,
  initialTimeline,
}: ApplicationDetailViewProps) {
  const [app, setApp] = React.useState<StudentApplication>(initialApplication);
  const [notes, setNotes] = React.useState<string>(initialApplication.student_notes || "");
  const [isSavingNotes, setIsSavingNotes] = React.useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);
  const [isWithdrawing, setIsWithdrawing] = React.useState(false);
  const [feedbackMessage, setFeedbackMessage] = React.useState<{ text: string; type: "success" | "error" } | null>(null);

  const allowedNextStatuses = ALLOWED_APPLICATION_TRANSITIONS[app.status] || [];

  // Save Notes
  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setFeedbackMessage(null);
    try {
      const res = await updateStudentNotesAction({
        applicationId: app.id,
        studentNotes: notes,
      });
      if (res.success && res.application) {
        setApp(res.application);
        setFeedbackMessage({ text: "Notes saved successfully.", type: "success" });
      } else {
        setFeedbackMessage({ text: res.error || "Failed to save notes.", type: "error" });
      }
    } catch {
      setFeedbackMessage({ text: "Error saving notes.", type: "error" });
    } finally {
      setIsSavingNotes(false);
    }
  };

  // Update Status
  const handleStatusTransition = async (newStatus: ApplicationStatus) => {
    setIsUpdatingStatus(true);
    setFeedbackMessage(null);
    try {
      const res = await updateApplicationStatusAction({
        applicationId: app.id,
        newStatus,
        studentNotes: notes,
      });
      if (res.success && res.application) {
        setApp(res.application);
        setFeedbackMessage({ text: `Status updated to "${newStatus}".`, type: "success" });
      } else {
        setFeedbackMessage({ text: res.error || "Failed to update status.", type: "error" });
      }
    } catch {
      setFeedbackMessage({ text: "Error updating status.", type: "error" });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Withdraw
  const handleWithdraw = async () => {
    if (!confirm("Are you sure you want to withdraw tracking for this application?")) return;
    setIsWithdrawing(true);
    setFeedbackMessage(null);
    try {
      const res = await withdrawApplicationAction(app.id);
      if (res.success && res.application) {
        setApp(res.application);
        setFeedbackMessage({ text: "Application marked as withdrawn.", type: "success" });
      } else {
        setFeedbackMessage({ text: res.error || "Failed to withdraw.", type: "error" });
      }
    } catch {
      setFeedbackMessage({ text: "Error withdrawing application.", type: "error" });
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/student/applications"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Applications
        </Link>
      </div>

      {/* Header Banner */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
              {opportunity.opportunity_type.replace(/_/g, " ")}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" /> {opportunity.location} &bull; {opportunity.work_mode.replace("_", "-")}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {opportunity.title}
          </h1>

          <div className="text-xs text-slate-600 flex items-center gap-2 font-medium">
            <Building2 className="h-4 w-4 text-emerald-700" />
            <span>{opportunity.company_name}</span>
            <span>&bull;</span>
            <span>{opportunity.domain}</span>
          </div>
        </div>

        {/* Status Badge & Match */}
        <div className="flex flex-col items-start md:items-end gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[200px]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Tracking Status
          </div>
          <Badge
            variant="outline"
            className={`text-xs font-bold capitalize px-3 py-1 ${
              app.status === "applied"
                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                : app.status === "interview" || app.status === "shortlisted" || app.status === "screening"
                ? "bg-blue-100 text-blue-800 border-blue-300"
                : app.status === "selected" || app.status === "completed"
                ? "bg-purple-100 text-purple-800 border-purple-300"
                : app.status === "initiated"
                ? "bg-amber-100 text-amber-800 border-amber-300"
                : app.status === "rejected"
                ? "bg-red-100 text-red-800 border-red-300"
                : "bg-slate-100 text-slate-700 border-slate-300"
            }`}
          >
            {app.status}
          </Badge>
          <div className="text-[11px] text-slate-500">
            {app.applied_at
              ? `Applied: ${new Date(app.applied_at).toLocaleDateString()}`
              : `Created: ${new Date(app.created_at).toLocaleDateString()}`}
          </div>
        </div>
      </section>

      {feedbackMessage && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedbackMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedbackMessage.text}
        </div>
      )}

      {/* Main Grid: Left 2 Cols (Lifecycle & Timeline) vs Right 1 Col (Details & Route) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Lifecycle Manager & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Lifecycle Transition Manager */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Update Tracking Status
                </h3>
                <p className="text-xs text-slate-500">
                  Advance your personal milestone as hiring progresses
                </p>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">
                Student Organization
              </span>
            </div>

            {allowedNextStatuses.length === 0 ? (
              <p className="text-xs text-slate-500">
                This application is in terminal state ({app.status}). No further transitions allowed.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allowedNextStatuses.map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant="outline"
                    disabled={isUpdatingStatus}
                    onClick={() => handleStatusTransition(st)}
                    className="text-xs capitalize font-semibold h-8 px-3 hover:bg-emerald-50 hover:border-emerald-300"
                  >
                    <span>Mark as {st}</span>
                  </Button>
                ))}
              </div>
            )}

            {/* Student Personal Notes */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-emerald-700" />
                <span>Personal Application Notes & Interview Details</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add contact names, interview dates, preparation notes, or follow-up timelines..."
                rows={3}
                className="w-full text-xs p-3 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 text-slate-900"
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={isSavingNotes}
                  className="text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold h-8 gap-1 shadow-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isSavingNotes ? "Saving..." : "Save Notes"}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Truthful Application Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Application Lifecycle Timeline
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Verified timeline tracking from initial route launch to placement selection
            </p>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {initialTimeline.map((item, idx) => {
                return (
                  <div key={idx} className="relative group">
                    {/* Circle Indicator */}
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center ${
                        item.isCurrent
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                          : item.isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <CircleDot className="h-3 w-3" />
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-xs font-bold ${
                            item.isCurrent
                              ? "text-emerald-700 font-extrabold"
                              : item.isCompleted
                              ? "text-slate-900"
                              : "text-slate-400"
                          }`}
                        >
                          {item.title}
                        </h4>
                        {item.timestamp && (
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Opportunity Snapshot & Route Details */}
        <div className="space-y-6">
          {/* Opportunity Snapshot */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Opportunity Details
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Duration</span>
                <span className="font-semibold text-slate-800">{opportunity.duration}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Work Mode</span>
                <span className="font-semibold capitalize text-slate-800">{opportunity.work_mode.replace("_", "-")}</span>
              </div>
              {opportunity.stipend && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Stipend</span>
                  <span className="font-bold text-emerald-700">{opportunity.stipend}</span>
                </div>
              )}
            </div>

            <Link href={`/dashboard/student/opportunities/${opportunity.id}`} className="block">
              <Button variant="outline" size="sm" className="w-full text-xs font-semibold gap-1">
                <span>View Full Opportunity</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Application Route Snapshot */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Application Route Snapshot
            </h3>

            <div className="text-xs space-y-2">
              <div className="text-slate-600">
                <span className="font-semibold text-slate-800">Route Type: </span>
                <span className="capitalize">{app.source_route || "Direct Apply"}</span>
              </div>

              {app.application_email_snapshot && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600 break-all">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{app.application_email_snapshot}</span>
                </div>
              )}

              {app.application_url_snapshot && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600 break-all">
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{app.application_url_snapshot}</span>
                </div>
              )}
            </div>
          </div>

          {/* Withdraw Application */}
          {app.status !== "withdrawn" && app.status !== "rejected" && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50/40 space-y-2">
              <h4 className="text-xs font-bold text-red-800 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Withdraw Application</span>
              </h4>
              <p className="text-[11px] text-red-700/80">
                Marking as withdrawn preserves your audit trail while indicating you are no longer pursuing this placement.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleWithdraw}
                disabled={isWithdrawing}
                className="w-full text-xs font-semibold text-red-700 border-red-300 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                <span>{isWithdrawing ? "Withdrawing..." : "Withdraw from Tracking"}</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
