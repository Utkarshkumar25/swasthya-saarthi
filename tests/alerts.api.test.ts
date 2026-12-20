import { describe, it, expect, vi, afterEach } from "vitest";
import { app } from "../apps/api/src/index";
import rules from "./fixtures/rules";

const dayN = 21;
const forecast = (tmax: number) => ({
  current: { relative_humidity_2m: 40 },
  daily: { time: Array.from({ length: dayN }, (_, i) => `2026-05-${String(i + 1).padStart(2, "0")}`),
    temperature_2m_max: Array(dayN).fill(tmax), temperature_2m_min: Array(dayN).fill(28), precipitation_sum: Array(dayN).fill(0), uv_index_max: Array(dayN).fill(11) },
});

function env(opts: { cached?: unknown; outbreaks?: { disease_id: string; cases: number }[] } = {}) {
  const kv = new Map<string, string>();
  if (opts.cached) kv.set("w:22.5:88.3", JSON.stringify(opts.cached));
  return {
    kv,
    env: {
      CACHE: { get: async (k: string) => (kv.has(k) ? JSON.parse(kv.get(k)!) : null), put: async (k: string, v: string) => void kv.set(k, v) },
      DB: { prepare: (sql: string) => ({ bind: () => ({
        all: async () => ({ results: sql.includes("weather_rules") ? rules.map((r) => ({ id: r.id, conditions_json: JSON.stringify(r.conditions), diseases_json: JSON.stringify(r.diseases), base_level: r.base_level, why_en: "", why_hi: "", precautions_en: "[]", precautions_hi: "[]", vulnerable_json: "[]" })) : (opts.outbreaks ?? []) }),
        first: async () => ({ latest: null }),
      }), all: async () => ({ results: rules.map((r) => ({ id: r.id, conditions_json: JSON.stringify(r.conditions), diseases_json: JSON.stringify(r.diseases), base_level: r.base_level, why_en: "", why_hi: "", precautions_en: "[]", precautions_hi: "[]", vulnerable_json: "[]" })) }),
      first: async () => ({ latest: null }) }) },
    },
  };
}
const okFetch = (tmax: number) => vi.fn(async (url: string) => new Response(JSON.stringify(String(url).includes("air-quality") ? { current: { us_aqi: 80 } } : forecast(tmax)), { status: 200 }));
afterEach(() => vi.unstubAllGlobals());

describe("GET /api/alerts", () => {
  it("rejects bad coordinates", async () => { expect((await app.request("/api/alerts?lat=abc&lon=1", {}, env().env as never)).status).toBe(400); });
  it("rejects coordinates outside India", async () => { expect((await app.request("/api/alerts?lat=51&lon=0", {}, env().env as never)).status).toBe(400); });
  it("fetches, caches in KV and returns a heat alert", async () => {
    const f = okFetch(42); vi.stubGlobal("fetch", f);
    const e = env();
    const j: any = await (await app.request("/api/alerts?lat=22.57&lon=88.36", {}, e.env as never)).json();
    expect(j.alerts.map((a: any) => a.rule_id)).toContain("heat");
    expect(j.stale).toBe(false);
    expect(e.kv.has("w:22.5:88.3")).toBe(true);
    await app.request("/api/alerts?lat=22.57&lon=88.36", {}, e.env as never);
    expect(f).toHaveBeenCalledTimes(2); // 2 upstream calls (forecast + air) on the first request only
  });
  it("uses stale cache with an as-of time when the upstream fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
    const old = Date.now() - 3 * 3600_000;
    const j: any = await (await app.request("/api/alerts?lat=22.57&lon=88.36", {}, env({ cached: { fetched_at: old, forecast: forecast(42), air: null } }).env as never)).json();
    expect(j.stale).toBe(true); expect(j.as_of).toBe(old); expect(j.alerts.length).toBeGreaterThan(0);
  });
  it("reports weather_available=false when there is no cache and no network", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
    const j: any = await (await app.request("/api/alerts?lat=22.57&lon=88.36", {}, env().env as never)).json();
    expect(j.weather_available).toBe(false); expect(j.alerts).toEqual([]);
  });
});
