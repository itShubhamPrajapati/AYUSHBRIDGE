import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getStudentInternshipsAction } from "@/lib/internship/actions";
import { StudentInternshipsView } from "./student-internships-view";

export const metadata = {
  title: "My Industry Internships | AYUSH SkillBridge",
  description: "Track clinical milestones, submit notes, and review periodic mentor evaluations.",
};

export default async function StudentInternshipsPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const res = await getStudentInternshipsAction();
  const internships = res.success && res.data ? res.data : [];

  return <StudentInternshipsView internships={internships} />;
}
