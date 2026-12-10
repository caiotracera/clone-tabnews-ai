import { describe, expect, inject, it } from "vitest";

const BASE_URL = inject("baseUrl");

describe("GET /api/v1/status", () => {
  it("returns the current time and the database status", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);
    expect(response.status).toBe(200);

    const body = await response.json();

    expect(new Date(body.updated_at).toISOString()).toBe(body.updated_at);
    expect(body.dependencies.database).toEqual({
      version: "19.0",
      max_connections: 100,
      opened_connections: 1,
    });
  });

  it("has no assertions on purpose", async () => {
    await fetch(`${BASE_URL}/api/v1/status`);
  });
});
