"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Clock,
  Award,
  Sparkles,
  CheckCircle2,
  BookOpen,
  ExternalLink,
  ShieldCheck,
  Save,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  enrollInProgramAction,
  updateEnrollmentProgressAction,
  completeEnrollmentAction,
  completeDemoLearningProgramAction,
  requestEvidenceVerificationAction,
} from "@/lib/learning/actions";
import type {
  LearningProgramWithSkills,
  LearningEnrollment,
  ProgramRelevanceResult,
} from "@/types/domain";

interface ProgramDetailViewProps {
  program: LearningProgramWithSkills;
  relevance?: ProgramRelevanceResult;
  initialEnrollment?: LearningEnrollment | null;
}

export function ProgramDetailView({
  program,
  relevance,
  initialEnrollment,
}: ProgramDetailViewProps) {
  const [enrollment, setEnrollment] = React.useState<LearningEnrollment | null>(
    initialEnrollment || null
  );
  const [isEnrolling, setIsEnrolling] = React.useState(false);
  const [isUpdatingProgress, setIsUpdatingProgress] = React.useState(false);
  const [isCompleting, setIsCompleting] = React.useState(false);
  const [isRequestingVerification, setIsRequestingVerification] = React.useState(false);
  const [progressValue, setProgressValue] = React.useState<number>(
    initialEnrollment?.progress_percent || 0
  );
  const [studentNotes, setStudentNotes] = React.useState<string>(
    initialEnrollment?.student_notes || ""
  );
  const [feedback, setFeedback] = React.useState<{ text: string; type: "success" | "error" } | null>(null);

  const isDemoProgram = Boolean(
    program.is_demo ||
    program.id.startsWith("88888888-") ||
    program.title.includes("Systematic Literature Review") ||
    program.title.includes("Demo")
  );

  // Handle Enrollment
  const handleEnroll = async () => {
    setIsEnrolling(true);
    setFeedback(null);
    try {
      const res = await enrollInProgramAction({
        program_id: program.id,
        student_notes: studentNotes,
      });
      if (res.success && res.enrollment) {
        setEnrollment(res.enrollment);
        setFeedback({ text: "Successfully enrolled in program!", type: "success" });
      } else {
        setFeedback({ text: res.error || "Failed to enroll.", type: "error" });
      }
    } catch {
      setFeedback({ text: "An error occurred during enrollment.", type: "error" });
    } finally {
      setIsEnrolling(false);
    }
  };

  // Handle Progress Update
  const handleUpdateProgress = async (percent: number) => {
    if (!enrollment) return;
    setIsUpdatingProgress(true);
    setFeedback(null);
    try {
      const res = await updateEnrollmentProgressAction({
        enrollment_id: enrollment.id,
        progress_percent: percent,
        student_notes: studentNotes,
      });
      if (res.success && res.enrollment) {
        setEnrollment(res.enrollment);
        setProgressValue(res.enrollment.progress_percent);
        setFeedback({ text: `Progress updated to ${percent}%.`, type: "success" });
      } else {
        setFeedback({ text: res.error || "Failed to update progress.", type: "error" });
      }
    } catch {
      setFeedback({ text: "Error updating progress.", type: "error" });
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  // Handle Completion
  const handleComplete = async () => {
    if (!enrollment) return;
    setIsCompleting(true);
    setFeedback(null);
    try {
      const res = await completeEnrollmentAction({
        enrollment_id: enrollment.id,
        certificate_reference: `CERT-AYUSH-${Date.now().toString().slice(-6)}`,
        student_notes: studentNotes,
      });
      if (res.success && res.enrollment) {
        setEnrollment(res.enrollment);
        setProgressValue(100);
        setFeedback({
          text: "Program completed! Verifiable completion reference generated.",
          type: "success",
        });
      } else {
        setFeedback({ text: res.error || "Failed to complete program.", type: "error" });
      }
    } catch {
      setFeedback({ text: "Error recording completion.", type: "error" });
    } finally {
      setIsCompleting(false);
    }
  };

  // Handle Controlled Demo Completion & Skill Evidence Generation (SIH 26044)
  const handleCompleteDemoModule = async () => {
    if (!enrollment) return;
    setIsCompleting(true);
    setFeedback(null);
    try {
      const res = await completeDemoLearningProgramAction({
        enrollment_id: enrollment.id,
      });
      if (res.success && res.enrollment) {
        setEnrollment(res.enrollment);
        setProgressValue(100);
        setFeedback({
          text: "Demo Module Completed! Verified Learning Evidence generated & Skill Genome updated.",
          type: "success",
        });
      } else {
        setFeedback({ text: res.error || "Failed to complete demo module.", type: "error" });
      }
    } catch {
      setFeedback({ text: "Error executing demo completion.", type: "error" });
    } finally {
      setIsCompleting(false);
    }
  };

  // Handle Request Evidence Verification
  const handleRequestVerification = async (skillId: string) => {
    if (!enrollment) return;
    setIsRequestingVerification(true);
    setFeedback(null);
    try {
      const res = await requestEvidenceVerificationAction({
        enrollment_id: enrollment.id,
        requested_skill_id: skillId,
        completion_reference: enrollment.certificate_reference || "Program Completion Proof",
      });
      if (res.success) {
        setFeedback({
          text: "Verification request submitted for faculty/admin review.",
          type: "success",
        });
      } else {
        setFeedback({ text: res.error || "Failed to submit request.", type: "error" });
      }
    } catch {
      setFeedback({ text: "Error submitting verification request.", type: "error" });
    } finally {
      setIsRequestingVerification(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/student/learning"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Catalog
        </Link>
      </div>

      {/* Hero Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
              {program.program_type}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> {program.duration} &bull; {program.delivery_mode.replace("_", "-")}
            </span>
            {program.certificate_available && (
              <span className="bg-purple-50 text-purple-800 px-2 py-0.5 rounded text-[10px] font-semibold border border-purple-200">
                Certificate Available
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {program.title}
          </h1>

          <div className="text-xs text-slate-600 flex items-center gap-2 font-medium">
            <Building2 className="h-4 w-4 text-emerald-700" />
            <span>{program.company_name || "AYUSH Industry Partner"}</span>
            <span>&bull;</span>
            <span>{program.domain}</span>
          </div>
        </div>

        {/* Status Pill */}
        {enrollment && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[180px] text-right">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Enrollment Status
            </div>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold text-xs capitalize border border-blue-200">
              {enrollment.status.replace("_", " ")}
            </span>
            <div className="text-[11px] text-slate-500 mt-2 font-semibold">
              Progress: {enrollment.progress_percent}%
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
        {/* Left 2 Columns: Description & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* Why Recommended Deterministic Callout */}
          {relevance && (
            <div
              className={`rounded-xl border p-5 space-y-2 ${
                relevance.isRecommended
                  ? "bg-amber-50/70 border-amber-200"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Why This Program Is Recommended
                </h3>
              </div>
              <ul className="space-y-1.5 pt-1 text-xs text-slate-700">
                {relevance.whyRecommended.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Description */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Program Overview & Curriculum
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {program.description}
            </p>
          </div>

          {/* Target Skills & Outcomes */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Target Competencies & Learning Outcomes
            </h3>

            <div className="space-y-3">
              {program.skills.map((ps) => {
                const isPrimary = ps.is_primary;
                return (
                  <div
                    key={ps.skill_id}
                    className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-emerald-700" />
                        <h4 className="text-xs font-bold text-slate-900">
                          {ps.skill?.name || "AYUSH Competency"}
                        </h4>
                        {isPrimary && (
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">
                            Primary
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 font-semibold">
                        Target: <span className="capitalize text-emerald-700">{ps.target_level}</span>
                      </span>
                    </div>

                    {ps.learning_outcome && (
                      <p className="text-[11px] text-slate-600 italic">
                        Outcome: &quot;{ps.learning_outcome}&quot;
                      </p>
                    )}

                    {/* Verification CTA if completed */}
                    {enrollment?.status === "completed" && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRequestingVerification}
                          onClick={() => handleRequestVerification(ps.skill_id)}
                          className="text-[11px] h-7 px-2.5 font-semibold text-emerald-700"
                        >
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          <span>Request Verification for this Skill</span>
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Enrollment & Progress Management */}
        <div className="space-y-6">
          {/* Enrollment Control Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {enrollment ? "My Learning Progress" : "Program Enrollment"}
            </h3>

            {!enrollment ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enroll in this program to begin structured training and earn verifiable completion proof.
                </p>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Capacity</span>
                    <span className="font-semibold">{program.capacity} Students</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Delivery Mode</span>
                    <span className="font-semibold capitalize">{program.delivery_mode.replace("_", "-")}</span>
                  </div>
                  {program.registration_deadline && (
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Deadline</span>
                      <span className="font-semibold">
                        {new Date(program.registration_deadline).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  size="sm"
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-10 shadow-xs gap-1.5"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>{isEnrolling ? "Enrolling..." : "Enroll in Program"}</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Progress Tracker */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Reported Progress</span>
                    <span>{progressValue}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full transition-all duration-300"
                      style={{ width: `${progressValue}%` }}
                    />
                  </div>
                </div>

                {/* Progress Buttons */}
                {enrollment.status !== "completed" && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-slate-500">
                      Update completion milestone:
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[25, 50, 75, 100].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handleUpdateProgress(p)}
                          disabled={isUpdatingProgress}
                          className={`py-1 rounded text-[11px] font-bold border transition-colors ${
                            progressValue === p
                              ? "bg-emerald-700 text-white border-emerald-700"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {p}%
                        </button>
                      ))}
                    </div>

                    {progressValue === 100 && (
                      <Button
                        size="sm"
                        onClick={handleComplete}
                        disabled={isCompleting}
                        className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 mt-2 gap-1"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isCompleting ? "Recording..." : "Confirm Program Completion"}</span>
                      </Button>
                    )}

                    {/* SIH Demonstration Module Fast-Track Completion Box */}
                    {isDemoProgram && (
                      <div className="mt-3 p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/70 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                          <Sparkles className="h-4 w-4 text-emerald-700" />
                          <span>SIH Demo Module Fast-Track</span>
                        </div>
                        <p className="text-[11px] text-emerald-800 leading-snug">
                          Complete this demo learning module to generate verified skill evidence and update your Skill Genome for the demo opportunity.
                        </p>
                        <Button
                          size="sm"
                          onClick={handleCompleteDemoModule}
                          disabled={isCompleting}
                          className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 shadow-xs gap-1.5"
                        >
                          <ShieldCheck className="h-4 w-4 text-emerald-300" />
                          <span>{isCompleting ? "Verifying..." : "Complete Demo Learning Module"}</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Completed Certificate Box */}
                {enrollment.status === "completed" && (
                  <div className="p-3.5 rounded-lg border border-purple-200 bg-purple-50/50 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
                      <Award className="h-4 w-4" />
                      <span>Completion Proof Recorded</span>
                    </div>
                    <div className="text-[11px] text-purple-800 space-y-1">
                      <div>
                        Reference: <span className="font-mono font-bold">{enrollment.certificate_reference || "VERIFIED-PROOF"}</span>
                      </div>
                      {enrollment.certificate_url ? (
                        <a
                          href={enrollment.certificate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 underline font-semibold mt-1"
                        >
                          <span>View Official Certificate</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <div className="text-slate-400 text-[10px]">
                          Certificate not provided by program.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes Editor */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <label className="text-[11px] font-bold text-slate-700">
                    Personal Learning Notes
                  </label>
                  <textarea
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                    placeholder="Log coursework topics, mentors, or clinical notes..."
                    rows={2}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-hidden focus:ring-1 focus:ring-emerald-600"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateProgress(progressValue)}
                    disabled={isUpdatingProgress}
                    className="text-[11px] h-7 px-2.5 font-semibold float-right"
                  >
                    <Save className="h-3 w-3 mr-1" />
                    <span>Save Notes</span>
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Truthful Evidence Separation Banner */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-900">Separation of Concerns: </span>
              Completing this learning program records a verifiable completion proof. It does not automatically inflate your authoritative Skill Genome without authorized faculty/admin verification.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
