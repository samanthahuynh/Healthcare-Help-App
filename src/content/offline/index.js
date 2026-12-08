// Curated fallback for when the live MedlinePlus service can't be reached.
// Used by the /api/medlineplus function (upstream down) and by the browser
// (the /api route itself is unreachable). It only ever returns saved MedlinePlus
// text with its original source link; it never writes medical content.
import { OFFLINE_LIBRARY } from "./library.js";

export const OFFLINE_RETRIEVED_AT = OFFLINE_LIBRARY.retrievedAt;

const fold = (s = "") =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const STOP = new Set(["the", "and", "for", "with", "del", "los", "las", "una", "que", "por", "syndrome", "sindrome"]);

function textOf(topic) {
  const parts = [topic.title, ...(topic.altTitles || [])];
  return fold(parts.join(" "));
}

function bodyOf(topic) {
  return fold(
    topic.sections
      .flatMap((s) => [s.heading || "", ...s.blocks.map((b) => (b.type === "p" ? b.text : b.items.map((i) => i.text).join(" ")))])
      .join(" "),
  );
}

function sourceInfo(lang) {
  return lang === "es"
    ? { name: "MedlinePlus en español", publisher: "Biblioteca Nacional de Medicina de EE. UU.", url: "https://medlineplus.gov/spanish/" }
    : { name: "MedlinePlus", publisher: "U.S. National Library of Medicine", url: "https://medlineplus.gov/" };
}

const offlineMeta = () => ({ offline: true, retrievedAt: OFFLINE_RETRIEVED_AT });

/** Search the saved topics. Returns null when nothing saved matches. */
export function offlineSearch(q, lang) {
  const words = fold(q)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));
  if (!words.length) return null;
  const scored = OFFLINE_LIBRARY.topics
    .filter((t) => t.lang === lang)
    .map((t, rank) => {
      const title = textOf(t);
      const body = bodyOf(t);
      const inTitle = words.filter((w) => title.includes(w)).length;
      const inBody = words.filter((w) => body.includes(w)).length;
      return { t, rank, score: inTitle * 3 + inBody };
    })
    .filter((x) => x.score > 0 && words.every((w) => textOf(x.t).includes(w) || bodyOf(x.t).includes(w)))
    .sort((a, b) => b.score - a.score || a.rank - b.rank);
  if (!scored.length) return null;
  const results = scored.map(({ t }) => ({
    url: t.url,
    title: t.title,
    altTitles: t.altTitles,
    groups: t.groups,
    organization: t.organization,
    snippet: t.snippet,
    lead: t.sections.flatMap((s) => s.blocks).find((b) => b.type === "p")?.text || "",
  }));
  return { query: q, lang, count: results.length, results, source: sourceInfo(lang), ...offlineMeta() };
}

/** One saved topic by its exact MedlinePlus URL, or null. */
export function offlineTopic(url) {
  const t = OFFLINE_LIBRARY.topics.find((x) => x.url === url);
  if (!t) return null;
  return { topic: t, source: sourceInfo(t.lang), ...offlineMeta() };
}
