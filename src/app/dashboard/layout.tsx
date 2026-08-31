import * as React from "react";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { DashboardShell } from "./dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();

  return <DashboardShell profile={profile}>{children}</DashboardShell>;
}
