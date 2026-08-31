import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { getAssessmentDetailAction, startAssessmentAction } from "@/lib/assessment/actions";
import { AssessmentPlayer } from "./assessment-player";

export default async function AssessmentSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("student");
  const { id } = await params;

  const detailRes = await getAssessmentDetailAction(id);
  if (!detailRes.success || !detailRes.data) {
    notFound();
  }

  const startRes = await startAssessmentAction(id);
  if (!startRes.success || !startRes.data) {
    return (
      <div className="p-8 text-center text-sm text-red-600">
        Failed to initialize assessment session: {startRes.error || "Unknown error"}
      </div>
    );
  }

  return (
    <AssessmentPlayer
      assessment={detailRes.data}
      attemptId={startRes.data.attemptId}
      questions={startRes.data.questions}
      initialAnswers={startRes.data.existingAnswers}
    />
  );
}
