// Data layer.
//
// The app talks to a small repository API (load/save of one versioned state
// document). Today it's backed by localStorage only: nothing leaves the browser.
// The state is shaped like the planned Supabase tables (docs/SUPABASE_PLAN.md)
// so a SupabaseAdapter can implement the same load/save contract later.

import { useSyncExternalStore } from "react";

const KEY = "carebridge:v1";
export const SCHEMA_VERSION = 1;

export function emptyState() {
  return {
    version: SCHEMA_VERSION,
    prefs: { lang: "en", textSize: "md", reduceMotion: false, highContrast: false, level: "simple", disclaimerSeen: false, started: false },
    profile: null, // { displayName, initials } set on the "Get started" screen; stays in this browser
    appointment: { date: "", time: "", type: "New patient", specialty: "Primary care", clinician: "", reason: "", concerns: {}, timeline: [], sheetReady: false, topic: null },
    questions: [], // { id, text, priority, source, createdAt }
    savedTopics: [], // { url, title, cat, lang, savedAt }
    savedProcedures: [], // { id, savedAt }
    recent: [], // { url, title, cat, lang, viewedAt }
    questionLists: [], // { id, title, questions: [{text, priority}], createdAt }
    visitSheets: [], // { id, title, snapshot, createdAt }
    visitNotes: [], // { id, text, createdAt }
    careNotes: {}, // procedureId -> text
    // Past diagnoses and tests the user chooses to record. Stays in this browser;
    // only the MedlinePlus match (URL or LOINC code) is ever used to fetch content.
    // Visit recaps: written by the care team (opened from a link they sent) or by
    // the person themselves. teachBack holds their "explain it back" answers.
    recaps: [], // { id, from: "team"|"me", lang, date, clinic, problem, plan, meds, warning, followup, savedAt, teachBack: { answers, sure, doneAt } | null }
    history: [], // { id, kind: "condition"|"test", name, match: {type:"topic", url, title} | {type:"loinc", code, title} | null, when: "YYYY-MM", result, note, createdAt }
  };
}

// Earlier versions pre-filled a fictional sample patient. Remove that sample
// data from browsers that still have it, and keep anything the person added.
export function stripSampleData(st) {
  if (!st.profile?.demo) return st;
  const isSample = (x) => typeof x?.id === "string" && x.id.startsWith("demo-");
  const sampleAppt = /\(demo\)/.test(st.appointment?.reason || "");
  return {
    ...st,
    profile: null,
    appointment: sampleAppt ? emptyState().appointment : st.appointment,
    history: (st.history || []).filter((x) => !isSample(x)),
    questions: (st.questions || []).filter((x) => !isSample(x)),
  };
}

// "Orthopedics / Hand" was renamed "Orthopedics" when CareBridge broadened
// beyond hand care. Carry saved appointments over to the new value.
export function migrateSpecialty(st) {
  if (st.appointment?.specialty !== "Orthopedics / Hand") return st;
  return { ...st, appointment: { ...st.appointment, specialty: "Orthopedics" } };
}

/** Local-only adapter. Same async contract a Supabase adapter would implement. */
export const localAdapter = {
  async load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw);
      if (parsed?.version !== SCHEMA_VERSION) return emptyState();
      return migrateSpecialty(stripSampleData({ ...emptyState(), ...parsed, prefs: { ...emptyState().prefs, ...parsed.prefs } }));
    } catch {
      return emptyState();
    }
  },
  async save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch {
      return false; // storage full or blocked (private mode): the app keeps working in memory
    }
  },
  async clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};

// --- tiny store with React binding ---
let state = emptyState();
let ready = false;
const listeners = new Set();
let adapter = localAdapter;
let saveFailed = false;

export async function initStore(a = localAdapter) {
  adapter = a;
  state = await adapter.load();
  ready = true;
  emit();
}

function emit() {
  for (const l of listeners) l();
}

export function getState() {
  return state;
}

export function isReady() {
  return ready;
}

export function update(fn) {
  const next = typeof fn === "function" ? fn(state) : { ...state, ...fn };
  if (next === state) return;
  state = next;
  emit();
  adapter.save(state).then((ok) => {
    saveFailed = !ok;
  });
}

export function storageAvailable() {
  return !saveFailed;
}

/** Delete everything, including the name, and go back to the "Get started" screen. */
export async function resetAll() {
  await adapter.clear();
  const prefs = { ...emptyState().prefs, lang: state.prefs.lang, textSize: state.prefs.textSize };
  state = { ...emptyState(), prefs };
  emit();
  await adapter.save(state);
}

export function useStore(selector = (s) => s) {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
  );
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

export function initialsFor(name) {
  return (name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "·";
}

/** Save the name typed on the "Get started" screen (first name or nickname). */
export function setName(name) {
  const displayName = (name || "").trim().slice(0, 40);
  update((s) => ({ ...s, profile: displayName ? { displayName, initials: initialsFor(displayName) } : null }));
}
