import { redirect, notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { getInterviewSessionAction } from "@/lib/interview/actions";
import { InterviewSessionView } from "./interview-session-view";
import type { CareerRole, Interview } from "@/types/domain";

interface InterviewSessionPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Live Adaptive AI Interview | AYUSH SkillBridge",
  description: "Interactive role-grounded adaptive interview with voice and text capabilities.",
};

export default async function InterviewSessionPage({ params }: InterviewSessionPageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "student") {
    redirect("/login");
  }

  const res = await getInterviewSessionAction(id);

  if (!res.success || !res.interview) {
    notFound();
  }

  // If already completed, go directly to report
  if (res.interview.status === "completed") {
    redirect(`/dashboard/student/interview/${id}/report`);
  }

  return (
    <InterviewSessionView
      interview={res.interview as unknown as Interview & { career_roles?: CareerRole }}
      initialQuestions={res.questions || []}
    />
  );
}
