import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { getCollaborationOpportunityDetailAction } from "@/lib/collaboration/actions";
import { FacultyOpportunityView } from "./faculty-opportunity-view";

export default async function FacultyOpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("faculty");
  const { id } = await params;

  const res = await getCollaborationOpportunityDetailAction(id);

  if (!res.success || !res.opportunity) {
    notFound();
  }

  const opp = res.opportunity;

  return (
    <FacultyOpportunityView
      opportunity={opp}
      initialApplication={opp.facultyApplication}
      initialParticipation={opp.facultyParticipation}
      eligibility={opp.eligibility}
    />
  );
}
