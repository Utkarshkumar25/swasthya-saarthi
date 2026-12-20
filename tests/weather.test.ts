import { describe, it, expect } from "vitest";
import { gridCell, heatIndexC, buildFeatures, evaluateRules, raiseLevel, type Features, type Rule, type OMForecast } from "../shared/weather";
import cfg from "../config/alerts.json";
import rulesSeed from "./fixtures/rules";

const base: Features = { month: 6, tmax_2d_min: 32, tmin_3d_min: 24, humidity: 50, heat_index_2d_min: 32, tavg_3d: 28, rain_past14_mm: 0, rain_next7_mm: 0, rain_max_day_mm: 0, aqi: 50, uv: 6, flood_flag: 0 };
const ids = (f: Partial<Features>, out: { disease_id: string; cases: number }[] = []) =>
  evaluateRules({ ...base, ...f }, rulesSeed, out, cfg.top_n).map((a) => a.rule_id);

function fakeForecast(past: number[], tmax: number[], tmin: number[], rain: number[]): OMForecast {
  const n = past.length + tmax.length;
  return {
    current: { relative_humidity_2m: 70 },
    daily: {
      time: Array.from({ length: n }, (_, i) => `2026-08-${String(i + 1).padStart(2, "0")}`),
      temperature_2m_max: [...past.map(() => 33), ...tmax], temperature_2m_min: [...past.map(() => 25), ...tmin],
      precipitation_sum: [...past, ...rain], uv_index_max: Array(n).fill(8),
    },
  };
}

describe("helpers", () => {
  it("grid cell is 0.1 degree", () => { expect(gridCell(22.5734, 88.3639, 0.1)).toEqual({ lat: 22.5, lon: 88.3, key: "22.5:88.3" }); });
  it("heat index equals temperature when cool and rises when hot and humid", () => {
    expect(heatIndexC(20, 80)).toBe(20);
    expect(heatIndexC(35, 70)).toBeGreaterThan(45);
  });
  it("raises one level and caps at red", () => { expect(raiseLevel("green")).toBe("yellow"); expect(raiseLevel("red")).toBe("red"); });
});

describe("buildFeatures", () => {
  const past = Array(14).fill(5); // 70 mm past
  const f = buildFeatures(fakeForecast(past, [41, 42, 38, 36, 35, 34, 33], [28, 28, 27, 26, 26, 25, 25], [0, 0, 0, 0, 0, 120, 0]), { current: { us_aqi: 210 } }, cfg);
  it("computes the window features", () => {
    expect(f.rain_past14_mm).toBe(70);
    expect(f.rain_next7_mm).toBe(120);
    expect(f.tmax_2d_min).toBe(41);
    expect(f.tmin_3d_min).toBe(27);
    expect(f.month).toBe(8);
    expect(f.aqi).toBe(210);
    expect(f.flood_flag).toBe(1);
    expect(f.humidity).toBe(70);
  });
  it("copes with missing air quality", () => { expect(buildFeatures(fakeForecast(past, [30,30,30,30,30,30,30],[22,22,22,22,22,22,22],[0,0,0,0,0,0,0]), null, cfg).aqi).toBeNull(); });
});

describe("rules", () => {
  it("no alert on a mild day", () => expect(ids({})).toEqual([]));
  it("heat: tmax >= 40 for 2 days", () => expect(ids({ tmax_2d_min: 41 })).toContain("heat"));
  it("heat: high heat index alone", () => expect(ids({ heat_index_2d_min: 45 })).toContain("heat"));
  it("vector-borne: rain + warm + humid", () => expect(ids({ rain_past14_mm: 80, tavg_3d: 28, humidity: 75 })).toContain("vector"));
  it("vector-borne: not when too cold", () => expect(ids({ rain_past14_mm: 80, tavg_3d: 15, humidity: 75 })).not.toContain("vector"));
  it("unknown humidity never matches a humidity rule", () => expect(ids({ rain_past14_mm: 80, tavg_3d: 28, humidity: null })).not.toContain("vector"));
  it("flood: water-borne", () => expect(ids({ flood_flag: 1 })).toContain("flood"));
  it("cold wave", () => expect(ids({ tmin_3d_min: 6 })).toContain("cold"));
  it("poor air", () => expect(ids({ aqi: 250 })).toContain("air"));
  it("humid heat", () => expect(ids({ tavg_3d: 31, humidity: 80 })).toContain("humid_heat"));
  it("post-monsoon field work", () => expect(ids({ month: 10, rain_past14_mm: 30 })).toContain("post_monsoon"));
  it("post-monsoon not in April", () => expect(ids({ month: 4, rain_past14_mm: 30 })).not.toContain("post_monsoon"));
  it("outbreak raises level one step", () => {
    const a = evaluateRules({ ...base, tmin_3d_min: 6 }, rulesSeed, [{ disease_id: "pneumonia", cases: 3 }], 5)[0];
    expect(a.base_level).toBe("orange"); expect(a.level).toBe("red"); expect(a.raised).toBe(true);
  });
  it("outbreak of an unrelated disease does not raise", () => {
    expect(evaluateRules({ ...base, tmin_3d_min: 6 }, rulesSeed, [{ disease_id: "dengue", cases: 9 }], 5)[0].level).toBe("orange");
  });
  it("sorts by level and keeps the top N", () => {
    const many: Rule[] = ["green", "red", "yellow", "orange", "yellow", "green"].map((l, i) => ({ ...rulesSeed[0], id: `r${i}`, conditions: { all: [["month", ">=", 1]] }, base_level: l as Rule["base_level"] }));
    const out = evaluateRules(base, many, [], 3);
    expect(out.map((a) => a.level)).toEqual(["red", "orange", "yellow"]);
  });
  it("in-operator", () => {
    const r: Rule = { ...rulesSeed[0], id: "x", conditions: { all: [["month", "in", [3, 4]]] } };
    expect(evaluateRules({ ...base, month: 4 }, [r], [], 5)).toHaveLength(1);
    expect(evaluateRules({ ...base, month: 5 }, [r], [], 5)).toHaveLength(0);
  });
});
