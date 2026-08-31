import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/authorization";
import { CreateCollaborationForm } from "./create-collaboration-form";

export default async function IndustryCreateCollaborationPage() {
  await requireRole("industry");

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <Link
          href="/dashboard/industry/collaboration"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Collaborations
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
          Create Faculty Collaboration Opportunity
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          Post industrial training programs, faculty internships, FDPs, consultancies, or collaborative research initiatives.
        </p>
      </div>

      <CreateCollaborationForm />
    </div>
  );
}
