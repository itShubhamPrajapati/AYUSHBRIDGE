import { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { CareerAdvisorView } from "./career-advisor-view";

export const metadata: Metadata = {
  title: "AI Career Advisor | AYUSH SkillBridge",
  description: "AI-powered career guidance, competency gap diagnosis, and clinical pathway recommendations",
};

export default function StudentCareerPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="rounded-2xl border border-[#184F3E] bg-gradient-to-r from-[#0E382B] via-[#134838] to-[#0A261D] p-6 sm:p-8 text-white shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Badge className="bg-[#C59B3F]/25 text-[#F6E2B3] border-[#C59B3F]/40 text-[10px] font-semibold">
            Adaptive AI Career Intelligence
          </Badge>
          <span className="text-xs text-emerald-200/80">SkillBridge Career Advisory</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-serif">
          AI Career Advisor & Competency Pathway Planner
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
          Receive tailored guidance based on your live Skill Genome. Identify high-priority competency gaps
          and discover targeted assessments and opportunities to advance your AYUSH career.
        </p>
      </div>

      {/* Advisor Interface */}
      <CareerAdvisorView />
    </div>
  );
}
