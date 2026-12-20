import { describe, it, expect } from "vitest";
import { z } from "zod";
import data from "../data/helplines.json";

const schema = z.object({
  last_verified: z.string().nullable(),
  items: z.array(z.object({ id: z.string(), number: z.string().regex(/^[0-9-]{3,14}$/), name_en: z.string(), name_hi: z.string(), scope: z.string() })).min(10),
});

describe("helplines", () => {
  it("matches schema", () => expect(() => schema.parse(data)).not.toThrow());
  it("includes 112 and 108", () => {
    const nums = data.items.map((i) => i.number);
    expect(nums).toContain("112");
    expect(nums).toContain("108");
  });
});
