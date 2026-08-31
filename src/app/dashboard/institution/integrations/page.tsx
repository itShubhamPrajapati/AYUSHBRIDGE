import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/authorization";
import {
  getIntegrationProvidersAction,
  getInstitutionConnectionsAction,
} from "@/lib/integrations/actions";
import { InstitutionIntegrationsView } from "./institution-integrations-view";

export const metadata = {
  title: "External Integrations Hub | AYUSH SkillBridge",
  description: "Synchronize external LMS learning courses, Sector Skill Council certifications, and SIS/ERP records.",
};

export default async function InstitutionIntegrationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const [provRes, connRes] = await Promise.all([
    getIntegrationProvidersAction(),
    getInstitutionConnectionsAction(),
  ]);

  const providers = provRes.success && provRes.data ? provRes.data : [];
  const connections = connRes.success && connRes.data ? connRes.data : [];

  return <InstitutionIntegrationsView providers={providers} connections={connections} />;
}
