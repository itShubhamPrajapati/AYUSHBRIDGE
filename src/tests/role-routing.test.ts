import { describe, it, expect } from "vitest";
import { getRoleHome } from "@/lib/auth/authorization";
import type { AppRole } from "@/types/database.types";

describe("Deterministic Role-to-Dashboard Path Resolution", () => {
  it("routes student to /dashboard/student", () => {
    expect(getRoleHome("student")).toBe("/dashboard/student");
  });

  it("routes industry to /dashboard/industry", () => {
    expect(getRoleHome("industry")).toBe("/dashboard/industry");
  });

  it("routes faculty to /dashboard/faculty", () => {
    expect(getRoleHome("faculty")).toBe("/dashboard/faculty");
  });

  it("routes institution to /dashboard/institution", () => {
    expect(getRoleHome("institution")).toBe("/dashboard/institution");
  });

  it("routes admin to /dashboard/admin", () => {
    expect(getRoleHome("admin")).toBe("/dashboard/admin");
  });

  it("falls back to /dashboard/student for unknown roles", () => {
    expect(getRoleHome("unknown_role" as AppRole)).toBe("/dashboard/student");
  });
});
