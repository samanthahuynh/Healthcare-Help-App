// The visit loop: what a patient shares travels only inside the link, is cleaned
// on the way in, and sample text that claims to be MedlinePlus really is.
import { describe, expect, it } from "vitest";
import { decodePayload, encodePayload, flaggedItems, plainLanguageHints, sanitize, shareLink, siteBase } from "../src/lib/share.js";
import { SAMPLE_PRE, SAMPLE_TB } from "../src/content/clinicDemo.js";
import { SAMPLE_RECAP, preferredLang } from "../src/pages/ClinicView.jsx";
import { OFFLINE_LIBRARY } from "../src/content/offline/library.js";
import { recapLanguageNote } from "../src/ui/Recap.jsx";
import { REVIEWS } from "../src/content/review.js";

const medline = (lang) =>
  OFFLINE_LIBRARY.topics
    .filter((t) => t.url.endsWith("/carpaltunnelsyndrome.html") && t.lang === lang)
    .flatMap((t) => t.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items.map((i) => i.text)))))
    .join(" ");

describe("share links", () => {
  it("round-trips Spanish text and keeps it after the #", () => {
    const code = encodePayload(SAMPLE_PRE);
    const back = decodePayload(code);
    expect(back.questions[0].t).toBe("¿Qué está causando el adormecimiento?");
    expect(back.interpreter).toBe("yes");
    expect(back.sample).toBe(true);
    const url = shareLink(SAMPLE_PRE, "https://carebrdge.netlify.app/");
    expect(url.startsWith("https://carebrdge.netlify.app/#/clinic/view?d=")).toBe(true);
    expect(url.split("#")[0]).toBe("https://carebrdge.netlify.app/");
  });

  it("sends recaps to the patient page and the rest to the clinic page", () => {
    expect(shareLink({ v: 1, k: "recap", lang: "en", plan: "Rest" }, "https://x.test/")).toMatch(/#\/recap\?d=/);
    expect(shareLink(SAMPLE_TB, "https://x.test/")).toMatch(/#\/clinic\/view\?d=/);
  });

  it("rejects damaged or foreign links", () => {
    expect(decodePayload("")).toBeNull();
    expect(decodePayload("not base64 !!")).toBeNull();
    expect(decodePayload(btoa(JSON.stringify({ v: 1, k: "admin" })))).toBeNull();
    expect(decodePayload(encodePayload(SAMPLE_TB).slice(0, 20))).toBeNull();
  });

  it("drops unknown fields and trims long text", () => {
    const p = sanitize({ v: 1, k: "pre", lang: "xx", reason: "a".repeat(5000), evil: "<script>", questions: Array(20).fill({ t: "q", p: "yes" }) });
    expect(p.evil).toBeUndefined();
    expect(p.lang).toBe("en");
    expect(p.reason.length).toBe(600);
    expect(p.questions).toHaveLength(8);
    expect(p.questions[0].p).toBe(false);
  });

  it("finds the site address without the hash", () => {
    expect(siteBase("https://carebrdge.netlify.app/#/visit/4")).toBe("https://carebrdge.netlify.app/");
    expect(siteBase("http://localhost:5173/index.html#/x")).toBe("http://localhost:5173/");
  });
});

describe("teach-back", () => {
  it("flags parts the patient is unsure about or left blank", () => {
    expect(flaggedItems(SAMPLE_TB)).toEqual(["plan", "warning"]);
    expect(flaggedItems({ recap: { problem: "x" }, answers: { problem: "y" }, sure: { problem: "sure" } })).toEqual([]);
  });

  it("gives plain-language hints, not a score", () => {
    const h = plainLanguageHints("Take ibuprofen. " + "word ".repeat(25) + ". Avoid hyperextension.");
    expect(h.longSentences).toBe(1);
    expect(h.longWords).toContain("hyperextension");
  });
});

describe("language access", () => {
  it("writes the recap in the interpreter language the patient asked for", () => {
    expect(preferredLang({ lang: "en", interpreter: "yes", interpreterLang: "Spanish" })).toBe("es");
    expect(preferredLang({ lang: "es", interpreter: "no" })).toBe("es");
    expect(preferredLang({ lang: "en", interpreter: "yes", interpreterLang: "Vietnamese" })).toBe("en");
  });
});

describe("honesty", () => {
  it("quotes MedlinePlus word for word in the sample recaps", () => {
    expect(medline("en")).toContain(SAMPLE_RECAP.en.problem);
    expect(medline("es")).toContain(SAMPLE_RECAP.es.problem);
    expect(medline("en")).toContain(SAMPLE_TB.recap.problem);
  });

  it("never claims a review that hasn't been recorded", () => {
    expect(REVIEWS.visitLoop).toBeNull();
  });

  it("says when a recap isn't in the reader's language instead of translating it", () => {
    expect(recapLanguageNote({ from: "team", lang: "en" }, "es").tone).toBe("warn");
    expect(recapLanguageNote({ from: "team", lang: "es" }, "es").tone).toBe("ok");
    expect(recapLanguageNote({ from: "me", lang: "en" }, "es").tone).toBe("plain");
  });
});

describe("care team portal", async () => {
  const { codeFromPaste } = await import("../src/pages/ClinicHome.jsx");
  it("finds the shared code in a pasted link or a bare code", () => {
    const code = encodePayload(SAMPLE_TB);
    expect(codeFromPaste(`  https://carebrdge.netlify.app/#/clinic/view?d=${code} `)).toBe(code);
    expect(codeFromPaste(`carebrdge.netlify.app/#/recap?d=${code}`)).toBe(code);
    expect(codeFromPaste(code)).toBe(code);
    expect(codeFromPaste("hello")).toBe("");
  });
});
