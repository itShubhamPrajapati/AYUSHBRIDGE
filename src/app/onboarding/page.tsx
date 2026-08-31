import { getCurrentProfile } from "@/lib/auth/authorization";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const profile = await getCurrentProfile();

  return <OnboardingForm profile={profile} />;
}
