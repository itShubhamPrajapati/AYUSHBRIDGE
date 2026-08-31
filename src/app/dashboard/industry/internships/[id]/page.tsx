import { redirect, notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getIndustryInternshipDetailAction } from "@/lib/internship/actions";
import { IndustryInternshipManageView } from "./industry-internship-manage-view";

interface IndustryInternshipManagePageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Intern Management Workspace | AYUSH SkillBridge",
  description: "Supervisor workspace for tracking deliverables, recording 5D evaluations, and issuing completion records.",
};

export default async function IndustryInternshipManagePage({ params }: IndustryInternshipManagePageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const res = await getIndustryInternshipDetailAction(id);
  if (!res.success || !res.data) {
    notFound();
  }

  return <IndustryInternshipManageView internship={res.data} />;
}
