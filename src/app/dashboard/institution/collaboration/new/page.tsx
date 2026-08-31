import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/authorization";
import { CreateCollaborationForm } from "@/app/dashboard/industry/collaboration/new/create-collaboration-form";

export default async function InstitutionCreateCollaborationPage() {
  await requireRole("institution");

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <Link
          href="/dashboard/institution/collaboration"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Institutional Collaborations
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Create Institutional Collaboration / FDP
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Launch National Faculty Development Programs (FDPs), workshops, or research initiatives.
        </p>
      </div>

      <CreateCollaborationForm />
    </div>
  );
}
