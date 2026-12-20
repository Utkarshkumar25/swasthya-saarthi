// Same shape and thresholds as migrations/0003_weather_rules.sql (kept in sync by tests/seed.test.ts)
import type { Rule } from "../../shared/weather";
const mk = (id: string, conditions: Rule["conditions"], diseases: string[], base_level: Rule["base_level"]): Rule => ({
  id, conditions, diseases: diseases.map((d) => ({ id: d, name_en: d, name_hi: d })), base_level,
  why_en: "", why_hi: "", precautions_en: [], precautions_hi: [], vulnerable: [],
});
export default [
  mk("heat", { any: [["tmax_2d_min", ">=", 40], ["heat_index_2d_min", ">=", 41]] }, ["heatstroke"], "orange"),
  mk("vector", { all: [["rain_past14_mm", ">=", 50], ["tavg_3d", ">=", 22], ["tavg_3d", "<=", 35], ["humidity", ">", 60]] }, ["dengue", "malaria", "chikungunya"], "yellow"),
  mk("flood", { any: [["flood_flag", "==", 1]] }, ["cholera", "typhoid", "leptospirosis"], "orange"),
  mk("cold", { any: [["tmin_3d_min", "<=", 8]] }, ["pneumonia", "influenza"], "orange"),
  mk("air", { all: [["aqi", ">", 200]] }, ["asthma"], "orange"),
  mk("humid_heat", { all: [["tavg_3d", ">=", 30], ["humidity", ">=", 70]] }, ["fungal"], "yellow"),
  mk("post_monsoon", { all: [["month", "in", [10, 11]], ["rain_past14_mm", ">=", 10]] }, ["scrub_typhus", "leptospirosis", "snakebite"], "yellow"),
] as Rule[];
