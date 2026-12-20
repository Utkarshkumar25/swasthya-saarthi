import { describe, it, expect } from "vitest";
import fs from "node:fs";
import fixture from "./fixtures/rules";

describe("migration 0003 seed", () => {
  const sql = fs.readFileSync("migrations/0003_weather_rules.sql", "utf8");
  it("contains every rule id used by the tests and flags them SAMPLE", () => {
    for (const r of fixture) expect(sql).toContain(`'${r.id}'`);
    expect(sql.match(/, 1\)[,;]\s*$/gm)?.length).toBe(fixture.length);
  });
  it("never recommends a medicine", () => {
    expect(sql.toLowerCase()).not.toMatch(/paracetamol|aspirin|ibuprofen|antibiotic|tablet|\bmg\b/);
  });
});
