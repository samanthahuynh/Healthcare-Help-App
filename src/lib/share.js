// Visit-loop sharing without a server.
//
// CareBridge keeps patient data on the device. When a patient *chooses* to share
// something with their clinic (questions before a visit, a teach-back check after
// it), or a clinic sends a plain-language recap back, the content travels inside
// the link itself, after the "#". Browsers never send the part after "#" to a web
// server, so Netlify never sees it and CareBridge keeps no copy. Whoever holds the
// link can read it, which the share screens say plainly.
//
// Every decoded payload is treated as untrusted text: unknown fields are dropped,
// strings are trimmed to fixed lengths, and React escapes everything it shows.

export const PAYLOAD_VERSION = 1;
export const KINDS = ["pre", "recap", "tb"];

const LIMITS = { short: 80, line: 300, long: 1200 };
export const MAX_SHARED_QUESTIONS = 8;
export const RECAP_FIELDS = ["problem", "plan", "meds", "warning", "followup"];
export const TEACHBACK_ITEMS = ["problem", "plan", "warning"];
export const CONFIDENCE = ["sure", "unsure", "notsure"];
const CONCERN_IDS = ["when", "worse", "tried", "daily", "worry"];

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = (v, list, fallback = "") => (list.includes(v) ? v : fallback);
const isoDay = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const hhmm = (v) => (typeof v === "string" && /^\d{2}:\d{2}$/.test(v) ? v : "");
const pick = (obj, keys, max) => {
  const out = {};
  for (const k of keys) {
    const s = str(obj?.[k], max);
    if (s) out[k] = s;
  }
  return out;
};

/** Keep only the fields CareBridge knows, at safe lengths. Returns null if it isn't a payload. */
export function sanitize(p) {
  if (!p || typeof p !== "object" || p.v !== PAYLOAD_VERSION || !KINDS.includes(p.k)) return null;
  const base = { v: PAYLOAD_VERSION, k: p.k, lang: oneOf(p.lang, ["en", "es"], "en"), sentAt: isoDay(p.sentAt), sample: p.sample === true };
  if (p.k === "pre") {
    const questions = (Array.isArray(p.questions) ? p.questions : [])
      .slice(0, MAX_SHARED_QUESTIONS)
      .map((q) => ({ t: str(q?.t, LIMITS.line), p: q?.p === true }))
      .filter((q) => q.t);
    return {
      ...base,
      name: str(p.name, 40),
      date: isoDay(p.date),
      time: hhmm(p.time),
      specialty: str(p.specialty, LIMITS.short),
      reason: str(p.reason, LIMITS.line * 2),
      concerns: pick(p.concerns, CONCERN_IDS, LIMITS.line * 2),
      questions,
      interpreter: oneOf(p.interpreter, ["yes", "no", "unsure"]),
      interpreterLang: str(p.interpreterLang, 40),
    };
  }
  if (p.k === "recap") {
    return { ...base, date: isoDay(p.date), from: str(p.from, LIMITS.short), ...pick(p, RECAP_FIELDS, LIMITS.long) };
  }
  // teach-back
  const answers = pick(p.answers, TEACHBACK_ITEMS, LIMITS.long);
  const recap = pick(p.recap, TEACHBACK_ITEMS, LIMITS.long);
  const sure = {};
  for (const k of TEACHBACK_ITEMS) if (CONFIDENCE.includes(p.sure?.[k])) sure[k] = p.sure[k];
  const questions = (Array.isArray(p.questions) ? p.questions : []).slice(0, MAX_SHARED_QUESTIONS).map((q) => str(q, LIMITS.line)).filter(Boolean);
  return { ...base, name: str(p.name, 40), date: isoDay(p.date), recapFrom: oneOf(p.recapFrom, ["team", "me"], "me"), recap, answers, sure, questions };
}

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code) {
  const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Payload object -> short text code that fits in a link. */
export function encodePayload(p) {
  const clean = sanitize(p);
  if (!clean) throw new Error("Not a CareBridge share payload");
  // Leave out empty fields to keep the link (and its QR code) as small as possible.
  const compact = JSON.parse(JSON.stringify(clean, (k, v) => (v === "" || v === false || (Array.isArray(v) && !v.length) ? undefined : v)));
  compact.v = PAYLOAD_VERSION;
  return toBase64Url(JSON.stringify(compact));
}

/** Text code from a link -> clean payload, or null if it is damaged or not ours. */
export function decodePayload(code) {
  if (typeof code !== "string" || !code || code.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    return sanitize(JSON.parse(fromBase64Url(code)));
  } catch {
    return null;
  }
}

/** The site address without any "#..." part, e.g. https://carebrdge.netlify.app/ */
export function siteBase(href = window.location.href) {
  const clean = href.replace(/#.*$/, "").replace(/\?.*$/, "");
  return clean.endsWith("/") ? clean : `${clean.replace(/\/[^/]*$/, "")}/`;
}

/** Where each kind of link opens: the clinic reads "pre" and "tb", the patient opens "recap". */
export function shareLink(payload, base = siteBase()) {
  const d = encodePayload(payload);
  const path = payload.k === "recap" ? "recap" : "clinic/view";
  return `${base}#/${path}?d=${d}`;
}

/** Items in a teach-back that the clinic should follow up on. */
export function flaggedItems(tb) {
  return TEACHBACK_ITEMS.filter((k) => (tb.recap?.[k] || tb.answers?.[k]) && (!tb.answers?.[k] || tb.sure?.[k] !== "sure"));
}

/**
 * Very rough plain-language hints for the clinic's recap form. Not a grade and
 * not a reading-level score: it only points at long sentences and long words.
 */
export function plainLanguageHints(text) {
  const sentences = (text || "").split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const longSentences = sentences.filter((s) => s.split(/\s+/).length > 20).length;
  const longWords = [...new Set((text || "").match(/\b[A-Za-zÀ-ÿ]{13,}\b/g) || [])].slice(0, 5);
  return { longSentences, longWords };
}
