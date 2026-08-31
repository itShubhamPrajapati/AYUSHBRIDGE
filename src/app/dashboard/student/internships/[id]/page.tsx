import { redirect, notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getStudentInternshipDetailAction } from "@/lib/internship/actions";
import { InternshipDetailView } from "./internship-detail-view";

interface InternshipDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Internship Workspace | AYUSH SkillBridge",
  description: "Track clinical milestones, submit notes, and review periodic mentor evaluations.",
};

export default async function StudentInternshipDetailPage({ params }: InternshipDetailPageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const res = await getStudentInternshipDetailAction(id);
  if (!res.success || !res.data) {
    notFound();
  }

  return <InternshipDetailView internship={res.data} />;
}
