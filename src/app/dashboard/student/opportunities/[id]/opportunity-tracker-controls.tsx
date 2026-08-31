"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  saveOpportunityAction,
  initiateApplicationAction,
  markAsAppliedAction,
} from "@/lib/application/actions";
import type { StudentApplication } from "@/types/domain";

interface OpportunityTrackerControlsProps {
  opportunityId: string;
  isReady: boolean;
  demoApplyOverride?: boolean;
  initialApplication: StudentApplication | null;
  careerUrl: string | null;
  mailtoUrl: string | null;
}

export function OpportunityTrackerControls({
  opportunityId,
  isReady,
  demoApplyOverride,
  initialApplication,
  mailtoUrl,
}: OpportunityTrackerControlsProps) {
  const [app, setApp] = React.useState<StudentApplication | null>(initialApplication);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isInitiating, setIsInitiating] = React.useState(false);
  const [isMarkingApplied, setIsMarkingApplied] = React.useState(false);
  const [showConfirmPrompt, setShowConfirmPrompt] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Handle Save
  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const res = await saveOpportunityAction(opportunityId);
      if (res.success && res.application) {
        setApp(res.application);
      } else {
        setErrorMessage(res.error || "Failed to save opportunity.");
      }
    } catch {
      setErrorMessage("An unexpected error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Direct Apply Initiation
  const handleInitiate = async () => {
    setIsInitiating(true);
    setErrorMessage(null);
    try {
      const res = await initiateApplicationAction(opportunityId);
      if (res.success && res.targetUrl) {
        if (res.application) {
          setApp(res.application);
        }
        setShowConfirmPrompt(true);

        // Open route
        if (res.routeType === "email") {
          window.location.href = res.targetUrl;
        } else {
          window.open(res.targetUrl, "_blank", "noopener,noreferrer");
        }
      } else {
        setErrorMessage(res.error || "Prerequisites incomplete for Direct Apply.");
      }
    } catch {
      setErrorMessage("Failed to initiate application route.");
    } finally {
      setIsInitiating(false);
    }
  };

  // Handle Mark as Applied
  const handleMarkApplied = async () => {
    setIsMarkingApplied(true);
    setErrorMessage(null);
    try {
      const res = await markAsAppliedAction({
        opportunityId,
        applicationId: app?.id,
      });
      if (res.success && res.application) {
        setApp(res.application);
        setShowConfirmPrompt(false);
      } else {
        setErrorMessage(res.error || "Failed to mark as applied.");
      }
    } catch {
      setErrorMessage("An error occurred while confirming submission.");
    } finally {
      setIsMarkingApplied(false);
    }
  };

  const isAppliedOrBeyond =
    app &&
    app.status !== "saved" &&
    app.status !== "initiated" &&
    app.status !== "withdrawn";

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
          {errorMessage}
        </div>
      )}

      {/* Confirmation prompt when application route was opened */}
      {showConfirmPrompt && (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-3">
          <div className="flex items-start gap-2.5">
            <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-900">
                Application Route Launched
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Did you complete and submit your application on the external email client or career portal?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button
              size="sm"
              onClick={handleMarkApplied}
              disabled={isMarkingApplied}
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold h-8 px-3.5 shadow-xs gap-1"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isMarkingApplied ? "Recording..." : "Yes, Mark as Applied"}</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowConfirmPrompt(false)}
              className="text-xs h-8 px-3"
            >
              Not Yet (Keep Initiated)
            </Button>
          </div>
        </div>
      )}

      {/* Application Status Pill Banner if already tracked */}
      {app && (
        <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Tracking Status:</span>
            <Badge
              variant="outline"
              className={`text-xs capitalize font-bold px-2.5 py-0.5 ${
                app.status === "applied"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : app.status === "interview" || app.status === "shortlisted" || app.status === "screening"
                  ? "bg-blue-50 text-blue-800 border-blue-300"
                  : app.status === "selected" || app.status === "completed"
                  ? "bg-purple-50 text-purple-800 border-purple-300"
                  : app.status === "initiated"
                  ? "bg-amber-50 text-amber-800 border-amber-300"
                  : "bg-slate-100 text-slate-700 border-slate-300"
              }`}
            >
              {app.status}
            </Badge>
            {app.applied_at && (
              <span className="text-[11px] text-slate-400">
                &bull; Applied on {new Date(app.applied_at).toLocaleDateString()}
              </span>
            )}
          </div>

          <Link href={`/dashboard/student/applications/${app.id}`}>
            <span className="text-emerald-700 font-semibold text-xs hover:underline flex items-center gap-1">
              <span>View Tracking Timeline</span>
              <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
      )}

      {/* Action Buttons Row */}
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        {/* Save button */}
        {!app && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="w-full sm:w-auto text-xs font-semibold h-10 px-4 gap-1.5"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{isSaving ? "Saving..." : "Save for Tracking"}</span>
          </Button>
        )}

        {/* Direct Apply or Locked status */}
        {isReady ? (
          <Button
            size="sm"
            onClick={handleInitiate}
            disabled={isInitiating}
            className="w-full sm:w-auto bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold text-xs h-10 px-6 shadow-xs gap-1.5"
          >
            <span>{isAppliedOrBeyond ? "Re-Launch Direct Apply" : "Direct Apply"}</span>
            {mailtoUrl ? <Mail className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
          </Button>
        ) : demoApplyOverride ? (
          <Button
            size="sm"
            onClick={handleInitiate}
            disabled={isInitiating}
            className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs h-10 px-6 shadow-xs gap-1.5"
          >
            <span>{isAppliedOrBeyond ? "Re-Launch Demo Application" : "Apply Now — Demo"}</span>
            {mailtoUrl ? <Mail className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
          </Button>
        ) : (
          <Button
            size="sm"
            disabled
            className="w-full sm:w-auto text-xs font-semibold h-10 px-6 opacity-60 cursor-not-allowed bg-slate-200 text-slate-600 gap-1.5"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Direct Apply Locked</span>
          </Button>
        )}

        {/* Option to mark as applied manually if initiated */}
        {app?.status === "initiated" && !showConfirmPrompt && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowConfirmPrompt(true)}
            className="w-full sm:w-auto text-xs font-semibold h-10 px-4 border-amber-300 text-amber-800 hover:bg-amber-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            <span>Confirm Applied</span>
          </Button>
        )}
      </div>
    </div>
  );
}
