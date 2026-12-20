export const round2 = (n: number) => Math.round(n * 100) / 100;

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export function nearest<T extends { lat: number; lon: number }>(lat: number, lon: number, pts: T[]): T | null {
  let best: T | null = null, bd = Infinity;
  for (const p of pts) { const d = haversineKm(lat, lon, p.lat, p.lon); if (d < bd) { bd = d; best = p; } }
  return best;
}
