import { notFound } from "next/navigation";
import { getIndustryApplicationDetailAction } from "@/lib/recruitment/actions";
import { CandidateDossierView } from "./dossier-view";

export default async function CandidateDossierPage({
  params,
}: {
  params: Promise<{ id: string; applicationId: string }>;
}) {
  const { applicationId } = await params;
  const res = await getIndustryApplicationDetailAction(applicationId);

  if (!res.success || !res.candidate || !res.opportunity) {
    notFound();
  }

  return (
    <CandidateDossierView
      opportunity={res.opportunity}
      initialCandidate={res.candidate}
    />
  );
}
