import { describe, expect, it } from "vitest";
import { geocodeUserLocation } from "@/lib/geocoding";

describe("Pan-India City Dictionary, Aliases & Fuzzy Matching", () => {
  it("resolves exact major cities like Mumbai instantly", async () => {
    const res = await geocodeUserLocation("Mumbai");
    expect(res).not.toBeNull();
    expect(res!.state).toBe("Maharashtra");
    expect(res!.displayName).toContain("Mumbai");
  });

  it("resolves historical names and common aliases (Bombay, Calcutta)", async () => {
    const bombay = await geocodeUserLocation("Bombay");
    expect(bombay).not.toBeNull();
    expect(bombay!.state).toBe("Maharashtra");
    expect(bombay!.displayName).toContain("Mumbai");

    const calcutta = await geocodeUserLocation("Calcutta");
    expect(calcutta).not.toBeNull();
    expect(calcutta!.state).toBe("West Bengal");
    expect(calcutta!.displayName).toContain("Kolkata");
  });

  it("resolves common typos via Levenshtein fuzzy matching (Delhe, Kolkatta, Mumbay, Banglore, Hydrabad)", async () => {
    const delhe = await geocodeUserLocation("Delhe");
    expect(delhe?.state).toBe("Delhi");

    const kolkatta = await geocodeUserLocation("Kolkatta");
    expect(kolkatta?.state).toBe("West Bengal");

    const mumbay = await geocodeUserLocation("Mumbay");
    expect(mumbay?.state).toBe("Maharashtra");

    const banglore = await geocodeUserLocation("Banglore");
    expect(banglore?.state).toBe("Karnataka");

    const hydrabad = await geocodeUserLocation("Hydrabad");
    expect(hydrabad?.state).toBe("Telangana");
  });
});
