// Pure functions: weather -> features -> alerts. No I/O, so they are easy to test (ALGORITHM.md 3.2).
export type Level = "green" | "yellow" | "orange" | "red";
export const LEVELS: Level[] = ["green", "yellow", "orange", "red"];
export const raiseLevel = (l: Level): Level => LEVELS[Math.min(LEVELS.indexOf(l) + 1, 3)];

export interface OMForecast {
  current?: { relative_humidity_2m?: number | null; temperature_2m?: number | null };
  daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[]; uv_index_max: number[] };
}
export interface OMAir { current?: { us_aqi?: number | null } }
export interface Features {
  month: number; tmax_2d_min: number; tmin_3d_min: number; humidity: number | null; heat_index_2d_min: number; tavg_3d: number;
  rain_past14_mm: number; rain_next7_mm: number; rain_max_day_mm: number; aqi: number | null; uv: number | null; flood_flag: 0 | 1;
}
export type Op = ">=" | "<=" | ">" | "<" | "==" | "in";
export type Cond = [keyof Features, Op, number | number[]];
export interface Rule {
  id: string; conditions: { all?: Cond[]; any?: Cond[] };
  diseases: { id: string; name_en: string; name_hi: string }[];
  base_level: Level; why_en: string; why_hi: string; precautions_en: string[]; precautions_hi: string[]; vulnerable: string[];
}
export interface Alert {
  rule_id: string; level: Level; base_level: Level; raised: boolean; diseases: Rule["diseases"];
  why_en: string; why_hi: string; precautions_en: string[]; precautions_hi: string[]; vulnerable: string[];
}

export function gridCell(lat: number, lon: number, step: number) {
  const snap = (x: number) => Math.round((Math.floor(x / step + 1e-9) * step) * 1e4) / 1e4;
  const la = snap(lat), lo = snap(lon);
  return { lat: la, lon: lo, key: `${la.toFixed(1)}:${lo.toFixed(1)}` };
}

/** Rothfusz regression (NWS). Input and output in degrees C. Below 27 C the heat index is just the temperature. */
export function heatIndexC(tC: number, rh: number | null): number {
  if (rh == null || tC < 27) return tC;
  const T = tC * 9 / 5 + 32, R = rh;
  const hi = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R - 0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
  return Math.round(((hi - 32) * 5 / 9) * 10) / 10;
}

const min = (a: number[]) => Math.min(...a), sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export function buildFeatures(f: OMForecast, air: OMAir | null, cfg: { flood_daily_mm: number; forecast_days: number }): Features {
  const d = f.daily, today = d.time.length - cfg.forecast_days; // past days come first
  const fut = <T,>(arr: T[]) => arr.slice(today);
  const tmax = fut(d.temperature_2m_max), tmin = fut(d.temperature_2m_min), rain = fut(d.precipitation_sum);
  const rh = f.current?.relative_humidity_2m ?? null;
  const hi = tmax.slice(0, 2).map((t) => heatIndexC(t, rh));
  const avg3 = tmax.slice(0, 3).map((t, i) => (t + tmin[i]) / 2);
  const uv = fut(d.uv_index_max).slice(0, 3).filter((x) => x != null);
  return {
    month: parseInt(d.time[today].slice(5, 7), 10),
    tmax_2d_min: min(tmax.slice(0, 2)), tmin_3d_min: min(tmin.slice(0, 3)), humidity: rh,
    heat_index_2d_min: min(hi), tavg_3d: Math.round(sum(avg3) / avg3.length * 10) / 10,
    rain_past14_mm: Math.round(sum(d.precipitation_sum.slice(Math.max(0, today - 14), today)) * 10) / 10,
    rain_next7_mm: Math.round(sum(rain) * 10) / 10, rain_max_day_mm: Math.max(...rain),
    aqi: air?.current?.us_aqi ?? null, uv: uv.length ? Math.max(...uv) : null,
    flood_flag: Math.max(...rain) >= cfg.flood_daily_mm ? 1 : 0,
  };
}

function test(f: Features, [name, op, v]: Cond): boolean {
  const x = f[name];
  if (x == null) return false; // unknown value never matches
  switch (op) {
    case ">=": return x >= (v as number); case "<=": return x <= (v as number);
    case ">": return x > (v as number); case "<": return x < (v as number);
    case "==": return x === v; case "in": return (v as number[]).includes(x as number);
  }
}
export const ruleMatches = (f: Features, r: Rule) =>
  (!r.conditions.all || r.conditions.all.every((c) => test(f, c))) && (!r.conditions.any || r.conditions.any.some((c) => test(f, c))) &&
  Boolean(r.conditions.all || r.conditions.any);

export function evaluateRules(f: Features, rules: Rule[], outbreaks: { disease_id: string; cases: number }[], topN: number): Alert[] {
  const active = new Set(outbreaks.filter((o) => o.cases > 0).map((o) => o.disease_id));
  return rules.filter((r) => ruleMatches(f, r)).map((r) => {
    const raised = r.diseases.some((d) => active.has(d.id));
    const { conditions: _c, ...rest } = r;
    return { rule_id: r.id, ...rest, base_level: r.base_level, level: raised ? raiseLevel(r.base_level) : r.base_level, raised };
  }).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level)).slice(0, topN) as Alert[];
}
