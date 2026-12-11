import React, { useEffect, useRef, useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { ACCEPT, KINDS, MAX_BYTES, addDoc, checkFile, deleteDoc, formatSize, kindLabel, listDocs } from "../lib/documents.js";

const GREEN = "#254D43";
const solid = { minHeight: "56px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "12px 22px", fontWeight: 700, fontSize: "18px", cursor: "pointer", textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" };
const outline = { ...solid, background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}` };
const field = { display: "block", width: "100%", minHeight: "56px", padding: "12px 14px", fontSize: "19px", borderRadius: "12px", border: "2px solid #7F8F88", background: "#FFFFFF", marginTop: "6px" };
const labelS = { display: "block", fontSize: "18px", fontWeight: 700, marginTop: "18px" };

const stripExt = (name) => (name || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").trim();

/** Papers from the doctor, kept on this device only. */
export default function Documents({ ctx }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const [docs, setDocs] = useState([]);
  const [urls, setUrls] = useState({});
  const [status, setStatus] = useState("loading"); // loading | ready | unsupported
  const [draft, setDraft] = useState(null); // { file, title, kind, date }
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const fileRef = useRef(null);
  const urlsRef = useRef({});

  const load = async () => {
    try {
      const all = await listDocs({ withBlobs: true });
      Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u));
      const next = {};
      for (const d of all) if (d.blob) next[d.id] = URL.createObjectURL(d.blob);
      urlsRef.current = next;
      setUrls(next);
      setDocs(all.map(({ blob: _blob, ...m }) => m));
      setStatus("ready");
    } catch {
      setStatus("unsupported");
    }
  };

  useEffect(() => {
    load();
    return () => Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const errText = {
    type: es ? "Ese tipo de archivo no se puede guardar. Elija un PDF o una foto." : "That kind of file can’t be saved. Please choose a PDF or a photo.",
    size: es ? `Ese archivo es muy grande. El límite es ${MAX_BYTES / 1048576} MB.` : `That file is too big. The limit is ${MAX_BYTES / 1048576} MB.`,
    empty: es ? "Ese archivo está vacío." : "That file is empty.",
    save: es ? "No se pudo guardar. Puede que este navegador no tenga espacio." : "It couldn’t be saved. This browser may be out of space.",
  };

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const bad = checkFile(file);
    if (bad) {
      setErr(errText[bad] || errText.type);
      return;
    }
    setErr("");
    setDraft({ file, title: stripExt(file.name) || (es ? "Documento" : "Document"), kind: "instructions", date: "" });
    setTimeout(() => document.getElementById("doc-title")?.focus(), 50);
  };

  const save = async () => {
    if (!draft || saving) return;
    setSaving(true);
    try {
      await addDoc(draft);
      setDraft(null);
      await load();
      toast(es ? "Documento guardado" : "Document saved");
    } catch {
      setErr(errText.save);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await deleteDoc(id);
    setConfirmId(null);
    await load();
    toast(es ? "Documento eliminado" : "Document deleted");
  };

  const fmtDate = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(es ? "es-US" : "en-US", { month: "long", day: "numeric", year: "numeric" }) : "");

  return (
    <main style={{ maxWidth: "960px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <button onClick={() => navigate("/notebook")} style={{ background: "none", border: "none", padding: "8px 0", fontSize: "17px", fontWeight: 700, color: GREEN, cursor: "pointer", textDecoration: "underline" }}>
        ← {es ? "Mis notas y preguntas" : "My notes and questions"}
      </button>
      <h1 style={{ margin: "8px 0 0", fontSize: "clamp(32px,5vw,44px)", lineHeight: "1.15", letterSpacing: "-.02em", fontWeight: 700, color: GREEN }}>{es ? "Mis documentos" : "My documents"}</h1>
      <p style={{ margin: "10px 0 0", fontSize: "20px", color: "#2F3B37", maxWidth: "760px" }}>
        {es
          ? "Guarde en un solo lugar los papeles que le dan: papeles de alta, instrucciones, resúmenes de citas y resultados."
          : "Keep the papers you’re given in one place: discharge papers, care instructions, visit summaries and test results."}
      </p>
      <div role="note" style={{ marginTop: "18px", display: "flex", gap: "12px", alignItems: "flex-start", background: "#EAF2EB", borderRadius: "16px", padding: "14px 18px", fontSize: "17px", maxWidth: "760px" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><rect width="18" height="11" x="3" y="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        <span>
          {es
            ? "Sus documentos se guardan solo en este teléfono o computadora. No se envían a nadie, ni a su clínica. No hay copia de seguridad: guarde los originales. Cualquier persona que use este dispositivo podría verlos."
            : "Your documents are saved only on this phone or computer. They aren’t sent anywhere, including to your clinic. There’s no backup, so keep the originals. Anyone who uses this device could see them."}
        </span>
      </div>

      {status === "unsupported" && (
        <p role="alert" style={{ marginTop: "20px", background: "#F7E7E0", color: "#5C2E20", borderRadius: "16px", padding: "16px 18px", fontSize: "18px" }}>
          {es ? "Este navegador no permite guardar documentos (por ejemplo, en modo privado). Pruebe en una ventana normal." : "This browser can’t save documents (for example, in a private window). Try a regular window."}
        </p>
      )}

      {status !== "unsupported" && (
        <section aria-labelledby="add-h" style={{ marginTop: "24px", background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "24px" }}>
          <h2 id="add-h" style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: GREEN }}>{es ? "Agregar un documento" : "Add a document"}</h2>
          {!draft ? (
            <>
              <p style={{ margin: "8px 0 0", fontSize: "18px", color: "#2F3B37" }}>{es ? "Elija un PDF o una foto. En el teléfono también puede tomar una foto del papel." : "Choose a PDF or a photo. On a phone, you can also take a picture of the paper."}</p>
              <input ref={fileRef} id="doc-file" type="file" accept={ACCEPT} onChange={pick} tabIndex={-1} aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
              <H as="button" onClick={() => fileRef.current?.click()} style={{ ...solid, marginTop: "16px" }} hover={{ background: "#1B3B33" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"></path></svg>
                {es ? "Elegir un archivo o una foto" : "Choose a file or photo"}
              </H>
              <p style={{ margin: "10px 0 0", fontSize: "16px", color: "#3D4A45" }}>{es ? `PDF o foto, hasta ${MAX_BYTES / 1048576} MB.` : `PDF or photo, up to ${MAX_BYTES / 1048576} MB.`}</p>
            </>
          ) : (
            <div>
              <p style={{ margin: "8px 0 0", fontSize: "18px" }}>
                <strong>{es ? "Archivo: " : "File: "}</strong>
                {draft.file.name} ({formatSize(draft.file.size, lang)})
              </p>
              <label htmlFor="doc-title" style={labelS}>{es ? "Nombre" : "Name"}</label>
              <input id="doc-title" type="text" maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} style={field} />
              <fieldset style={{ border: "none", padding: 0, margin: "18px 0 0" }}>
                <legend style={{ fontSize: "18px", fontWeight: 700 }}>{es ? "¿Qué es?" : "What is it?"}</legend>
                <div role="radiogroup" aria-label={es ? "Tipo de documento" : "Kind of document"} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,240px),1fr))", gap: "8px", marginTop: "8px" }}>
                  {KINDS.map((k) => {
                    const on = draft.kind === k.id;
                    return (
                      <button key={k.id} role="radio" aria-checked={on} onClick={() => setDraft({ ...draft, kind: k.id })} style={{ minHeight: "56px", textAlign: "left", padding: "10px 14px", borderRadius: "12px", border: `3px solid ${on ? GREEN : "#B9C6B8"}`, background: on ? "#EAF2EB" : "#FFFFFF", fontSize: "17px", fontWeight: 700, cursor: "pointer" }}>
                        {on ? "● " : "○ "}
                        {k[lang] || k.en}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label htmlFor="doc-date" style={labelS}>{es ? "Fecha del papel (opcional)" : "Date on the paper (optional)"}</label>
              <input id="doc-date" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} style={{ ...field, maxWidth: "320px" }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "22px" }}>
                <H as="button" onClick={save} disabled={saving} style={solid} hover={{ background: "#1B3B33" }}>{saving ? (es ? "Guardando…" : "Saving…") : es ? "Guardar documento" : "Save document"}</H>
                <H as="button" onClick={() => setDraft(null)} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Cancelar" : "Cancel"}</H>
              </div>
            </div>
          )}
          {err && <p role="alert" style={{ margin: "14px 0 0", fontSize: "18px", fontWeight: 700, color: "#8A3A22" }}>{err}</p>}
        </section>
      )}

      {status === "ready" && (
        <section aria-labelledby="list-h" style={{ marginTop: "28px" }}>
          <h2 id="list-h" style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: GREEN }}>
            {es ? `Documentos guardados (${docs.length})` : `Saved documents (${docs.length})`}
          </h2>
          {docs.length === 0 ? (
            <p style={{ margin: "12px 0 0", background: "#F1F5EF", borderRadius: "16px", padding: "20px", fontSize: "18px", color: "#2F3B37" }}>{es ? "Todavía no ha guardado documentos." : "You haven’t saved any documents yet."}</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: "12px 0 0", display: "flex", flexDirection: "column", gap: "12px" }}>
              {docs.map((d) => {
                const isPdf = d.type === "application/pdf";
                return (
                  <li key={d.id} style={{ background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "18px", padding: "18px", display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center" }}>
                    <span aria-hidden="true" style={{ flex: "none", width: "52px", height: "52px", borderRadius: "14px", background: isPdf ? "#F7E7E0" : "#EAF2EB", color: GREEN, display: "grid", placeItems: "center", fontWeight: 700, fontSize: "14px" }}>{isPdf ? "PDF" : (es ? "FOTO" : "PHOTO")}</span>
                    <span style={{ flex: "1 1 260px", minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: "#3F6E6A" }}>{kindLabel(d.kind, lang)}</span>
                      <span style={{ display: "block", fontSize: "21px", fontWeight: 700, color: "#1F2B27", overflowWrap: "anywhere" }}>{d.title}</span>
                      <span style={{ display: "block", fontSize: "16px", color: "#3D4A45" }}>{[fmtDate(d.date), formatSize(d.size, lang)].filter(Boolean).join(" · ")}</span>
                    </span>
                    {confirmId === d.id ? (
                      <span role="alertdialog" aria-label={es ? "Confirmar" : "Confirm"} style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", background: "#F7E7E0", borderRadius: "14px", padding: "10px 12px" }}>
                        <span style={{ fontSize: "17px", fontWeight: 700, color: "#5C2E20" }}>{es ? "¿Eliminar este documento?" : "Delete this document?"}</span>
                        <button onClick={() => setConfirmId(null)} style={{ ...outline, minHeight: "48px", fontSize: "16px", padding: "8px 14px" }}>{es ? "No" : "No"}</button>
                        <button onClick={() => remove(d.id)} style={{ ...solid, minHeight: "48px", fontSize: "16px", padding: "8px 14px", background: "#8A3A22" }}>{es ? "Sí, eliminar" : "Yes, delete"}</button>
                      </span>
                    ) : (
                      <span style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        <a href={urls[d.id]} target="_blank" rel="noopener noreferrer" style={solid}>{es ? "Abrir" : "Open"}<span style={{ position: "absolute", left: "-9999px" }}> {d.title}</span></a>
                        <a href={urls[d.id]} download={d.fileName || d.title} style={outline}>{es ? "Descargar" : "Download"}<span style={{ position: "absolute", left: "-9999px" }}> {d.title}</span></a>
                        <button onClick={() => setConfirmId(d.id)} aria-label={`${es ? "Eliminar" : "Delete"} ${d.title}`} style={{ ...outline, border: "2px solid #8A3A22", color: "#8A3A22" }}>{es ? "Eliminar" : "Delete"}</button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
