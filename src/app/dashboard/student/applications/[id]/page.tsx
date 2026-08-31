import { notFound } from "next/navigation";
import { getApplicationDetailAction } from "@/lib/application/actions";
import { ApplicationDetailView } from "./application-detail-view";

export default async function StudentApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getApplicationDetailAction(id);

  if (!res.success || !res.application || !res.opportunity || !res.timeline) {
    notFound();
  }

  return (
    <ApplicationDetailView
      initialApplication={res.application}
      opportunity={res.opportunity}
      match={res.match}
      initialTimeline={res.timeline}
    />
  );
}
