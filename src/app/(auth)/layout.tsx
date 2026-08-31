import * as React from "react";
import Link from "next/link";
import { Sparkles, ArrowLeft, ShieldCheck, CheckCircle2, Award, BrainCircuit } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF7F0] text-[#18211E]">
      {/* Left Editorial Identity Panel */}
      <div className="lg:w-1/2 bg-[#0E382B] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-[#184F3E]">
        {/* Subtle Botanical Aura */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#C59B3F]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200/80 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Public Homepage</span>
          </Link>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#134838] text-white shadow-md border border-[#1F6E55]">
              <Sparkles className="h-6 w-6 text-[#E6C687]" />
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight font-serif text-[#FAF7F0]">
                AYUSH SkillBridge
              </div>
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-widest">
                Ministry of AYUSH &bull; SIH 26044
              </div>
            </div>
          </div>

          <div className="space-y-4 max-w-lg mt-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-serif tracking-tight text-white leading-tight">
              From Degree to <span className="text-[#E6C687]">Demonstrated Capability</span>.
            </h1>
            <p className="text-sm text-emerald-100/85 leading-relaxed">
              India&apos;s National Academia–Industry Skill Intelligence Platform for Ayurveda, Yoga, Unani, Siddha, and Homeopathy education, verifiable portfolios, internships, and clinical recruitment.
            </p>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="relative z-10 my-10 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
          <div className="p-3.5 rounded-xl bg-white/5 border border-emerald-700/40 backdrop-blur-sm space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E6C687]">
              <BrainCircuit className="h-4 w-4" />
              <span>Standardized Skill Genome</span>
            </div>
            <p className="text-[11px] text-emerald-100/75">
              Canonical AYUSH skill entities with proof-backed multi-level confidence scoring.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-emerald-700/40 backdrop-blur-sm space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E6C687]">
              <Award className="h-4 w-4" />
              <span>Deterministic Fit Engine</span>
            </div>
            <p className="text-[11px] text-emerald-100/75">
              Explainable math matching without AI hallucinations or arbitrary gatekeeping.
            </p>
          </div>
        </div>

        {/* Security & Invariant Footer */}
        <div className="relative z-10 pt-6 border-t border-emerald-800/60 flex items-center justify-between text-xs text-emerald-200/70">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>PostgreSQL RLS Multi-Tenant Security</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#E6C687]" />
            <span>Zero Mutation Invariants</span>
          </div>
        </div>
      </div>

      {/* Right Modern Form Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-parchment-pattern">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-8 shadow-xl shadow-stone-200/40 backdrop-blur-sm">
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-stone-500">
            Secure role-based access powered by Supabase Authentication &bull; Ministry of AYUSH
          </p>
        </div>
      </div>
    </div>
  );
}
