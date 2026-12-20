import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("apps/web/src/i18n");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
const load = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Record<string, string>;

describe("i18n", () => {
  it("has hi and en", () => expect(files).toEqual(expect.arrayContaining(["hi.json", "en.json"])));
  it("every language has exactly the same keys as en.json", () => {
    const base = Object.keys(load("en.json")).sort();
    for (const f of files) expect(Object.keys(load(f)).sort(), f).toEqual(base);
  });
  it("no empty strings", () => {
    for (const f of files) for (const [k, v] of Object.entries(load(f))) expect(v.trim(), `${f}:${k}`).not.toBe("");
  });
});
