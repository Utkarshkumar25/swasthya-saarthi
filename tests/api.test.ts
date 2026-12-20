import { describe, it, expect } from "vitest";
import { app } from "../apps/api/src/index";

describe("api", () => {
  it("health works and sets security headers", async () => {
    const r = await app.request("/api/health");
    expect(r.status).toBe(200);
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
  });
  it("meta falls back to SAMPLE when the DB is missing", async () => {
    const r = await app.request("/api/meta", {}, {} as never);
    const j = (await r.json()) as { sample: boolean; db: boolean };
    expect(j.sample).toBe(true);
    expect(j.db).toBe(false);
  });
  it("unknown route 404s as JSON", async () => {
    expect((await app.request("/api/nope")).status).toBe(404);
  });
});
