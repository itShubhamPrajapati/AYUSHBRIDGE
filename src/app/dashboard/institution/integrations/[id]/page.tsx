import { redirect, notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { IntegrationConnectionDetailView } from "./integration-connection-detail-view";

interface IntegrationDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Integration Connection Details & Audit | AYUSH SkillBridge",
  description: "View sync run logs, external entity mappings, and payload hash change history.",
};

export default async function IntegrationConnectionDetailPage({ params }: IntegrationDetailPageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("integration_connections")
    .select(`
      *,
      integration_providers (
        *
      ),
      integration_sync_runs (
        *
      ),
      integration_external_records (
        *
      )
    `)
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  // Security check: verify owner or admin
  if (profile.role !== "admin" && data.owner_profile_id !== profile.id) {
    redirect("/dashboard/institution/integrations");
  }

  return <IntegrationConnectionDetailView connection={data} />;
}
