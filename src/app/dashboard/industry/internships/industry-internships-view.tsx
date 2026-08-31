"use client";

import Link from "next/link";
import {
  ArrowRight,
  UserCheck,
  Calendar,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface IndustryInternshipsViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  internships: any[];
}

export function IndustryInternshipsView({ internships }: IndustryInternshipsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Active Internships & Mentor Management
              </h1>
              <Badge className="bg-[#0E382B] text-white text-xs font-bold">
                Phase O Active
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Manage clinical interns, assign supervisors, track milestone deliverables, submit periodic 5D evaluations, and issue verified completion records.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/industry/recruitment">
              <Button size="sm" variant="outline" className="text-xs">
                Recruitment Pool
              </Button>
            </Link>
            <Link href="/dashboard/industry/opportunities">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs">
                Manage Postings
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Internships Grid */}
      {internships.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center bg-white/50 space-y-3">
          <Users className="mx-auto h-10 w-10 text-stone-400" />
          <h3 className="text-sm font-bold text-slate-900">
            No Active Internships
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            When you select applicants in the Recruitment Pipeline, their active internship management workspace will be initialized here.
          </p>
          <Link href="/dashboard/industry/recruitment">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs mt-2">
              Go to Recruitment Pipeline
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {internships.map((int) => {
            const student = int.student || {};
            const opp = int.opportunities || {};
            const mentor = int.mentor_profile;
            const isCompleted = int.status === "completed";

            return (
              <div
                key={int.id}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-emerald-700/40 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        {opp.title || "Clinical Research Internship"}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {student.full_name || "Enrolled Intern"}
                      </h3>
                      <p className="text-xs text-slate-500">{student.email}</p>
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
                      <span>Milestone Progress</span>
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

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Mentor: {mentor?.full_name || "Unassigned"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                      <span>Started: {new Date(int.start_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {isCompleted ? "Completed" : mentor ? "Under Supervision" : "Needs Mentor"}
                  </span>
                  <Link href={`/dashboard/industry/internships/${int.id}`}>
                    <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1">
                      Manage Intern <ArrowRight className="h-3.5 w-3.5" />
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
