"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UserCircle,
  Briefcase,
  GraduationCap,
  Building,
  Shield,
  Sparkles,
  LogOut,
  User,
  Menu,
  X,
  Compass,
  BrainCircuit,
  FileCheck2,
  Mic,
  Send,
  Award,
  BarChart3,
  Network,
  Search,
  ChevronRight,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import type { Profile } from "@/types/domain";

interface DashboardShellProps {
  profile: Profile | null;
  children: React.ReactNode;
}

const roleMeta = {
  student: {
    name: "Student Workspace",
    href: "/dashboard/student",
    icon: UserCircle,
    badge: "Student Scholar",
    color: "text-emerald-800",
    bgBadge: "bg-emerald-50 text-emerald-800 border-emerald-300",
  },
  industry: {
    name: "Industry Workspace",
    href: "/dashboard/industry",
    icon: Briefcase,
    badge: "Industry Partner",
    color: "text-blue-800",
    bgBadge: "bg-blue-50 text-blue-800 border-blue-300",
  },
  faculty: {
    name: "Faculty Workspace",
    href: "/dashboard/faculty",
    icon: GraduationCap,
    badge: "Academic Mentor",
    color: "text-purple-800",
    bgBadge: "bg-purple-50 text-purple-800 border-purple-300",
  },
  institution: {
    name: "Institution Workspace",
    href: "/dashboard/institution",
    icon: Building,
    badge: "Institutional Dean",
    color: "text-amber-800",
    bgBadge: "bg-amber-50 text-amber-800 border-amber-300",
  },
  admin: {
    name: "Admin Workspace",
    href: "/dashboard/admin",
    icon: Shield,
    badge: "National Policymaker",
    color: "text-rose-800",
    bgBadge: "bg-rose-50 text-rose-800 border-rose-300",
  },
};

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);

  const role = profile?.role || "student";
  const currentRoleMeta = roleMeta[role] || roleMeta.student;

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "SB";

  // Compute Contextual Page Title based on pathname
  const getContextualTitle = () => {
    if (pathname.includes("/student/skills")) return "Skill Genome & Competency Intelligence";
    if (pathname.includes("/student/assessments")) return "Deterministic Skill Assessments";
    if (pathname.includes("/student/opportunities")) return "Industry Opportunities & Direct Apply";
    if (pathname.includes("/student/applications")) return "Application Tracking Pipeline";
    if (pathname.includes("/student/internships")) return "Internship Lifecycle & Mentorship";
    if (pathname.includes("/student/learning")) return "Industry Bridge Learning Programs";
    if (pathname.includes("/student/interview")) return "Adaptive AI Mock Interview Studio";
    if (pathname.includes("/student/resume")) return "Resume Intelligence & Skill Parser";
    if (pathname.includes("/student/career")) return "AI Career Advisor & Pathways";
    if (pathname.includes("/student/portfolio")) return "Verified Digital Portfolio";

    if (pathname.includes("/industry/opportunities")) return "Job & Internship Opportunities Management";
    if (pathname.includes("/industry/recruitment")) return "Recruitment Funnel & Placement Intelligence";
    if (pathname.includes("/industry/internships")) return "Internship Deliverables & Mentor Reviews";
    if (pathname.includes("/industry/learning")) return "Industry-Sponsored Learning Programs";
    if (pathname.includes("/industry/collaboration")) return "Academia–Industry Faculty Collaborations";

    if (pathname.includes("/faculty/opportunities")) return "Academic Research & FDP Collaborations";

    if (pathname.includes("/institution/analytics")) return "Institutional Skill Benchmarks & Audits";
    if (pathname.includes("/institution/integrations")) return "External Integrations Hub (LMS, ERP, Certs)";
    if (pathname.includes("/institution/collaboration")) return "Faculty Development & Research Grants";

    if (pathname.includes("/admin/analytics")) return "National AYUSH Skill Intelligence & Policy KPIs";
    if (pathname.includes("/profile")) return "Institutional Affiliation & Profile";

    return currentRoleMeta.name;
  };

  const isLinkActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#18211E]">
      {/* Enterprise Top Bar */}
      <header className="sticky top-0 z-30 h-16 w-full border-b border-stone-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between shadow-xs">
        {/* Left Brand + Workspace Context */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100"
            aria-label="Toggle navigation drawer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href={currentRoleMeta.href} className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E382B] text-white shadow-xs border border-[#184F3E] group-hover:bg-[#134838] transition-colors">
              <Sparkles className="h-5 w-5 text-[#E6C687]" />
            </div>
            <div className="hidden sm:flex flex-col">
              <div className="text-sm font-extrabold tracking-tight text-[#11221A] font-serif">
                AYUSH SkillBridge
              </div>
              <div className="text-[9px] font-bold text-emerald-800 uppercase tracking-widest">
                Ministry of AYUSH &bull; SIH26044
              </div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-stone-200 text-xs">
            <span className="text-stone-400 font-medium">Workspace</span>
            <ChevronRight className="h-3 w-3 text-stone-300" />
            <span className="font-semibold text-stone-800">
              {getContextualTitle()}
            </span>
          </div>
        </div>

        {/* Right User & Utility Console */}
        <div className="flex items-center gap-3">
          {/* Quick Search Shortcut */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200/80 bg-stone-50/80 text-stone-400 text-xs">
            <Search className="h-3.5 w-3.5" />
            <span>Search skills, jobs, records...</span>
            <kbd className="px-1.5 py-0.5 text-[9px] font-semibold bg-white border border-stone-200 rounded text-stone-500">
              ⌘K
            </kbd>
          </div>

          {/* Role Badge */}
          <Badge
            variant="outline"
            className={`hidden sm:inline-flex text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${currentRoleMeta.bgBadge}`}
          >
            {currentRoleMeta.badge}
          </Badge>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 p-1 pl-2 rounded-xl hover:bg-stone-100 transition-colors"
              aria-expanded={userDropdownOpen}
              aria-label="User profile menu"
            >
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-bold text-stone-900 max-w-[130px] truncate">
                  {profile?.full_name || "Authorized User"}
                </span>
                <span className="text-[10px] text-stone-400 uppercase tracking-wider">
                  {currentRoleMeta.badge}
                </span>
              </div>
              <div className="h-8 w-8 rounded-xl bg-[#0E382B] text-white flex items-center justify-center text-xs font-bold shadow-xs border border-[#184F3E]">
                {initials}
              </div>
            </button>

            {/* Dropdown Menu */}
            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-stone-200/90 bg-white p-2 shadow-xl z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-2.5 border-b border-stone-100">
                  <div className="text-xs font-bold text-stone-900 truncate">
                    {profile?.full_name || "Authorized User"}
                  </div>
                  <div className="text-[11px] text-emerald-800 font-semibold truncate uppercase">
                    {currentRoleMeta.badge}
                  </div>
                </div>

                <div className="py-1 space-y-0.5">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                  >
                    <User className="h-3.5 w-3.5 text-stone-500" />
                    <span>My Profile & Affiliation</span>
                  </Link>

                  <Link
                    href="/onboarding"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                  >
                    <Compass className="h-3.5 w-3.5 text-stone-500" />
                    <span>Profile Onboarding</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-stone-100">
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-semibold transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out Session</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Layout (Sidebar + Page Content) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Role-Specific Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r border-stone-200/80 bg-[#FFFDF8] shrink-0 overflow-y-auto">
          <div className="p-3.5 space-y-6 flex-1">
            {/* STUDENT NAVIGATION */}
            {role === "student" && (
              <>
                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Workspace
                  </div>
                  <Link
                    href="/dashboard/student"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student", true)
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <UserCircle className="h-4 w-4 text-emerald-800" />
                    <span>Career Command Center</span>
                  </Link>

                  <Link
                    href="/dashboard/student/skills"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/skills")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <BrainCircuit className="h-4 w-4 text-emerald-800" />
                    <span>Skill Genome</span>
                  </Link>

                  <Link
                    href="/dashboard/student/assessments"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/assessments")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <FileCheck2 className="h-4 w-4 text-emerald-800" />
                    <span>Assessments & Tests</span>
                  </Link>
                </div>

                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Career & Industry
                  </div>
                  <Link
                    href="/dashboard/student/opportunities"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/opportunities")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Briefcase className="h-4 w-4 text-amber-700" />
                    <span>Opportunities & Jobs</span>
                  </Link>

                  <Link
                    href="/dashboard/student/applications"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/applications")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Send className="h-4 w-4 text-blue-700" />
                    <span>My Applications</span>
                  </Link>

                  <Link
                    href="/dashboard/student/internships"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/internships")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Award className="h-4 w-4 text-purple-700" />
                    <span>My Internships</span>
                  </Link>

                  <Link
                    href="/dashboard/student/learning"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/learning")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <BookOpen className="h-4 w-4 text-teal-700" />
                    <span>Industry Learning</span>
                  </Link>
                </div>

                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    AI & Intelligence
                  </div>
                  <Link
                    href="/dashboard/student/interview"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/interview")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Mic className="h-4 w-4 text-rose-700" />
                    <span>AI Mock Interview Studio</span>
                  </Link>

                  <Link
                    href="/dashboard/student/resume"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/resume")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Sparkles className="h-4 w-4 text-teal-700" />
                    <span>Resume Intelligence</span>
                  </Link>

                  <Link
                    href="/dashboard/student/career"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/career")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Compass className="h-4 w-4 text-purple-700" />
                    <span>AI Career Advisor</span>
                  </Link>
                </div>

                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Evidence & Portfolio
                  </div>
                  <Link
                    href="/dashboard/student/portfolio"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/student/portfolio")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-800" />
                    <span>Digital Portfolio</span>
                  </Link>
                </div>
              </>
            )}

            {/* INDUSTRY NAVIGATION */}
            {role === "industry" && (
              <>
                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Recruitment Console
                  </div>
                  <Link
                    href="/dashboard/industry"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry", true)
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Briefcase className="h-4 w-4 text-blue-700" />
                    <span>Industry Dashboard</span>
                  </Link>

                  <Link
                    href="/dashboard/industry/opportunities"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry/opportunities")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Building className="h-4 w-4 text-blue-700" />
                    <span>Post & Manage Jobs</span>
                  </Link>

                  <Link
                    href="/dashboard/industry/recruitment"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry/recruitment")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <BarChart3 className="h-4 w-4 text-blue-700" />
                    <span>Candidate Funnel & ATS</span>
                  </Link>

                  <Link
                    href="/dashboard/industry/internships"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry/internships")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <Award className="h-4 w-4 text-purple-700" />
                    <span>Internships & Mentorship</span>
                  </Link>
                </div>

                <div className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Programs & Academia
                  </div>
                  <Link
                    href="/dashboard/industry/learning"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry/learning")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <BookOpen className="h-4 w-4 text-teal-700" />
                    <span>Industry Learning Hub</span>
                  </Link>

                  <Link
                    href="/dashboard/industry/collaboration"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLinkActive("/dashboard/industry/collaboration")
                        ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                        : "text-stone-600 hover:bg-stone-100/80"
                    }`}
                  >
                    <GraduationCap className="h-4 w-4 text-purple-700" />
                    <span>Faculty Collaborations</span>
                  </Link>
                </div>
              </>
            )}

            {/* FACULTY NAVIGATION */}
            {role === "faculty" && (
              <div className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Academic Workspace
                </div>
                <Link
                  href="/dashboard/faculty"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/faculty", true)
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <GraduationCap className="h-4 w-4 text-purple-700" />
                  <span>Faculty Dashboard</span>
                </Link>

                <Link
                  href="/dashboard/faculty/opportunities"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/faculty/opportunities")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <Building className="h-4 w-4 text-purple-700" />
                  <span>Research & FDP Opportunities</span>
                </Link>
              </div>
            )}

            {/* INSTITUTION NAVIGATION */}
            {role === "institution" && (
              <div className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Institutional Governance
                </div>
                <Link
                  href="/dashboard/institution"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/institution", true)
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <Building className="h-4 w-4 text-amber-700" />
                  <span>Executive Overview</span>
                </Link>

                <Link
                  href="/dashboard/institution/analytics"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/institution/analytics")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <BarChart3 className="h-4 w-4 text-amber-700" />
                  <span>Competency & Placements</span>
                </Link>

                <Link
                  href="/dashboard/institution/integrations"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/institution/integrations")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <Network className="h-4 w-4 text-blue-700" />
                  <span>External Integrations Hub</span>
                </Link>

                <Link
                  href="/dashboard/institution/collaboration"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/institution/collaboration")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <GraduationCap className="h-4 w-4 text-purple-700" />
                  <span>Faculty Collaborations</span>
                </Link>
              </div>
            )}

            {/* ADMIN NAVIGATION */}
            {role === "admin" && (
              <div className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Ministry Governance
                </div>
                <Link
                  href="/dashboard/admin"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/admin", true)
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <Shield className="h-4 w-4 text-rose-700" />
                  <span>National System Overview</span>
                </Link>

                <Link
                  href="/dashboard/admin/analytics"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/admin/analytics")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <BarChart3 className="h-4 w-4 text-rose-700" />
                  <span>Policymaker Intelligence & Export</span>
                </Link>

                <Link
                  href="/dashboard/institution/integrations"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive("/dashboard/institution/integrations")
                      ? "bg-[#0E382B]/10 text-[#0E382B] border-l-2 border-[#0E382B] font-bold"
                      : "text-stone-600 hover:bg-stone-100/80"
                  }`}
                >
                  <Network className="h-4 w-4 text-blue-700" />
                  <span>Integrations Hub</span>
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar Institutional Footer */}
          <div className="p-3 border-t border-stone-200/80 bg-[#FAF7F0]/80 text-[11px] text-stone-500 flex items-center justify-between">
            <span className="font-semibold">SIH 26044 Release</span>
            <span className="text-[10px] text-emerald-800 font-bold">AYUSH v2.0</span>
          </div>
        </aside>

        {/* Mobile Flyout Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden bg-stone-900/60 backdrop-blur-xs flex">
            <div className="w-4/5 max-w-xs bg-white h-full flex flex-col p-4 shadow-2xl overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0E382B] text-white">
                    <Sparkles className="h-4 w-4 text-[#E6C687]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-stone-900">
                      AYUSH SkillBridge
                    </div>
                    <div className="text-[9px] font-bold text-emerald-800 uppercase">
                      {currentRoleMeta.badge}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-lg text-stone-500 hover:bg-stone-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="py-4 space-y-4 flex-1">
                {/* Render Role-Specific Mobile Links */}
                {role === "student" && (
                  <div className="space-y-1">
                    <Link
                      href="/dashboard/student"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <UserCircle className="h-4 w-4 text-emerald-700" />
                      <span>Career Command Center</span>
                    </Link>
                    <Link
                      href="/dashboard/student/skills"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <BrainCircuit className="h-4 w-4 text-emerald-700" />
                      <span>Skill Genome</span>
                    </Link>
                    <Link
                      href="/dashboard/student/assessments"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <FileCheck2 className="h-4 w-4 text-emerald-700" />
                      <span>Assessments</span>
                    </Link>
                    <Link
                      href="/dashboard/student/opportunities"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Briefcase className="h-4 w-4 text-amber-700" />
                      <span>Opportunities</span>
                    </Link>
                    <Link
                      href="/dashboard/student/interview"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Mic className="h-4 w-4 text-rose-700" />
                      <span>AI Mock Interview</span>
                    </Link>
                    <Link
                      href="/dashboard/student/portfolio"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span>Digital Portfolio</span>
                    </Link>
                  </div>
                )}

                {role === "industry" && (
                  <div className="space-y-1">
                    <Link
                      href="/dashboard/industry"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Briefcase className="h-4 w-4 text-blue-700" />
                      <span>Industry Dashboard</span>
                    </Link>
                    <Link
                      href="/dashboard/industry/opportunities"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Building className="h-4 w-4 text-blue-700" />
                      <span>Opportunities</span>
                    </Link>
                    <Link
                      href="/dashboard/industry/recruitment"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <BarChart3 className="h-4 w-4 text-blue-700" />
                      <span>Recruitment Funnel</span>
                    </Link>
                  </div>
                )}

                {role === "institution" && (
                  <div className="space-y-1">
                    <Link
                      href="/dashboard/institution"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Building className="h-4 w-4 text-amber-700" />
                      <span>Executive Overview</span>
                    </Link>
                    <Link
                      href="/dashboard/institution/analytics"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <BarChart3 className="h-4 w-4 text-amber-700" />
                      <span>Competency Analytics</span>
                    </Link>
                  </div>
                )}

                {role === "admin" && (
                  <div className="space-y-1">
                    <Link
                      href="/dashboard/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <Shield className="h-4 w-4 text-rose-700" />
                      <span>System Overview</span>
                    </Link>
                    <Link
                      href="/dashboard/admin/analytics"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <BarChart3 className="h-4 w-4 text-rose-700" />
                      <span>National Policy Analytics</span>
                    </Link>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200">
                <form action={signOutAction}>
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2 text-xs text-rose-600 rounded-xl"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 md:pb-10">
          <div className="max-w-[1440px] mx-auto w-full">{children}</div>
        </main>
      </div>

      {/* Mobile Sticky Quick Navigation Bar (Student Scholar Mode) */}
      {role === "student" && (
        <nav
          aria-label="Mobile Navigation Bar"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200/80 px-2 py-1.5 flex items-center justify-around shadow-lg"
        >
          <Link
            href="/dashboard/student"
            className={`flex flex-col items-center gap-0.5 p-1 rounded-lg text-[10px] transition-colors ${
              pathname === "/dashboard/student"
                ? "text-[#0E382B] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <UserCircle className="h-4 w-4" />
            <span>Workspace</span>
          </Link>

          <Link
            href="/dashboard/student/skills"
            className={`flex flex-col items-center gap-0.5 p-1 rounded-lg text-[10px] transition-colors ${
              pathname.startsWith("/dashboard/student/skills")
                ? "text-[#0E382B] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <BrainCircuit className="h-4 w-4" />
            <span>Genome</span>
          </Link>

          <Link
            href="/dashboard/student/assessments"
            className={`flex flex-col items-center gap-0.5 p-1 rounded-lg text-[10px] transition-colors ${
              pathname.startsWith("/dashboard/student/assessments")
                ? "text-[#0E382B] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Tests</span>
          </Link>

          <Link
            href="/dashboard/student/opportunities"
            className={`flex flex-col items-center gap-0.5 p-1 rounded-lg text-[10px] transition-colors ${
              pathname.startsWith("/dashboard/student/opportunities")
                ? "text-[#0E382B] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Jobs</span>
          </Link>

          <Link
            href="/dashboard/student/interview"
            className={`flex flex-col items-center gap-0.5 p-1 rounded-lg text-[10px] transition-colors ${
              pathname.startsWith("/dashboard/student/interview")
                ? "text-[#0E382B] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <Mic className="h-4 w-4" />
            <span>Interview</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
