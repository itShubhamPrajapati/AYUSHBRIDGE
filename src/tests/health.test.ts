import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns status 200 with expected health contract", async () => {
    const response = await GET();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("status", "ok");
    expect(body).toHaveProperty("service", "ayush-skillbridge");
    expect(body).toHaveProperty("timestamp");
    expect(body).toHaveProperty("environment");

    // Ensure timestamp is valid ISO string
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);

    // Verify cache control header
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
  });
});
