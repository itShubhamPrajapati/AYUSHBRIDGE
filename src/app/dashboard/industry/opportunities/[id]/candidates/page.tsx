import { notFound } from "next/navigation";
import { getOpportunityApplicationsAction } from "@/lib/recruitment/actions";
import { CandidatesView } from "./candidates-view";

export default async function IndustryCandidatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getOpportunityApplicationsAction(id);

  if (!res.success || !res.opportunity) {
    notFound();
  }

  return (
    <CandidatesView
      opportunity={res.opportunity}
      initialCandidates={res.candidates || []}
    />
  );
}
