import { notFound } from "next/navigation";
import { getLearningProgramDetailAction } from "@/lib/learning/actions";
import { ProgramDetailView } from "./program-detail-view";

export default async function StudentProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getLearningProgramDetailAction(id);

  if (!res.success || !res.program) {
    notFound();
  }

  return (
    <ProgramDetailView
      program={res.program}
      relevance={res.relevance}
      initialEnrollment={res.enrollment}
    />
  );
}
