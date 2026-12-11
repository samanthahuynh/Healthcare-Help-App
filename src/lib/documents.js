// "My documents": papers a patient was given (discharge papers, instructions,
// visit summaries, test results), kept only in this browser.
//
// Files live in IndexedDB on this device. They are never uploaded to
// CareBridge, Supabase or any AI service, and they are not backed up: clearing
// the browser's site data removes them.

const DB = "carebridge-docs";
const STORE = "files";
export const MAX_BYTES = 15 * 1024 * 1024; // 15 MB per file
export const ACCEPT = "application/pdf,image/*";

export const KINDS = [
  { id: "discharge", en: "Discharge papers", es: "Papeles de alta" },
  { id: "instructions", en: "Care instructions", es: "Instrucciones de cuidado" },
  { id: "summary", en: "Visit summary", es: "Resumen de la cita" },
  { id: "results", en: "Test results", es: "Resultados de pruebas" },
  { id: "medicines", en: "Medicine list", es: "Lista de medicamentos" },
  { id: "other", en: "Other", es: "Otro" },
];

export function kindLabel(id, lang) {
  const k = KINDS.find((x) => x.id === id) || KINDS[KINDS.length - 1];
  return k[lang] || k.en;
}

/** Only PDFs and pictures, under the size limit. Returns an error key or null. */
export function checkFile(file) {
  if (!file) return "none";
  const okType = file.type === "application/pdf" || file.type.startsWith("image/");
  if (!okType) return "type";
  if (file.size > MAX_BYTES) return "size";
  if (file.size === 0) return "empty";
  return null;
}

let dbPromise = null;
function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("unsupported"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const out = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(out?.result ?? out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("aborted"));
  });
}

/** All documents, newest first. With withBlobs, each keeps its file as `blob`. */
export async function listDocs({ withBlobs = false } = {}) {
  const all = await run("readonly", (s) => s.getAll());
  return (all || [])
    .map(({ blob, ...meta }) => ({ ...meta, size: meta.size ?? blob?.size ?? 0, ...(withBlobs ? { blob } : {}) }))
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function addDoc({ file, title, kind, date }) {
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const rec = { id, title: (title || file.name || "Document").trim().slice(0, 120), kind: kind || "other", date: date || "", fileName: file.name || "", type: file.type, size: file.size, addedAt: new Date().toISOString(), blob: file };
  await run("readwrite", (s) => s.put(rec));
  return id;
}

export async function getBlob(id) {
  const rec = await run("readonly", (s) => s.get(id));
  return rec?.blob || null;
}

export async function deleteDoc(id) {
  await run("readwrite", (s) => s.delete(id));
}

export async function clearDocs() {
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    /* no documents store in this browser */
  }
}

export function formatSize(bytes, lang = "en") {
  const mb = bytes / (1024 * 1024);
  const n = mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return lang === "es" ? n.replace(".", ",") : n;
}
