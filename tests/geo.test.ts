import { describe, it, expect } from "vitest";
import { round2, nearest, haversineKm } from "../shared/geo";

describe("geo", () => {
  it("rounds coordinates to 2 decimals", () => expect(round2(22.57346)).toBe(22.57));
  it("haversine Kolkata-Delhi is about 1300 km", () => { const d = haversineKm(22.57, 88.36, 28.61, 77.21); expect(d).toBeGreaterThan(1250); expect(d).toBeLessThan(1350); });
  it("nearest picks the closest centroid", () => {
    const pts = [{ name: "A", lat: 10, lon: 10 }, { name: "B", lat: 20, lon: 20 }];
    expect(nearest(19, 19, pts)?.name).toBe("B");
    expect(nearest(1, 1, [])).toBeNull();
  });
});
