import { Hono } from "hono";
import type { Env } from "./env";
import { handleAlerts } from "./alerts";

export const app = new Hono<{ Bindings: Env }>();

// Security headers on every response
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "geolocation=(self), microphone=(self), camera=(self)");
});

app.get("/api/health", (c) => c.json({ ok: true, service: "swasthya-saathi" }));

// Tells the app whether SAMPLE data is live (shows the banner) and the data version.
app.get("/api/meta", async (c) => {
  try {
    const sample = await c.env.DB.prepare(
      "SELECT (SELECT COUNT(*) FROM diseases WHERE is_sample = 1) AS d, (SELECT COUNT(*) FROM drugs WHERE is_sample = 1) AS g"
    ).first<{ d: number; g: number }>();
    const v = await c.env.DB.prepare(
      "SELECT version, created_at FROM data_versions ORDER BY version DESC LIMIT 1"
    ).first<{ version: number; created_at: string }>();
    const diseases = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM diseases").first<{ n: number }>();
    return c.json({
      db: true,
      sample: (sample?.d ?? 0) + (sample?.g ?? 0) > 0 || (diseases?.n ?? 0) === 0,
      data_version: v?.version ?? 0,
      data_updated: v?.created_at ?? null,
    });
  } catch {
    // DB not connected yet: still show the sample banner
    return c.json({ db: false, sample: true, data_version: 0, data_updated: null });
  }
});

app.get("/api/alerts", async (c) => {
  const r = await handleAlerts(c.env, c.req.query());
  return c.json(r.body, r.status as 200 | 400 | 503);
});

app.get("/api/library", async (c) => {
  const query = (c.req.query("q") ?? "").trim().slice(0, 80);
  try {
    const result = query
      ? await c.env.DB.prepare("SELECT id, name_en, name_hi, summary_en, summary_hi, prevention, when_to_see_doctor, source_name, source_url, reviewed_by, is_sample FROM diseases WHERE name_en LIKE ? OR name_hi LIKE ? OR summary_en LIKE ? OR summary_hi LIKE ? ORDER BY name_en LIMIT 50").bind(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`).all()
      : await c.env.DB.prepare("SELECT id, name_en, name_hi, summary_en, summary_hi, prevention, when_to_see_doctor, source_name, source_url, reviewed_by, is_sample FROM diseases ORDER BY name_en LIMIT 50").all();
    return c.json({ items: result.results });
  } catch { return c.json({ items: [], unavailable: true }); }
});

app.get("/api/facilities", async (c) => {
  const lat = Number(c.req.query("lat")), lon = Number(c.req.query("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 6 || lat > 38 || lon < 68 || lon > 98) return c.json({ error: "bad_request" }, 400);
  try {
    const rows = await c.env.DB.prepare("SELECT id, name, type, layer, lat, lon, district, state, phone, hours, ayushman, source, last_verified FROM facilities WHERE lat BETWEEN ? AND ? AND lon BETWEEN ? AND ? LIMIT 100").bind(lat - 1, lat + 1, lon - 1, lon + 1).all();
    return c.json({ items: rows.results });
  } catch { return c.json({ items: [], unavailable: true }); }
});

app.notFound((c) => c.json({ error: "not_found" }, 404));

export default app;
