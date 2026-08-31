import { requireAuthenticatedUser } from "@/lib/auth/authorization";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const profile = await requireAuthenticatedUser();

  return <ProfileForm profile={profile} />;
}
