import Link from "next/link";
import {
  BrainCircuit,
  Award,
  Building2,
  Lock,
  Briefcase,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushEvidenceBadge,
} from "@/components/ayush";
import { getPublicDigitalPortfolioAction } from "@/lib/portfolio/actions";

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ shareToken: string }>;
}) {
  const { shareToken } = await params;
  const res = await getPublicDigitalPortfolioAction(shareToken);

  if (!res.success || !res.publicPortfolio) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center p-6 bg-parchment-pattern">
        <AyushCard className="p-8 max-w-md text-center space-y-4 shadow-xl">
          <div className="p-3.5 bg-stone-100 rounded-2xl w-14 h-14 flex items-center justify-center mx-auto text-stone-500">
            <Lock className="h-7 w-7 text-[#B85D38]" />
          </div>
          <h2 className="text-lg font-bold text-[#14261C]">Private Digital Portfolio</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            This AYUSH student portfolio is set to private mode or the cryptographic share token is invalid.
          </p>
          <div className="pt-2">
            <Link href="/" className="text-xs font-bold text-[#0E382B] hover:underline">
              Return to AYUSH SkillBridge Home
            </Link>
          </div>
        </AyushCard>
      </div>
    );
  }

  const p = res.publicPortfolio;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#14261C] p-4 sm:p-8 bg-parchment-pattern">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Brand Header */}
        <header className="flex items-center justify-between border-b border-stone-200/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#0E382B] flex items-center justify-center text-[#E6C687] font-extrabold text-sm shadow-sm border border-[#184F3E]">
              AS
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-[#14261C] block">
                AYUSH SkillBridge
              </span>
              <span className="text-[10px] text-stone-500 block font-medium">Verified Digital Credential & Portfolio</span>
            </div>
          </div>

          <AyushEvidenceBadge type="certification" label="Verified Platform Record" size="sm" />
        </header>

        {/* Hero Profile Card */}
        <AyushCard className="p-6 sm:p-8 shadow-sm space-y-4 border-emerald-900/20">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AyushBadge variant="forest" size="sm">
                Verified Candidate Profile
              </AyushBadge>
              <AyushBadge variant="parchment" size="sm">
                {p.academicProfile?.program || "AYUSH Scholar"}
              </AyushBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14261C]">
              {p.profile.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
              {p.profile.bio || "AYUSH Healthcare Candidate & Clinical Scholar"}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-500 flex-wrap pt-3 border-t border-stone-100">
            <span className="flex items-center gap-1 font-semibold text-stone-700">
              <Building2 className="h-3.5 w-3.5 text-[#0E382B]" />
              <span>{p.institutionName}</span>
            </span>
            <span>&bull;</span>
            <span>{p.academicProfile?.program}</span>
            {p.showCgpa && p.academicProfile?.cgpa && (
              <>
                <span>&bull;</span>
                <span className="font-bold text-[#0E382B]">
                  CGPA: {p.academicProfile.cgpa}
                </span>
              </>
            )}
          </div>
        </AyushCard>

        {/* Verified Skill Genome */}
        <AyushCard className="p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
            <div>
              <AyushCardTitle className="text-base flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-[#0E382B]" />
                <span>Verified Clinical Skill Genome</span>
              </AyushCardTitle>
              <AyushCardDescription>
                Competencies benchmarked through standardized OSCE evaluations and clinical ward logs
              </AyushCardDescription>
            </div>
            <AyushBadge variant="forest" size="sm">
              {p.skills.length} Demonstrated
            </AyushBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {p.skills.map((sk, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#14261C]">{sk.name}</span>
                  <AyushBadge variant="forest" size="sm" className="capitalize">
                    {sk.level}
                  </AyushBadge>
                </div>
                <div className="flex justify-between text-[11px] text-stone-500 font-medium">
                  <span className="flex items-center gap-1 text-[#0E382B]">
                    <Sparkles className="h-3 w-3" /> {sk.confidence_score}% Confidence
                  </span>
                  <span>{sk.verifiedEvidenceCount} Verified Evidence</span>
                </div>
              </div>
            ))}
          </div>
        </AyushCard>

        {/* Projects Showcase */}
        {p.projects && p.projects.length > 0 && (
          <AyushCard className="p-6 sm:p-7 shadow-sm space-y-4">
            <div className="border-b border-stone-200/70 pb-3">
              <AyushCardTitle className="text-base flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-[#B85D38]" />
                <span>Featured Projects & Studies</span>
              </AyushCardTitle>
            </div>

            <div className="space-y-3">
              {p.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#14261C]">{proj.title}</h3>
                    <AyushBadge
                      variant={proj.verification_status === "verified" ? "forest" : "parchment"}
                      size="sm"
                    >
                      {proj.verification_status === "verified" ? "Verified Record" : "Self-reported"}
                    </AyushBadge>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{proj.description}</p>
                  <div className="text-[11px] text-stone-500 flex items-center justify-between pt-1 font-medium">
                    <span>
                      {proj.role} {proj.organization_name ? `&bull; ${proj.organization_name}` : ""}
                    </span>
                    {proj.project_url && (
                      <a
                        href={proj.project_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0E382B] hover:underline font-bold flex items-center gap-1"
                      >
                        <span>Project URL</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AyushCard>
        )}

        {/* Honors & Achievements */}
        {p.achievements && p.achievements.length > 0 && (
          <AyushCard className="p-6 sm:p-7 shadow-sm space-y-4">
            <div className="border-b border-stone-200/70 pb-3">
              <AyushCardTitle className="text-base flex items-center gap-2">
                <Award className="h-5 w-5 text-[#C59B3F]" />
                <span>Honors & Achievements</span>
              </AyushCardTitle>
            </div>

            <div className="space-y-3">
              {p.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-4 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#14261C]">{ach.title}</h3>
                    <AyushBadge
                      variant={ach.verification_status === "verified" ? "gold" : "parchment"}
                      size="sm"
                    >
                      {ach.verification_status === "verified" ? "Verified" : "Self-reported"}
                    </AyushBadge>
                  </div>
                  <p className="text-xs text-stone-600">{ach.description}</p>
                  <div className="text-[11px] text-stone-500 font-medium">Issuer: {ach.issuer}</div>
                </div>
              ))}
            </div>
          </AyushCard>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-stone-400 pt-6 border-t border-stone-200/80 font-medium">
          Powered by AYUSH SkillBridge &bull; National Evidence-Based AYUSH Capability Registry
        </footer>
      </div>
    </div>
  );
}
