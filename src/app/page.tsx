import Link from "next/link";
import {
  ShieldCheck,
  BrainCircuit,
  Building2,
  Briefcase,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Leaf,
  CheckCircle2,
  Lock,
  Layers,
  Search,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AyushBadge, AyushCard, AyushCardHeader, AyushCardTitle, AyushCardDescription, AyushCardContent } from "@/components/ayush";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-parchment-pattern">
      <Header />
      <main className="flex-1 flex flex-col gap-16 sm:gap-24 py-8 sm:py-16 md:py-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative" aria-labelledby="hero-title">
        {/* Subtle Botanical Ambient Aura */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 rounded-full border border-[#184F3E]/20 bg-[#0E382B]/10 px-4 py-1.5 text-xs font-semibold text-[#0E382B] mb-6 shadow-sm">
          <Leaf className="h-3.5 w-3.5 text-[#18634B]" aria-hidden="true" />
          <span>Ministry of AYUSH &bull; SIH26044 Academia–Industry Skill Ecosystem</span>
        </div>

        <h1
          id="hero-title"
          className="text-4xl font-extrabold tracking-tight text-[#11221A] sm:text-5xl md:text-6xl lg:text-7xl font-serif leading-[1.15]"
        >
          Bridging <span className="text-[#0E382B] underline decoration-[#C59B3F]/50 decoration-wavy decoration-1 underline-offset-8">AYUSH Academia</span> with Industry
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-stone-600 leading-relaxed font-sans">
          Discover your verified skills, build your professional profile, learn from industry leaders, and connect with meaningful opportunities across Ayurveda, Yoga, Unani, Siddha, and Homeopathy.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link href="/login">
            <Button size="lg" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-sm px-7 py-6 rounded-2xl shadow-md gap-2.5 transition-transform duration-150 hover:scale-[1.02]">
              <BrainCircuit className="h-4 w-4 text-[#E6C687]" />
              <span>Build Your Skill Genome</span>
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="font-semibold text-sm px-6 py-6 rounded-2xl border-stone-300 bg-white/95 text-stone-800 hover:bg-stone-100">
              <Search className="h-4 w-4 mr-1 text-[#B85D38]" />
              <span>Explore Opportunities</span>
            </Button>
          </Link>
        </div>

        {/* Quick Demo Credentials Badge Bar */}
        <div className="mt-10 mx-auto max-w-3xl p-4 rounded-2xl border border-stone-200/80 bg-white/95 backdrop-blur shadow-sm text-xs">
          <div className="flex items-center justify-center gap-2 font-bold text-[#0E382B] mb-2">
            <Sparkles className="h-3.5 w-3.5 text-[#C59B3F]" />
            <span>Interactive Demo Personas &bull; Password: <code className="text-[#B85D38] font-mono font-bold bg-amber-50 px-1.5 py-0.5 rounded">Demo@12345</code></span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-600">
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 font-mono border border-stone-200/60">Student: demo.student1@ayush-demo.in</span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 font-mono border border-stone-200/60">Industry: demo.industry1@ayush-demo.in</span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 font-mono border border-stone-200/60">Faculty: demo.faculty1@ayush-demo.in</span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 font-mono border border-stone-200/60">Institution: demo.institution1@ayush-demo.in</span>
          </div>
        </div>
      </section>

      {/* Trust & Verification Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-2xl border border-stone-200/80 bg-white shadow-sm flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-100/70 text-[#0E382B]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#14261C]">Verified Skills</div>
              <div className="text-xs text-stone-500 mt-0.5">Clinical OSCE & proof-backed genome</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-stone-200/80 bg-white shadow-sm flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-100/70 text-[#8A661C]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#14261C]">Industry Roles</div>
              <div className="text-xs text-stone-500 mt-0.5">100% deterministic job matching</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-stone-200/80 bg-white shadow-sm flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-teal-100/70 text-[#18634B]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#14261C]">Academic Collab</div>
              <div className="text-xs text-stone-500 mt-0.5">FDP & joint research programs</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-stone-200/80 bg-white shadow-sm flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-orange-100/70 text-[#9E4622]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#14261C]">Secure Portfolio</div>
              <div className="text-xs text-stone-500 mt-0.5">Granular privacy & unguessable links</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Portals Ecosystem Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <AyushBadge variant="forest" size="md" className="mb-2">
            Multi-Tenant Ecosystem
          </AyushBadge>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#14261C] sm:text-3xl font-serif">
            Four Dedicated Workspaces, One Authoritative Genome
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-stone-600">
            Engineered with strict Row-Level Security (RLS) for all four AYUSH academia-industry personas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Student Portal */}
          <AyushCard className="border-t-4 border-t-[#0E382B] hover:shadow-md transition-shadow">
            <AyushCardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100/80 text-[#0E382B] shadow-sm">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <AyushCardTitle className="text-base font-bold">Student Portal</AyushCardTitle>
              <AyushCardDescription className="text-xs">
                Clinical portfolio, skill genome & direct apply
              </AyushCardDescription>
            </AyushCardHeader>
            <AyushCardContent className="space-y-2 text-xs text-stone-600">
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-emerald-600" /> Standardized Skill Genome</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-emerald-600" /> Clinical OSCE Assessments</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-emerald-600" /> 100% Match Direct Apply</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-emerald-600" /> Adaptive AI Mock Interview</p>
            </AyushCardContent>
          </AyushCard>

          {/* Industry Portal */}
          <AyushCard className="border-t-4 border-t-[#B85D38] hover:shadow-md transition-shadow">
            <AyushCardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100/80 text-[#9E4622] shadow-sm">
                <Briefcase className="h-5 w-5" />
              </div>
              <AyushCardTitle className="text-base font-bold">Industry Portal</AyushCardTitle>
              <AyushCardDescription className="text-xs">
                Talent intelligence & candidate shortlisting
              </AyushCardDescription>
            </AyushCardHeader>
            <AyushCardContent className="space-y-2 text-xs text-stone-600">
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-orange-600" /> Post AYUSH Openings</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-orange-600" /> Candidate 360° Dossiers</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-orange-600" /> Recruitment Funnel Analytics</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-orange-600" /> Publish Learning Programs</p>
            </AyushCardContent>
          </AyushCard>

          {/* Faculty Portal */}
          <AyushCard className="border-t-4 border-t-[#C59B3F] hover:shadow-md transition-shadow">
            <AyushCardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-[#8A661C] shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <AyushCardTitle className="text-base font-bold">Faculty Portal</AyushCardTitle>
              <AyushCardDescription className="text-xs">
                FDP, joint research & industry attachments
              </AyushCardDescription>
            </AyushCardHeader>
            <AyushCardContent className="space-y-2 text-xs text-stone-600">
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-amber-600" /> 10 Collaboration Modalities</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-amber-600" /> FDP Credits & Certifications</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-amber-600" /> Industrial Training Immersion</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-amber-600" /> Direct Application Workflow</p>
            </AyushCardContent>
          </AyushCard>

          {/* Institution Portal */}
          <AyushCard className="border-t-4 border-t-[#18634B] hover:shadow-md transition-shadow">
            <AyushCardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100/80 text-[#18634B] shadow-sm">
                <Building2 className="h-5 w-5" />
              </div>
              <AyushCardTitle className="text-base font-bold">Institution Portal</AyushCardTitle>
              <AyushCardDescription className="text-xs">
                Curriculum analytics & placement readiness
              </AyushCardDescription>
            </AyushCardHeader>
            <AyushCardContent className="space-y-2 text-xs text-stone-600">
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-teal-600" /> Department Skill Benchmarks</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-teal-600" /> Placement-Ready Cohorts</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-teal-600" /> Demand vs Supply Curves</p>
              <p className="flex items-center gap-1.5"><Leaf className="h-3 w-3 text-teal-600" /> Sanitized Executive CSV Export</p>
            </AyushCardContent>
          </AyushCard>
        </div>
      </section>

      {/* Key Technical Features Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0E382B] via-[#134838] to-[#0A261D] text-white p-8 sm:p-12 border border-[#184F3E] shadow-xl relative overflow-hidden">
          <div className="max-w-3xl mb-8 relative z-10">
            <AyushBadge variant="gold" size="sm" className="mb-3 font-semibold text-[#F6E2B3] bg-[#C59B3F]/20 border-[#C59B3F]/40">
              Core Technical Guarantees
            </AyushBadge>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
              Adaptive AI Intelligence + Deterministic Verification Invariants
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 leading-relaxed">
              Every skill level is anchored in verified clinical and academic evidence. AI provides advisory conversational coaching, while all unlock decisions remain 100% deterministic and rule-governed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs relative z-10">
            <div className="p-5 rounded-2xl bg-white/10 backdrop-blur border border-emerald-700/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <Sparkles className="h-4 w-4 text-[#E6C687]" />
                <span>Adaptive AI Career Coach</span>
              </div>
              <p className="text-emerald-100/80 leading-relaxed text-xs">
                Context-aware domain mock interviews powered by Google Gemini and failover AI orchestrator, strictly advisory with zero selection or database mutation authority.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/10 backdrop-blur border border-emerald-700/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <Layers className="h-4 w-4 text-[#E6C687]" />
                <span>Standardized Skill Genome</span>
              </div>
              <p className="text-emerald-100/80 leading-relaxed text-xs">
                Canonical AYUSH taxonomy categorizing clinical, pharmacology, yoga, and diagnostic competencies into verifiable proficiency levels.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/10 backdrop-blur border border-emerald-700/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <ShieldCheck className="h-4 w-4 text-[#E6C687]" />
                <span>Deterministic Match Engine</span>
              </div>
              <p className="text-emerald-100/80 leading-relaxed text-xs">
                Mathematical matching formula evaluating weighted skill compatibility with independent verified evidence and academic eligibility gating.
              </p>
            </div>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </div>
  );
}
