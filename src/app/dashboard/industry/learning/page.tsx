import Link from "next/link";
import {
  GraduationCap,
  Plus,
  Clock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/authorization";
import { getLearningProgramsAction } from "@/lib/learning/actions";
import { IndustryProgramControls } from "./industry-program-controls";

export default async function IndustryLearningPage() {
  await requireRole("industry");
  const res = await getLearningProgramsAction();

  const programs = res.programs || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Learning & Training Programs
            </h1>
            <span className="px-3 py-0.5 bg-blue-50 text-blue-800 rounded-full font-semibold text-[11px] uppercase tracking-wider border border-blue-200">
              Industry Portal
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Publish workshops, certifications, and mentorship initiatives mapped to canonical AYUSH skills to nurture student talent.
          </p>
        </div>

        <Link href="/dashboard/industry/learning/new">
          <Button size="sm" className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Learning Program</span>
          </Button>
        </Link>
      </div>

      {/* Program Ledger */}
      {programs.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <GraduationCap className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            No learning programs published yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Launch industry-sponsored training programs to upskill students on clinical protocols and quality standards.
          </p>
          <div className="pt-2">
            <Link href="/dashboard/industry/learning/new">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold">
                <Plus className="h-3.5 w-3.5 mr-1" />
                <span>Create Your First Program</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((prog) => {
            const isPublished = prog.is_published && prog.status === "published";

            return (
              <div
                key={prog.id}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
                      {prog.program_type}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-bold capitalize ${
                        isPublished
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : prog.status === "draft"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : "bg-slate-100 text-slate-700 border-slate-300"
                      }`}
                    >
                      {prog.status}
                    </Badge>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                    {prog.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {prog.description}
                  </p>

                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Mapped Competencies ({prog.skills.length})
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {prog.skills.slice(0, 2).map((s) => (
                        <span
                          key={s.skill_id}
                          className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px]"
                        >
                          {s.skill?.name} &bull; {s.target_level}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" /> {prog.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 text-slate-400" /> Cap: {prog.capacity}
                    </span>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100">
                  <IndustryProgramControls program={prog} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
