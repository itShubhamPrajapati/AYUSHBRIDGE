"use client";

import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Calendar,
  Building,
  Award,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StudentInternshipsViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  internships: any[];
}

export function StudentInternshipsView({ internships }: StudentInternshipsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                My Industry Internships
              </h1>
              <Badge className="bg-[#0E382B] text-white text-xs font-bold">
                Phase O Active
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Track clinical milestones, submit progress updates, review periodic mentor evaluations, and view verified completion records.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/student/applications">
              <Button size="sm" variant="outline" className="text-xs">
                View Applications
              </Button>
            </Link>
            <Link href="/dashboard/student/portfolio">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs">
                Digital Portfolio
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Internships Grid */}
      {internships.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center bg-white/50 space-y-3">
          <Briefcase className="mx-auto h-10 w-10 text-stone-400" />
          <h3 className="text-sm font-bold text-slate-900">
            No Active Internships Found
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            When your application is selected by an industry partner, your structured internship lifecycle, milestones, and mentor feedback will appear here.
          </p>
          <Link href="/dashboard/student/opportunities">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs mt-2">
              Explore Opportunities
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {internships.map((int) => {
            const opp = int.opportunities || {};
            const mentor = int.mentor_profile;
            const milestones = int.internship_milestones || [];
            const completedMilestones = milestones.filter((m: { status: string }) => m.status === "completed").length;
            const isCompleted = int.status === "completed";

            return (
              <div
                key={int.id}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-emerald-700/40 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                        <Building className="h-3 w-3" /> {opp.company_name || "Industry Partner"}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {opp.title || "Clinical Research Internship"}
                      </h3>
                    </div>

                    <Badge
                      className={
                        isCompleted
                          ? "bg-emerald-600 text-white text-xs font-bold"
                          : int.status === "active"
                          ? "bg-blue-600 text-white text-xs font-bold"
                          : "bg-amber-600 text-white text-xs font-bold"
                      }
                    >
                      {int.status.toUpperCase()}
                    </Badge>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>Overall Milestone Progress</span>
                      <span className="font-bold text-slate-900">
                        {int.overall_progress_percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0E382B] rounded-full transition-all duration-500"
                        style={{ width: `${int.overall_progress_percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Metadata Chips */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Mentor: {mentor?.full_name || "Pending Assign"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                      <span>{completedMilestones}/{milestones.length} Milestones</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                      <span>Started: {new Date(int.start_date).toLocaleDateString()}</span>
                    </div>
                    {isCompleted && int.final_score !== null && (
                      <div className="flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <span className="font-bold text-emerald-700">
                          Score: {int.final_score}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {isCompleted ? "Verified Completion" : "In Progress Tracking"}
                  </span>
                  <Link href={`/dashboard/student/internships/${int.id}`}>
                    <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1">
                      View Workspace <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
