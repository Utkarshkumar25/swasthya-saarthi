import { nearest, round2 } from "../../../shared/geo";
import states from "../../../data/states.json";

export interface Loc { lat: number; lon: number; state: string; district: string | null; pin: string | null; source: "gps" | "manual"; approx: boolean }
export interface District { state: string; district: string; lat: number; lon: number }
const KEY = "ss.loc";

export const stateList = states.items;
export const loadDistricts = async (): Promise<District[]> => (await import("../../../data/districts.json")).default.items as District[];

export function getLoc(): Loc | null { try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; } }
// Privacy: coordinates are rounded to 2 decimals and stay on this device only
export function saveLoc(l: Loc) { localStorage.setItem(KEY, JSON.stringify({ ...l, lat: round2(l.lat), lon: round2(l.lon) })); }

export function gps(): Promise<{ lat: number; lon: number }> {
  return new Promise((res, rej) => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lon: p.coords.longitude }), rej, { timeout: 10_000, maximumAge: 600_000 })
    : rej(new Error("no geolocation")));
}

export async function fromGps(c: { lat: number; lon: number }): Promise<Loc> {
  const d = nearest(c.lat, c.lon, await loadDistricts());
  const s = d ? null : nearest(c.lat, c.lon, stateList);
  return { lat: c.lat, lon: c.lon, state: d?.state ?? s?.name_en ?? "", district: d?.district ?? null, pin: null, source: "gps", approx: false };
}

export function fromManual(stateEn: string, district: string, pin: string, districts: District[]): Loc | null {
  const d = districts.find((x) => x.state === stateEn && x.district.toLowerCase() === district.trim().toLowerCase());
  const s = stateList.find((x) => x.name_en === stateEn);
  const p = d ?? s;
  if (!p) return null;
  // Without a district centre we fall back to the state centre, so alerts are approximate
  return { lat: p.lat, lon: p.lon, state: stateEn, district: district.trim() || null, pin: /^\d{6}$/.test(pin) ? pin : null, source: "manual", approx: !d };
}
