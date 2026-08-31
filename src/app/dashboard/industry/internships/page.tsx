import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getIndustryInternshipsAction } from "@/lib/internship/actions";
import { IndustryInternshipsView } from "./industry-internships-view";

export const metadata = {
  title: "Internship Management | AYUSH SkillBridge",
  description: "Manage interns, assign mentors, track clinical deliverables, and submit evaluations.",
};

export default async function IndustryInternshipsPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const res = await getIndustryInternshipsAction();
  const internships = res.success && res.data ? res.data : [];

  return <IndustryInternshipsView internships={internships} />;
}
