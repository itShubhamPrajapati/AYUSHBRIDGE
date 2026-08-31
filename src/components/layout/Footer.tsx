import { Badge } from "@/components/ui/badge";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">
                AYUSH SkillBridge
              </span>
              <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-800">
                SIH26044
              </Badge>
            </div>
            <p className="text-xs text-slate-500 text-center md:text-left">
              From Degree to Demonstrated Capability &bull; Ministry of AYUSH Academia–Industry Skill Intelligence Platform
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
            <span>Evidence-Based Skill Intelligence</span>
            <span>&bull;</span>
            <span>Deterministic Matching</span>
            <span>&bull;</span>
            <span>Strict Row-Level Security</span>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} AYUSH SkillBridge. Ministry of AYUSH &bull; Smart India Hackathon. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
