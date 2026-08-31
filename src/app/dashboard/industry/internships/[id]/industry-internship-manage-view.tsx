"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building,
  CheckCircle2,
  UserCheck,
  Award,
  ArrowLeft,
  Plus,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  assignInternshipMentorAction,
  createMilestoneAction,
  updateMilestoneProgressAction,
  submitMentorFeedbackAction,
  completeInternshipAction,
} from "@/lib/internship/actions";

interface IndustryInternshipManageViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  internship: any;
}

export function IndustryInternshipManageView({ internship: initialData }: IndustryInternshipManageViewProps) {
  const [internship, setInternship] = React.useState(initialData);
  const [mentorInput, setMentorInput] = React.useState("");
  const [isAssigningMentor, setIsAssigningMentor] = React.useState(false);

  // New Milestone State
  const [showMilestoneForm, setShowMilestoneForm] = React.useState(false);
  const [milestoneTitle, setMilestoneTitle] = React.useState("");
  const [milestoneDesc, setMilestoneDesc] = React.useState("");
  const [milestoneWeight, setMilestoneWeight] = React.useState(1);
  const [isCreatingMilestone, setIsCreatingMilestone] = React.useState(false);

  // Feedback State
  const [showFeedbackForm, setShowFeedbackForm] = React.useState(false);
  const [reviewPeriod, setReviewPeriod] = React.useState("Mid-Term Evaluation");
  const [techScore, setTechScore] = React.useState(85);
  const [profScore, setProfScore] = React.useState(90);
  const [commScore, setCommScore] = React.useState(85);
  const [discScore, setDiscScore] = React.useState(90);
  const [probScore, setProbScore] = React.useState(85);
  const [feedbackText, setFeedbackText] = React.useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = React.useState(false);

  // Completion State
  const [showCompleteModal, setShowCompleteModal] = React.useState(false);
  const [finalScore, setFinalScore] = React.useState(88);
  const [outcome, setOutcome] = React.useState<"passed" | "distinction" | "incomplete">("passed");
  const [finalNotes, setFinalNotes] = React.useState("Candidate demonstrated sound clinical protocol adherence, accurate documentation, and excellent patient rapport.");
  const [isCompleting, setIsCompleting] = React.useState(false);

  const [statusMessage, setStatusMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const student = internship.student || {};
  const opp = internship.opportunities || {};
  const mentor = internship.mentor_profile;
  const milestones = internship.internship_milestones || [];
  const feedbackList = internship.internship_mentor_feedback || [];
  const completionRecord = internship.internship_completion_records?.[0];
  const isCompleted = internship.status === "completed";

  // Assign Mentor
  const handleAssignMentor = async () => {
    if (!mentorInput.trim()) return;
    setIsAssigningMentor(true);
    setStatusMessage(null);

    const res = await assignInternshipMentorAction({
      participationId: internship.id,
      mentorProfileId: mentorInput.trim(),
    });

    setIsAssigningMentor(false);
    if (res.success) {
      setStatusMessage({ type: "success", text: "Supervisor/Mentor assigned successfully." });
      setInternship((prev: typeof initialData) => ({
        ...prev,
        mentor_profile_id: mentorInput.trim(),
        mentor_profile: { full_name: "Assigned Supervisor", email: "supervisor@ayush.org" },
      }));
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to assign mentor." });
    }
  };

  // Add Milestone
  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;

    setIsCreatingMilestone(true);
    setStatusMessage(null);

    const res = await createMilestoneAction({
      participationId: internship.id,
      title: milestoneTitle.trim(),
      description: milestoneDesc.trim() || undefined,
      weight: milestoneWeight,
      sequence: milestones.length + 1,
    });

    setIsCreatingMilestone(false);
    if (res.success && res.milestone) {
      setStatusMessage({ type: "success", text: "New milestone added." });
      setInternship((prev: typeof initialData) => ({
        ...prev,
        internship_milestones: [...prev.internship_milestones, res.milestone],
      }));
      setShowMilestoneForm(false);
      setMilestoneTitle("");
      setMilestoneDesc("");
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to add milestone." });
    }
  };

  // Toggle Milestone Completion
  const handleToggleMilestone = async (milestoneId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "completed" ? "in_progress" : "completed";
    setStatusMessage(null);

    const res = await updateMilestoneProgressAction({
      milestoneId,
      status: nextStatus,
      progressPercent: nextStatus === "completed" ? 100 : 50,
    });

    if (res.success) {
      setInternship((prev: typeof initialData) => ({
        ...prev,
        overall_progress_percent: res.overallProgress,
        internship_milestones: prev.internship_milestones.map((m: { id: string }) =>
          m.id === milestoneId ? { ...m, status: nextStatus } : m
        ),
      }));
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to update milestone." });
    }
  };

  // Submit Feedback
  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmittingFeedback(true);
    setStatusMessage(null);

    const res = await submitMentorFeedbackAction({
      participationId: internship.id,
      reviewPeriod,
      technicalScore: Number(techScore),
      professionalismScore: Number(profScore),
      communicationScore: Number(commScore),
      disciplineScore: Number(discScore),
      problemSolvingScore: Number(probScore),
      feedback: feedbackText.trim(),
      strengths: ["Strong clinical protocol adherence", "Diligent patient monitoring"],
      improvementAreas: ["Continue practicing case-law documentation"],
    });

    setIsSubmittingFeedback(false);
    if (res.success) {
      setStatusMessage({ type: "success", text: "Periodic evaluation submitted successfully." });
      setShowFeedbackForm(false);
      setFeedbackText("");
      // Reload view
      window.location.reload();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to submit evaluation." });
    }
  };

  // Conclude & Complete Internship
  const handleCompleteInternship = async () => {
    setIsCompleting(true);
    setStatusMessage(null);

    const res = await completeInternshipAction({
      participationId: internship.id,
      finalScore: Number(finalScore),
      outcome,
      finalFeedback: finalNotes.trim(),
    });

    setIsCompleting(false);
    if (res.success) {
      setStatusMessage({ type: "success", text: `Internship successfully completed! Reference: ${res.completionReference}` });
      setShowCompleteModal(false);
      window.location.reload();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to complete internship." });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/dashboard/industry/internships"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline mb-1"
            >
              <ArrowLeft className="h-3 w-3" /> Back to Internships
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                Intern: {student.full_name || "Enrolled Student"}
              </h1>
              <Badge
                className={
                  isCompleted
                    ? "bg-emerald-600 text-white text-xs font-bold"
                    : "bg-blue-600 text-white text-xs font-bold"
                }
              >
                {internship.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <Building className="h-3.5 w-3.5" /> {opp.title} ({opp.company_name}) • Email: {student.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5"
                onClick={() => setShowCompleteModal(true)}
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Final Review & Complete
              </Button>
            )}
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl text-xs font-medium ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Completion Banner if Complete */}
      {isCompleted && completionRecord && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-6 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Internship Successfully Completed & Verified
                </h3>
                <p className="text-xs text-emerald-800">
                  Permanent Reference: <code className="font-mono font-bold">{completionRecord.completion_reference}</code>
                </p>
              </div>
            </div>
            <Badge className="bg-emerald-700 text-white text-xs font-bold">
              Grade: {completionRecord.outcome.toUpperCase()} ({completionRecord.final_score}%)
            </Badge>
          </div>
          {completionRecord.final_feedback && (
            <p className="text-xs text-emerald-900 bg-white/80 p-3 rounded-xl border border-emerald-200">
              <strong>Final Evaluation Notes:</strong> {completionRecord.final_feedback}
            </p>
          )}
        </div>
      )}

      {/* Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" /> Deliverable Progress
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-3xl font-extrabold text-slate-900">
                {internship.overall_progress_percent}%
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {milestones.filter((m: { status: string }) => m.status === "completed").length} of {milestones.length} Completed
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0E382B] rounded-full transition-all duration-500"
                style={{ width: `${internship.overall_progress_percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Assigned Mentor / Assign Form */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-blue-600" /> Supervisor / Mentor Assignment
          </h3>
          {mentor ? (
            <div className="space-y-1 text-xs">
              <div className="font-bold text-slate-900 text-sm">
                {mentor.full_name}
              </div>
              <p className="text-slate-500">{mentor.email}</p>
              <Badge variant="outline" className="text-[10px] text-blue-700">
                Authorized Mentor
              </Badge>
            </div>
          ) : (
            <div className="space-y-2">
              <Input
                value={mentorInput}
                onChange={(e) => setMentorInput(e.target.value)}
                placeholder="Enter Mentor UUID / ID"
                className="text-xs"
              />
              <Button
                size="sm"
                className="bg-[#0E382B] text-white text-xs w-full"
                onClick={handleAssignMentor}
                disabled={isAssigningMentor}
              >
                Assign Mentor
              </Button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-600" /> Supervisor Actions
          </h3>
          <div className="space-y-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs w-full justify-start gap-2"
              onClick={() => setShowMilestoneForm(true)}
              disabled={isCompleted}
            >
              <Plus className="h-3.5 w-3.5 text-emerald-600" /> Add Clinical Milestone
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs w-full justify-start gap-2"
              onClick={() => setShowFeedbackForm(true)}
              disabled={isCompleted}
            >
              <MessageSquare className="h-3.5 w-3.5 text-purple-600" /> Record 5D Evaluation
            </Button>
          </div>
        </div>
      </div>

      {/* Add Milestone Form Modal */}
      {showMilestoneForm && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Add New Internship Milestone
            </h3>
            <Button size="sm" variant="ghost" onClick={() => setShowMilestoneForm(false)}>
              Cancel
            </Button>
          </div>

          <form onSubmit={handleCreateMilestone} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Milestone Title *
              </label>
              <Input
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                placeholder="e.g. Clinical Trial Patient Monitoring & Documentation Case"
                className="text-xs mt-1"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Deliverable Description
              </label>
              <Textarea
                value={milestoneDesc}
                onChange={(e) => setMilestoneDesc(e.target.value)}
                placeholder="Provide specific guidelines, protocol standards, or case requirements..."
                className="text-xs mt-1"
                rows={2}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Weight (Relative Importance 1-5)
              </label>
              <Input
                type="number"
                min={1}
                max={5}
                value={milestoneWeight}
                onChange={(e) => setMilestoneWeight(parseInt(e.target.value, 10))}
                className="text-xs mt-1 w-32"
              />
            </div>

            <Button
              type="submit"
              size="sm"
              className="bg-[#0E382B] text-white text-xs gap-1.5"
              disabled={isCreatingMilestone}
            >
              <Plus className="h-3.5 w-3.5" /> Save Milestone
            </Button>
          </form>
        </div>
      )}

      {/* Record 5D Feedback Form Modal */}
      {showFeedbackForm && (
        <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-purple-950">
              Record Periodic 5-Dimensional Mentor Evaluation
            </h3>
            <Button size="sm" variant="ghost" onClick={() => setShowFeedbackForm(false)}>
              Cancel
            </Button>
          </div>

          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Review Period *
              </label>
              <Input
                value={reviewPeriod}
                onChange={(e) => setReviewPeriod(e.target.value)}
                placeholder="e.g. Month 1 Review, Mid-Term Evaluation"
                className="text-xs mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Technical (0-100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={techScore}
                  onChange={(e) => setTechScore(parseInt(e.target.value, 10))}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Professionalism (0-100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={profScore}
                  onChange={(e) => setProfScore(parseInt(e.target.value, 10))}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Communication (0-100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={commScore}
                  onChange={(e) => setCommScore(parseInt(e.target.value, 10))}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Discipline (0-100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={discScore}
                  onChange={(e) => setDiscScore(parseInt(e.target.value, 10))}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Problem Solving (0-100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={probScore}
                  onChange={(e) => setProbScore(parseInt(e.target.value, 10))}
                  className="text-xs mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Detailed Qualitative Mentor Feedback & Observations *
              </label>
              <Textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Document candidate's strengths, case observations, areas for improvement, and clinical accuracy..."
                className="text-xs mt-1"
                rows={3}
                required
              />
            </div>

            <Button
              type="submit"
              size="sm"
              className="bg-purple-700 hover:bg-purple-800 text-white text-xs gap-1.5"
              disabled={isSubmittingFeedback}
            >
              <Send className="h-3.5 w-3.5" /> Submit Evaluation
            </Button>
          </form>
        </div>
      )}

      {/* Completion Modal */}
      {showCompleteModal && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" /> Issue Internship Completion Record
            </h3>
            <Button size="sm" variant="ghost" onClick={() => setShowCompleteModal(false)}>
              Cancel
            </Button>
          </div>

          <p className="text-xs text-slate-600">
            This will mark the internship as completed, calculate the final grade, generate a tamper-resistant Completion Reference, and enable the student to reference this in their Digital Portfolio.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Final Grade / Composite Score (0-100) *
              </label>
              <Input
                type="number"
                min={0}
                max={100}
                value={finalScore}
                onChange={(e) => setFinalScore(parseInt(e.target.value, 10))}
                className="text-xs mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Outcome *
              </label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as "passed" | "distinction" | "incomplete")}
                className="w-full text-xs mt-1 p-2 rounded-lg border border-slate-200 bg-white"
              >
                <option value="passed">Passed</option>
                <option value="distinction">Passed with Distinction</option>
                <option value="incomplete">Incomplete / Withdrawn</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Final Evaluation Summary & Recommendation *
            </label>
            <Textarea
              value={finalNotes}
              onChange={(e) => setFinalNotes(e.target.value)}
              className="text-xs mt-1"
              rows={3}
            />
          </div>

          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5"
            onClick={handleCompleteInternship}
            disabled={isCompleting}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Sign & Issue Completion Record
          </Button>
        </div>
      )}

      {/* Structured Milestones */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Milestone Tracking & Verification ({milestones.length})
        </h3>

        <div className="space-y-3">
          {milestones.map((m: {
            id: string;
            title: string;
            description?: string;
            sequence: number;
            weight: number;
            status: string;
            student_notes?: string;
          }) => {
            const isCompleted = m.status === "completed";

            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200 bg-slate-50/40"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center">
                      {m.sequence}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900">
                      {m.title}
                    </h4>
                    <Badge variant="outline" className="text-[10px]">
                      Weight: {m.weight}
                    </Badge>
                    <Badge
                      className={
                        isCompleted
                          ? "bg-emerald-600 text-white text-[10px]"
                          : m.status === "in_progress"
                          ? "bg-blue-600 text-white text-[10px]"
                          : "bg-stone-500 text-white text-[10px]"
                      }
                    >
                      {m.status.toUpperCase()}
                    </Badge>
                  </div>

                  {m.description && (
                    <p className="text-xs text-slate-600 pl-7">
                      {m.description}
                    </p>
                  )}

                  {m.student_notes && (
                    <div className="text-xs text-slate-700 bg-white p-2 rounded border border-slate-200 ml-7 mt-1">
                      <strong>Intern Notes:</strong> {m.student_notes}
                    </div>
                  )}
                </div>

                {!internship.status.includes("completed") && (
                  <Button
                    size="sm"
                    variant={isCompleted ? "outline" : "default"}
                    className={`text-xs shrink-0 ${!isCompleted ? "bg-[#0E382B] text-white" : ""}`}
                    onClick={() => handleToggleMilestone(m.id, m.status)}
                  >
                    {isCompleted ? "Mark Incomplete" : "Verify & Complete"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Review History */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-purple-600" /> Evaluation History ({feedbackList.length})
        </h3>

        {feedbackList.length === 0 ? (
          <p className="text-xs text-slate-500">No evaluations recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {feedbackList.map((fb: {
              id: string;
              review_period: string;
              overall_score: number;
              feedback: string;
              created_at: string;
            }) => (
              <div
                key={fb.id}
                className="p-4 rounded-xl border border-purple-100 bg-purple-50/30 space-y-2 text-xs"
              >
                <div className="flex justify-between font-bold text-purple-950">
                  <span>{fb.review_period} • {new Date(fb.created_at).toLocaleDateString()}</span>
                  <Badge className="bg-purple-700 text-white text-xs">{fb.overall_score}%</Badge>
                </div>
                <p className="text-slate-700">{fb.feedback}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
