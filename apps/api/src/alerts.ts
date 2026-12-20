import { z } from "zod";
import cfg from "../../../config/alerts.json";
import { buildFeatures, evaluateRules, gridCell, type Alert, type OMAir, type OMForecast, type Rule } from "../../../shared/weather";
import type { Env } from "./env";

const Query = z.object({ lat: z.coerce.number(), lon: z.coerce.number(), district: z.string().max(80).optional() })
  .refine((q) => q.lat >= cfg.india_bounds.min_lat && q.lat <= cfg.india_bounds.max_lat && q.lon >= cfg.india_bounds.min_lon && q.lon <= cfg.india_bounds.max_lon, "outside India");

interface Cached { fetched_at: number; forecast: OMForecast; air: OMAir | null }

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`upstream ${r.status}`);
  return r.json() as Promise<T>;
}

export async function getWeather(env: Env, lat: number, lon: number, now = Date.now()): Promise<{ data: Cached; stale: boolean; key: string } | null> {
  const cell = gridCell(lat, lon, cfg.grid_degrees), key = `w:${cell.key}`;
  const cached = (await env.CACHE.get(key, "json").catch(() => null)) as Cached | null;
  if (cached && now - cached.fetched_at < cfg.cache_minutes * 60_000) return { data: cached, stale: false, key };
  try {
    // Query at the cell centre so everyone in a cell shares one cache entry
    const la = cell.lat + cfg.grid_degrees / 2, lo = cell.lon + cfg.grid_degrees / 2;
    const [forecast, air] = await Promise.all([
      getJson<OMForecast>(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&past_days=${cfg.past_days}&forecast_days=${cfg.forecast_days}&timezone=Asia%2FKolkata`),
      getJson<OMAir>(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${la}&longitude=${lo}&current=us_aqi&timezone=Asia%2FKolkata`).catch(() => null),
    ]);
    const data: Cached = { fetched_at: now, forecast, air };
    await env.CACHE.put(key, JSON.stringify(data), { expirationTtl: cfg.stale_keep_hours * 3600 }).catch(() => {});
    return { data, stale: false, key };
  } catch {
    return cached ? { data: cached, stale: true, key } : null; // last good copy, shown with its "as of" time
  }
}

interface RuleRow { id: string; conditions_json: string; diseases_json: string; base_level: Rule["base_level"]; why_en: string; why_hi: string; precautions_en: string; precautions_hi: string; vulnerable_json: string }
const toRule = (r: RuleRow): Rule => ({ id: r.id, conditions: JSON.parse(r.conditions_json), diseases: JSON.parse(r.diseases_json), base_level: r.base_level, why_en: r.why_en, why_hi: r.why_hi, precautions_en: JSON.parse(r.precautions_en), precautions_hi: JSON.parse(r.precautions_hi), vulnerable: JSON.parse(r.vulnerable_json) });

export async function handleAlerts(env: Env, params: Record<string, string | undefined>, now = Date.now()) {
  const q = Query.safeParse(params);
  if (!q.success) return { status: 400, body: { error: "bad_request" } };
  const { lat, lon, district } = q.data;

  const rules = await env.DB.prepare("SELECT * FROM weather_rules").all<RuleRow>().then((r) => r.results.map(toRule)).catch(() => null);
  if (!rules) return { status: 503, body: { error: "rules_unavailable" } };

  const since = new Date(now - cfg.outbreak_window_days * 86_400_000).toISOString().slice(0, 10);
  const outbreaks = district
    ? await env.DB.prepare("SELECT disease_id, SUM(cases) AS cases FROM outbreaks WHERE district = ? AND week >= ? GROUP BY disease_id").bind(district, since).all<{ disease_id: string; cases: number }>().then((r) => r.results).catch(() => [])
    : [];
  const latest = await env.DB.prepare("SELECT MAX(week) AS latest FROM outbreaks").first<{ latest: string | null }>().catch(() => null);
  const outbreak_data_old = Boolean(latest?.latest) && now - Date.parse(latest!.latest!) > cfg.outbreak_stale_days * 86_400_000;

  const w = await getWeather(env, lat, lon, now);
  if (!w) return { status: 200, body: { weather_available: false, alerts: [] as Alert[], stale: false, as_of: null, outbreak_data_old } };

  const features = buildFeatures(w.data.forecast, w.data.air, cfg);
  // Outbreak data older than 30 days is ignored (multiplier reset to 1) and a banner is shown
  const alerts = evaluateRules(features, rules, outbreak_data_old ? [] : outbreaks, cfg.top_n);
  return { status: 200, body: { weather_available: true, alerts, stale: w.stale, as_of: w.data.fetched_at, outbreak_data_old, features } };
}
