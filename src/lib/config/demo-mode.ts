/**
 * AYUSH SkillBridge (SIH 26044) — Server-Side Demo Mode Configuration
 * 
 * Provides an explicit, server-controlled mechanism for judge and presentation demonstration flows.
 * Server environment variables control demo mode; it is NEVER inferred from client headers or parameters.
 */

export const SEEDED_SIH_DEMO_OPPORTUNITY_ID = "99999999-0000-0000-0000-000000000001";

/**
 * Checks if server-side demo mode is enabled via environment variables.
 */
export function isDemoModeEnabled(): boolean {
  if (process.env.DEMO_MODE !== undefined) {
    return process.env.DEMO_MODE === "true" || process.env.DEMO_MODE === "1";
  }
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== undefined) {
    return process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEMO_MODE === "1";
  }
  // Default to enabled in non-production environments for presentation safety
  return process.env.NODE_ENV !== "production";
}

/**
 * Evaluates whether a target opportunity qualifies for the demo-only direct apply override.
 * 
 * Strict Multi-Factor Gating Invariants:
 * 1. Server-side demo mode must be enabled (isDemoModeEnabled() === true).
 * 2. Target opportunity ID must strictly match the seeded SIH demo opportunity ID.
 * 3. Opportunity must have is_demo === true in the database.
 * 
 * For all production and non-demo opportunities, this function strictly returns false.
 */
export function isDemoApplyOverrideEligible(opportunity: {
  id: string;
  is_demo?: boolean | null;
}): boolean {
  if (!isDemoModeEnabled()) {
    return false;
  }
  return opportunity.id === SEEDED_SIH_DEMO_OPPORTUNITY_ID && Boolean(opportunity.is_demo);
}
