import { getCurrentProfile } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const [profile, { data: institutions }, { data: departments }] = await Promise.all([
    getCurrentProfile(),
    supabase.from("institutions").select("id, name, short_name, location").order("name"),
    supabase.from("departments").select("id, institution_id, name, code").order("name"),
  ]);

  return (
    <OnboardingForm
      profile={profile}
      institutions={institutions || []}
      departments={departments || []}
    />
  );
}
