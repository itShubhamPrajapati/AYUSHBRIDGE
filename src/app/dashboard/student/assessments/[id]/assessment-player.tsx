"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { saveAnswerAction, submitAssessmentAction } from "@/lib/assessment/actions";
import type { AssessmentQuestionPublic, AssessmentSummary } from "@/types/domain";

interface AssessmentPlayerProps {
  assessment: AssessmentSummary;
  attemptId: string;
  questions: AssessmentQuestionPublic[];
  initialAnswers: Record<string, { option_id?: string; option_ids?: string[] }>;
}

export function AssessmentPlayer({
  assessment,
  attemptId,
  questions,
  initialAnswers,
}: AssessmentPlayerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState(initialAnswers);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  // Select Option Handler
  async function handleSelectSingle(optionId: string) {
    if (!currentQuestion) return;
    const newAnswers = {
      ...answers,
      [currentQuestion.id]: { option_id: optionId },
    };
    setAnswers(newAnswers);

    try {
      await saveAnswerAction(attemptId, currentQuestion.id, { option_id: optionId });
    } catch {
      // background autosave error ignored silently for smoother UX
    }
  }

  async function handleToggleMultiple(optionId: string) {
    if (!currentQuestion) return;
    const currentList = answers[currentQuestion.id]?.option_ids || [];
    const updated = currentList.includes(optionId)
      ? currentList.filter((id) => id !== optionId)
      : [...currentList, optionId];

    const newAnswers = {
      ...answers,
      [currentQuestion.id]: { option_ids: updated },
    };
    setAnswers(newAnswers);

    try {
      await saveAnswerAction(attemptId, currentQuestion.id, { option_ids: updated });
    } catch {
      // background autosave
    }
  }

  // Submit Handler
  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    try {
      const res = await submitAssessmentAction(attemptId, assessment.id, answers);
      if (!res.success) {
        setError(res.error || "Failed to submit assessment evaluation.");
        setSubmitting(false);
      } else {
        router.push(`/dashboard/student/assessments/${assessment.id}/result`);
        router.refresh();
      }
    } catch {
      setError("An unexpected network error occurred while submitting evaluation.");
      setSubmitting(false);
    }
  }

  if (!currentQuestion) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-slate-500">No active questions available for this assessment.</p>
      </div>
    );
  }

  const currentAnswer = answers[currentQuestion.id];
  const isSelected = (optId: string) => {
    if (currentQuestion.question_type === "single_choice" || currentQuestion.question_type === "scenario") {
      return currentAnswer?.option_id === optId;
    }
    return currentAnswer?.option_ids?.includes(optId);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Session Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {assessment.title}
          </h1>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
            <span>Session ID: {attemptId.slice(0, 8)}</span>
            <span>&bull;</span>
            <span className="capitalize">{currentQuestion.difficulty} Difficulty</span>
            <span>&bull;</span>
            <span>{currentQuestion.points} Points</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
            <Clock className="h-4 w-4 text-emerald-600" />
            <span>{assessment.duration_minutes}m Duration</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {answeredCount} of {totalQuestions} Answered
          </Badge>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-slate-500">
          <span>Question {currentIndex + 1} of {totalQuestions}</span>
          <span>{progressPercent}% Completed</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {/* Question Card */}
      <Card className="border-slate-200 shadow-md">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="default" className="text-[10px] bg-slate-800 text-slate-100 capitalize">
              {currentQuestion.question_type.replace("_", " ")}
            </Badge>
            <span className="text-xs font-semibold text-emerald-600">
              +{currentQuestion.points} Pts
            </span>
          </div>
          <CardTitle className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
            {currentQuestion.question_text}
          </CardTitle>
          <CardDescription className="text-xs">
            {currentQuestion.question_type === "multiple_choice"
              ? "Select all correct options that apply."
              : currentQuestion.question_type === "scenario"
              ? "Evaluate the clinical/research scenario and choose the most appropriate action."
              : "Select the single best answer."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {currentQuestion.options.map((opt) => {
            const selected = isSelected(opt.id);

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (currentQuestion.question_type === "multiple_choice") {
                    handleToggleMultiple(opt.id);
                  } else {
                    handleSelectSingle(opt.id);
                  }
                }}
                className={`w-full text-left p-3.5 rounded-lg border text-xs sm:text-sm transition-all flex items-start gap-3 ${
                  selected
                    ? "border-emerald-600 bg-emerald-50/80 text-emerald-950 font-medium ring-2 ring-emerald-600/20"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 text-slate-800"
                }`}
              >
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded ${
                    currentQuestion.question_type === "multiple_choice" ? "rounded-md" : "rounded-full"
                  } border text-[11px] font-bold ${
                    selected
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-slate-500"
                  }`}
                >
                  {selected ? "✓" : ""}
                </div>
                <div className="flex-1 leading-relaxed">{opt.text}</div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentIndex === 0 || submitting}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="gap-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </Button>

        <div className="flex items-center gap-2">
          {currentIndex < totalQuestions - 1 ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
              className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white"
            >
              <span>Next Question</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={submitting}
              onClick={() => setShowConfirm(true)}
              className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold"
            >
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Review & Submit</span>
            </Button>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <Card className="max-w-md w-full shadow-2xl border-slate-200">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <CardTitle className="text-lg">Submit Assessment Evaluation?</CardTitle>
              <CardDescription className="text-xs">
                You have answered {answeredCount} of {totalQuestions} questions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <p className="text-slate-600 text-center">
                Submitting will calculate your official score deterministically, generate verified skill evidence, and update your Skill Genome.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setShowConfirm(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold"
                >
                  {submitting ? "Calculating..." : "Confirm & Finalize"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
