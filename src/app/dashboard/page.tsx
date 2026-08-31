import { redirect } from "next/navigation";
import { getCurrentProfile, getRoleHome } from "@/lib/auth/authorization";

export default async function DashboardRootPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }

  redirect(getRoleHome(profile.role));
}
