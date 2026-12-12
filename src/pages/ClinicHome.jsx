import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { SAMPLE_PRE, SAMPLE_TB } from "../content/clinicDemo.js";
import { decodePayload, encodePayload } from "../lib/share.js";
import { REVIEW_AREAS, reviewStatus } from "../content/review.js";

const GREEN = "#254D43";
const card = { background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "clamp(20px,3.5vw,28px)", display: "flex", flexDirection: "column", gap: "10px" };
const solid = { minHeight: "52px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "12px 20px", fontWeight: 700, fontSize: "17px", cursor: "pointer" };
const line = { minHeight: "52px", background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}`, borderRadius: "14px", padding: "10px 18px", fontWeight: 700, fontSize: "17px", cursor: "pointer" };
const mono = { fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#3F6E6A" };

/** Pull the shared code out of whatever was pasted: a full link, a link without "https", or the code alone. */
export function codeFromPaste(text) {
  const t = (text || "").trim();
  const m = t.match(/[?&]d=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{20,}$/.test(t) ? t : "";
}

/** Opens a link a patient shared, from a paste box. */
export function OpenLink({ lang, autoFocus = false }) {
  const es = lang === "es";
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const open = () => {
    const code = codeFromPaste(text);
    const p = code && decodePayload(code);
    if (!p) return setErr(es ? "No se reconoce este enlace. Copie el enlace completo que le envió el paciente." : "That link isn’t recognized. Copy the whole link the patient sent you.");
    if (p.k === "recap") return setErr(es ? "Este es un resumen para el paciente, no un enlace para la clínica." : "That’s a recap meant for the patient, not a link for the clinic.");
    navigate("/clinic/view", { d: code });
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <label htmlFor="open-link" style={{ fontWeight: 700, fontSize: "17px" }}>{es ? "Pegue el enlace del paciente" : "Paste the patient’s link"}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        <input id="open-link" autoFocus={autoFocus} value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && open()} aria-invalid={Boolean(err)} aria-describedby="open-err" placeholder="https://carebrdge.netlify.app/#/clinic/view?d=…" style={{ flex: "1 1 260px", minWidth: 0, minHeight: "52px", padding: "10px 14px", fontSize: "16px", borderRadius: "12px", border: "2px solid #7F8F88" }} />
        <H as="button" onClick={open} style={solid} hover={{ background: "#1B3B33" }}>{es ? "Abrir" : "Open"}</H>
      </div>
      {err && <p id="open-err" role="alert" style={{ margin: 0, color: "#8A3A22", fontSize: "15.5px" }}>{err}</p>}
    </div>
  );
}

export function LanguageStatus({ lang }) {
  const es = lang === "es";
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
      {REVIEW_AREAS.map((a) => {
        const nlm = a.source === "nlm";
        const r = nlm ? null : reviewStatus(a.id);
        const ok = nlm || Boolean(r);
        const label = nlm ? (es ? "Publicado por la Biblioteca Nacional de Medicina" : "Published by the National Library of Medicine") : r ? `${es ? "Revisado por" : "Reviewed by"} ${r.reviewer} · ${r.date}` : es ? "Revisión pendiente por un traductor médico" : "Pending review by a medical translator";
        return (
          <li key={a.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "6px 12px", alignItems: "center", background: "#F4F7F2", borderRadius: "14px", padding: "12px 14px" }}>
            <span style={{ fontSize: "15.5px", fontWeight: 600 }}>{a[lang] || a.en}</span>
            <span style={{ fontSize: "13.5px", fontWeight: 700, borderRadius: "999px", padding: "4px 10px", background: ok ? "#EAF2EB" : "#EFE9D8", color: ok ? GREEN : "#4A3F1E" }}>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Home of the care team portal: open what patients share, send recaps, and the waiting-room tools. */
export default function ClinicHome({ ctx }) {
  const { lang } = ctx;
  const es = lang === "es";
  const tiles = [
    { title: es ? "Escribir un resumen" : "Write a recap", desc: es ? "Un resumen en palabras sencillas para que el paciente se lo lleve." : "A plain-language recap for the patient to take home.", path: "/clinic/recap", dark: true },
    { title: es ? "Sala de espera" : "Waiting room", desc: es ? "Código QR, volante y resumen de la práctica (muestra)." : "QR code, flyer and practice summary (sample).", path: "/clinic/tools" },
  ];
  return (
    <main style={{ maxWidth: "1120px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <div style={mono}>{es ? "Portal del equipo de salud" : "Care team portal"}</div>
      <h1 style={{ margin: "8px 0 0", fontSize: "clamp(32px,5vw,46px)", lineHeight: 1.1, letterSpacing: "-.02em", color: GREEN }}>{es ? "Antes y después de cada cita" : "Before and after every visit"}</h1>
      <p style={{ margin: "10px 0 0", fontSize: "19px", color: "#2F3B37", maxWidth: "760px" }}>
        {es ? "Lea las preguntas de sus pacientes antes de entrar, envíeles un resumen claro y vea qué no quedó claro." : "Read your patients’ questions before you walk in, send them a clear recap, and see what didn’t land."}
      </p>
      <p role="note" style={{ margin: "16px 0 0", background: "#EFE9D8", color: "#4A3F1E", borderRadius: "16px", padding: "12px 16px", fontSize: "15.5px", maxWidth: "900px" }}>
        {es
          ? "Prototipo: este portal no tiene inicio de sesión y no guarda nada. Lo que un paciente comparte llega dentro del enlace que él decide enviar. Antes de usarlo con pacientes reales se necesitaría un canal seguro y apto para HIPAA."
          : "Prototype: this portal has no sign-in and stores nothing. What a patient shares arrives inside the link they choose to send. Real patient use would need a secure, HIPAA-appropriate channel first."}
      </p>

      <section aria-labelledby="open-h" style={{ ...card, marginTop: "22px", background: "#EAF2EB", border: "none" }}>
        <h2 id="open-h" style={{ margin: 0, fontSize: "24px", color: GREEN }}>{es ? "Abrir lo que envió un paciente" : "Open what a patient sent"}</h2>
        <p style={{ margin: 0, fontSize: "16.5px" }}>{es ? "Preguntas antes de la cita o su explicación después de la cita. Si el paciente le muestra un código QR, escanéelo con la cámara." : "Questions before the visit, or how they explained it back after. If the patient shows you a QR code, scan it with a camera."}</p>
        <OpenLink lang={lang} />
      </section>

      <ul style={{ listStyle: "none", padding: 0, margin: "16px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "16px" }}>
        {tiles.map((t) => (
          <li key={t.path} style={{ display: "flex" }}>
            <H as="button" onClick={() => navigate(t.path)} style={{ width: "100%", minHeight: "150px", textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: "8px", background: t.dark ? GREEN : "#FFFFFF", color: t.dark ? "#FFFFFF" : "#1F2B27", border: `2px solid ${t.dark ? GREEN : "#B9C6B8"}`, borderRadius: "22px", padding: "22px", cursor: "pointer" }} hover={{ transform: "translateY(-2px)" }}>
              <span style={{ fontSize: "22px", fontWeight: 700, color: t.dark ? "#FFFFFF" : GREEN }}>{t.title} →</span>
              <span style={{ fontSize: "16.5px", color: t.dark ? "#E4EDE3" : "#3D4A45" }}>{t.desc}</span>
            </H>
          </li>
        ))}
      </ul>

      <section aria-labelledby="samples-h" style={{ ...card, marginTop: "16px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
          <h2 id="samples-h" style={{ margin: 0, fontSize: "22px", color: GREEN }}>{es ? "Pruébelo con pacientes de muestra" : "Try it with sample patients"}</h2>
          <span style={{ background: "#EFE9D8", color: "#4A3F1E", borderRadius: "999px", padding: "4px 10px", fontSize: "12px", fontWeight: 700, letterSpacing: ".04em" }}>{es ? "DATOS DE MUESTRA · FICTICIOS" : "SAMPLE DATA · FICTIONAL"}</span>
        </div>
        <p style={{ margin: 0, fontSize: "16px", color: "#3D4A45" }}>{es ? "Rosa habla español y pidió intérprete. Sam explicó su plan y no está seguro de dos partes." : "Rosa speaks Spanish and asked for an interpreter. Sam explained the plan back and is unsure about two parts."}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <H as="button" onClick={() => navigate("/clinic/view", { d: encodePayload(SAMPLE_PRE) })} style={line} hover={{ background: "#EAF2EB" }}>{es ? "Antes: preguntas de Rosa" : "Before: Rosa’s questions"}</H>
          <H as="button" onClick={() => navigate("/clinic/view", { d: encodePayload(SAMPLE_TB) })} style={line} hover={{ background: "#EAF2EB" }}>{es ? "Después: lo que entendió Sam" : "After: what Sam understood"}</H>
        </div>
      </section>

      <section aria-labelledby="lang-h" style={{ ...card, marginTop: "16px" }}>
        <h2 id="lang-h" style={{ margin: 0, fontSize: "22px", color: GREEN }}>{es ? "Acceso al idioma: estado de revisión del español" : "Language access: Spanish review status"}</h2>
        <p style={{ margin: 0, fontSize: "15.5px", color: "#3D4A45" }}>
          {es ? "CareBridge no usa traducción automática para información de salud. Cada parte muestra quién la revisó, o que la revisión está pendiente." : "CareBridge doesn’t use machine translation for health information. Each part shows who reviewed it, or that review is still pending."}
        </p>
        <LanguageStatus lang={lang} />
      </section>
    </main>
  );
}
