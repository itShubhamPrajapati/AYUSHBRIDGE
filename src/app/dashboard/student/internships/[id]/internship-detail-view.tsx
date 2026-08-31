"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building,
  CheckCircle2,
  UserCheck,
  Award,
  ArrowLeft,
  Send,
  MessageSquare,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { updateMilestoneProgressAction } from "@/lib/internship/actions";

interface InternshipDetailViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  internship: any;
}

export function InternshipDetailView({ internship: initialData }: InternshipDetailViewProps) {
  const [internship, setInternship] = React.useState(initialData);
  const [activeMilestoneId, setActiveMilestoneId] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState("");
  const [isSubmittingNote, setIsSubmittingNote] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const opp = internship.opportunities || {};
  const mentor = internship.mentor_profile;
  const milestones = internship.internship_milestones || [];
  const feedbackList = internship.internship_mentor_feedback || [];
  const completionRecord = internship.internship_completion_records?.[0];
  const isCompleted = internship.status === "completed";

  const handleUpdateNotes = async (milestoneId: string, currentStatus: string) => {
    if (!notes.trim()) return;
    setIsSubmittingNote(true);
    setStatusMessage(null);

    const res = await updateMilestoneProgressAction({
      milestoneId,
      status: currentStatus as "pending" | "in_progress" | "completed" | "blocked",
      studentNotes: notes.trim(),
    });

    setIsSubmittingNote(false);
    if (res.success) {
      setStatusMessage({ type: "success", text: "Milestone progress notes updated successfully." });
      setInternship((prev: typeof initialData) => ({
        ...prev,
        overall_progress_percent: res.overallProgress,
        internship_milestones: prev.internship_milestones.map((m: { id: string }) =>
          m.id === milestoneId ? { ...m, student_notes: notes.trim() } : m
        ),
      }));
      setActiveMilestoneId(null);
      setNotes("");
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to update notes." });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/dashboard/student/internships"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline mb-1"
            >
              <ArrowLeft className="h-3 w-3" /> Back to My Internships
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {opp.title || "Clinical Research Internship"}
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
              <Building className="h-3.5 w-3.5" /> {opp.company_name} • Started: {new Date(internship.start_date).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isCompleted && (
              <Link href="/dashboard/student/portfolio">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5">
                  <Award className="h-3.5 w-3.5" /> View in Portfolio
                </Button>
              </Link>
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

      {/* Completion Record Banner if Completed */}
      {isCompleted && completionRecord && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-6 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Verified Internship Completion Record
                </h3>
                <p className="text-xs text-emerald-800">
                  Reference: <code className="font-mono font-bold">{completionRecord.completion_reference}</code>
                </p>
              </div>
            </div>
            <Badge className="bg-[#0E382B] text-white text-xs font-bold">
              Grade: {completionRecord.outcome.toUpperCase()} ({completionRecord.final_score}%)
            </Badge>
          </div>
          {completionRecord.final_feedback && (
            <p className="text-xs text-emerald-900 bg-white/80 p-3 rounded-xl border border-emerald-200">
              <strong>Final Evaluation:</strong> {completionRecord.final_feedback}
            </p>
          )}
        </div>
      )}

      {/* Progress & Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" /> Overall Progress
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-3xl font-extrabold text-slate-900">
                {internship.overall_progress_percent}%
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {milestones.filter((m: { status: string }) => m.status === "completed").length} of {milestones.length} Done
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

        {/* Assigned Mentor Card */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-blue-600" /> Assigned Industry Mentor
          </h3>
          {mentor ? (
            <div className="space-y-1 text-xs">
              <div className="font-bold text-slate-900 text-sm">
                {mentor.full_name}
              </div>
              <p className="text-slate-500">{mentor.email}</p>
              <div className="pt-2">
                <Badge variant="outline" className="text-[10px] text-blue-700">
                  Active Clinical Supervisor
                </Badge>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Mentor assignment is currently pending organizer allocation.
            </p>
          )}
        </div>

        {/* Opportunity Summary */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building className="h-4 w-4 text-amber-600" /> Opportunity Scope
          </h3>
          <div className="space-y-1 text-xs text-slate-600">
            <p><strong>Organization:</strong> {opp.company_name}</p>
            <p><strong>Location:</strong> {opp.location || "Clinical Facility"}</p>
            <p><strong>Type:</strong> {opp.opportunity_type || "Industry Internship"}</p>
          </div>
        </div>
      </div>

      {/* Structured Milestones */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Structured Internship Milestones ({milestones.length})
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
            completed_at?: string;
          }) => {
            const isCompleted = m.status === "completed";
            const isEditing = activeMilestoneId === m.id;

            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200 bg-slate-50/40"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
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
                      <div className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 ml-7 mt-2">
                        <strong>My Notes:</strong> {m.student_notes}
                      </div>
                    )}
                  </div>

                  {!internship.status.includes("completed") && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs shrink-0 self-start"
                      onClick={() => {
                        setActiveMilestoneId(isEditing ? null : m.id);
                        setNotes(m.student_notes || "");
                      }}
                    >
                      {isEditing ? "Cancel" : "Add/Edit Notes"}
                    </Button>
                  )}
                </div>

                {isEditing && (
                  <div className="mt-3 pl-7 space-y-2">
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Enter clinical observations, protocol progress, case reports or questions for your mentor..."
                      className="text-xs"
                      rows={3}
                    />
                    <Button
                      size="sm"
                      className="bg-[#0E382B] text-white text-xs gap-1"
                      onClick={() => handleUpdateNotes(m.id, m.status)}
                      disabled={isSubmittingNote}
                    >
                      <Send className="h-3 w-3" /> Save Progress Notes
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mentor Feedback & Reviews */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-purple-600" /> Periodic Mentor Reviews & Evaluations ({feedbackList.length})
        </h3>

        {feedbackList.length === 0 ? (
          <p className="text-xs text-slate-500">
            No periodic evaluations submitted yet. Your mentor will record structured reviews during your internship milestones.
          </p>
        ) : (
          <div className="space-y-4">
            {feedbackList.map((fb: {
              id: string;
              review_period: string;
              technical_score: number;
              professionalism_score: number;
              communication_score: number;
              discipline_score: number;
              problem_solving_score: number;
              overall_score: number;
              feedback: string;
              strengths: string[];
              improvement_areas: string[];
              created_at: string;
            }) => (
              <div
                key={fb.id}
                className="p-4 rounded-xl border border-purple-100 bg-purple-50/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-purple-950">
                    Review Period: {fb.review_period} • {new Date(fb.created_at).toLocaleDateString()}
                  </div>
                  <Badge className="bg-[#0E382B] text-white text-xs font-bold">
                    Score: {fb.overall_score}%
                  </Badge>
                </div>

                {/* 5D Score Badges */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center text-[11px]">
                  <div className="p-2 rounded-lg bg-white border border-slate-200">
                    <span className="text-slate-500 block">Technical</span>
                    <strong className="text-slate-900">{fb.technical_score}%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-slate-200">
                    <span className="text-slate-500 block">Professionalism</span>
                    <strong className="text-slate-900">{fb.professionalism_score}%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-slate-200">
                    <span className="text-slate-500 block">Communication</span>
                    <strong className="text-slate-900">{fb.communication_score}%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-slate-200">
                    <span className="text-slate-500 block">Discipline</span>
                    <strong className="text-slate-900">{fb.discipline_score}%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-slate-200">
                    <span className="text-slate-500 block">Problem Solving</span>
                    <strong className="text-slate-900">{fb.problem_solving_score}%</strong>
                  </div>
                </div>

                <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                  {fb.feedback}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
