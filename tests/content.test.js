// Guards the "quoted word for word" promise of the curated content.
import { describe, expect, it } from "vitest";
import { CTR_STAGES } from "../src/content/carpalTunnelRelease.js";
import { OFFLINE_LIBRARY } from "../src/content/offline/library.js";
import { offlineSearch, offlineTopic } from "../src/content/offline/index.js";

const fold = (s) => s.replace(/\s+/g, " ").replace(/[.:]+$/, "").trim();
const textOf = (lang) =>
  fold(
    OFFLINE_LIBRARY.topics
      .filter((t) => t.url.endsWith("/carpaltunnelsyndrome.html") && t.lang === lang)
      .flatMap((t) => t.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items.map((i) => i.text)))))
      .join(" "),
  );

describe("carpal tunnel release guide", () => {
  for (const lang of ["en", "es"]) {
    it(`quotes MedlinePlus carpal tunnel text verbatim (${lang})`, () => {
      const source = textOf(lang);
      const quotes = CTR_STAGES.flatMap((s) => s.blocks).filter((b) => b.src === "cts");
      expect(quotes.length).toBeGreaterThan(3);
      for (const b of quotes) {
        const parts = [].concat(b[lang]).flatMap((t) => t.split("…")).map(fold).filter(Boolean);
        for (const part of parts) expect(source, part).toContain(part);
      }
    });
  }
});

describe("offline MedlinePlus library", () => {
  it("finds carpal tunnel syndrome in English and Spanish", () => {
    expect(offlineSearch("carpal tunnel syndrome", "en").results[0].url).toBe("https://medlineplus.gov/carpaltunnelsyndrome.html");
    expect(offlineSearch("túnel carpiano", "es").results[0].url).toBe("https://medlineplus.gov/spanish/carpaltunnelsyndrome.html");
  });
  it("returns null for topics it doesn't hold, so the UI shows an honest error", () => {
    expect(offlineSearch("asthma", "en")).toBeNull();
    expect(offlineTopic("https://medlineplus.gov/asthma.html")).toBeNull();
  });
  it("marks saved results as offline with their retrieval date", () => {
    const r = offlineTopic("https://medlineplus.gov/carpaltunnelsyndrome.html");
    expect(r.offline).toBe(true);
    expect(r.retrievedAt).toMatch(/^2026-12-02/);
  });
});
