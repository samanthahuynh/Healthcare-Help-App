import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { CONCERN_PROMPTS, CONCERN_PROMPTS_ES, OPTION_ES, formatDate, formatTime } from "../lib/visit.js";
import { RECAP_FIELDS, TEACHBACK_ITEMS, decodePayload, flaggedItems, plainLanguageHints, shareLink } from "../lib/share.js";
import ShareLink, { lineBtn, solidBtn } from "../ui/ShareLink.jsx";
import { SURE, TEACHBACK } from "./After.jsx";
import { RECAP_LABELS } from "../ui/Recap.jsx";
import { OpenLink } from "./ClinicHome.jsx";

const GREEN = "#254D43";
const card = { background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "26px", padding: "clamp(20px,3.5vw,32px)" };
const mono = { fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#3F6E6A" };
const LANG_NAME = { en: { en: "English", es: "Inglés" }, es: { en: "Spanish", es: "Español" } };
const today = () => new Date().toISOString().slice(0, 10);

function Badge({ children, tone = "sample" }) {
  const c = { sample: ["#EFE9D8", "#4A3F1E"], alert: ["#F7E7E0", "#7A3E2B"], ok: ["#EAF2EB", GREEN] }[tone];
  return <span style={{ display: "inline-flex", alignItems: "center", background: c[0], color: c[1], borderRadius: "999px", padding: "5px 12px", fontSize: "13px", fontWeight: 700, letterSpacing: ".03em" }}>{children}</span>;
}

/**
 * Clinic side of the visit loop. Opens what a patient chose to send (questions
 * before the visit, or a teach-back check after it) and lets the care team write
 * a plain-language recap to send back. Nothing here is stored or sent by CareBridge.
 */
export default function ClinicView({ ctx }) {
  const { lang, route } = ctx;
  const es = lang === "es";
  const p = route.param === "view" ? decodePayload(route.query.d) : null;

  if (route.param === "open") {
    return (
      <Shell es={es}>
        <section style={card}>
          <h1 style={{ margin: "0 0 16px", fontSize: "32px", color: GREEN }}>{es ? "Abrir lo que envió un paciente" : "Open what a patient sent"}</h1>
          <OpenLink lang={lang} autoFocus />
        </section>
      </Shell>
    );
  }
  if (route.param === "recap") return <Shell es={es}><RecapWriter ctx={ctx} patientLang={route.query.lang === "es" ? "es" : "en"} /></Shell>;
  if (!p || p.k === "recap") {
    return (
      <Shell es={es}>
        <section style={card}>
          <h1 style={{ margin: 0, fontSize: "32px", color: GREEN }}>{es ? "Este enlace no se pudo abrir" : "This link couldn’t be opened"}</h1>
          <p style={{ fontSize: "18px" }}>{es ? "Puede que esté incompleto o que no sea un enlace de CareBridge para clínicas." : "It may be incomplete, or it isn’t a CareBridge link for clinics."}</p>
          <OpenLink lang={lang} />
        </section>
      </Shell>
    );
  }
  return <Shell es={es}>{p.k === "pre" ? <PreVisit p={p} ctx={ctx} /> : <TeachBack p={p} ctx={ctx} />}</Shell>;
}

function Shell({ es, children }) {
  return (
    <main style={{ maxWidth: "980px", margin: "0 auto", padding: "40px 24px 110px", animation: "cbUp .35s ease" }}>
      <div style={{ ...mono, marginBottom: "10px" }}>{es ? "Para el equipo de salud" : "For the care team"}</div>
      {children}
      <p style={{ margin: "22px 0 0", fontSize: "14.5px", color: "#3D4A45" }}>
        {es
          ? "CareBridge no guarda ni envía esta información. Llegó dentro del enlace que el paciente decidió compartir. Lo que el paciente escribe no es una evaluación clínica."
          : "CareBridge doesn’t store or send this information. It arrived inside the link the patient chose to share. What patients write is not a clinical assessment."}
      </p>
    </main>
  );
}

function PatientLine({ p, es }) {
  const langName = LANG_NAME[p.lang]?.[es ? "es" : "en"] || p.lang;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: "12px" }}>
      {p.sample && <Badge>{es ? "MUESTRA · PACIENTE FICTICIO" : "SAMPLE · FICTIONAL PATIENT"}</Badge>}
      <Badge tone="ok">{es ? `Escrito por el paciente en ${langName.toLowerCase()} · sin traducir` : `Written by the patient in ${langName} · not translated`}</Badge>
      {p.sentAt && <span style={{ fontSize: "14.5px", color: "#55635E" }}>{es ? "Compartido el" : "Shared"} {formatDate(p.sentAt, es ? "es" : "en", { month: "short", day: "numeric", year: "numeric" })}</span>}
    </div>
  );
}

/** The language a recap should be written in: an interpreter request wins over the app language. */
export function preferredLang(p) {
  if (p.interpreter === "yes" && /span|espa/i.test(p.interpreterLang || "")) return "es";
  if (p.interpreter === "yes" && /^(english|ingl[eé]s)$/i.test((p.interpreterLang || "").trim())) return "en";
  return p.lang;
}

function PreVisit({ p, ctx }) {
  const es = ctx.lang === "es";
  const L = es ? "es" : "en";
  const priority = p.questions.filter((q) => q.p);
  const rest = p.questions.filter((q) => !q.p);
  const concerns = CONCERN_PROMPTS.filter((c) => p.concerns[c.id]).map((c) => ({ id: c.id, label: es ? CONCERN_PROMPTS_ES[c.id] : c.label, value: p.concerns[c.id] }));
  const interp = { yes: es ? "Intérprete solicitado" : "Interpreter requested", unsure: es ? "Tal vez necesite intérprete" : "May need an interpreter" }[p.interpreter];
  const [writing, setWriting] = useState(false);
  const prefLang = preferredLang(p);
  // An interpreter language CareBridge has no screens for (e.g. Vietnamese).
  const otherLang = p.interpreter === "yes" && p.interpreterLang && prefLang === p.lang && !/^(english|ingl[eé]s|spanish|espa[nñ]ol)$/i.test(p.interpreterLang.trim());
  return (
    <>
      <h1 style={{ margin: 0, fontSize: "clamp(30px,4vw,46px)", lineHeight: 1.08, letterSpacing: "-.03em", color: GREEN }}>
        {es ? "Antes de la cita" : "Before the visit"}{p.name ? `: ${p.name}` : ""}
      </h1>
      <PatientLine p={p} es={es} />
      {interp && (
        <div role="note" style={{ marginTop: "18px", background: "#F7E7E0", color: "#5C2E20", borderRadius: "18px", padding: "16px 20px", fontSize: "19px", fontWeight: 700 }}>
          {interp}{p.interpreterLang ? ` · ${p.interpreterLang}` : ""}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,400px),1fr))", gap: "20px", marginTop: "20px", alignItems: "start" }}>
        <section style={card} aria-labelledby="pq-h">
          <h2 id="pq-h" style={{ margin: 0, fontSize: "22px" }}>{es ? "Preguntas del paciente" : "The patient’s questions"}</h2>
          {p.questions.length ? (
            <ol style={{ margin: "12px 0 0", paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "17.5px" }} lang={p.lang}>
              {priority.map((q, i) => <li key={`p${i}`} style={{ fontWeight: 700 }}>★ {q.t}</li>)}
              {rest.map((q, i) => <li key={`r${i}`}>{q.t}</li>)}
            </ol>
          ) : <p style={{ color: "#55635E" }}>{es ? "No compartió preguntas." : "No questions shared."}</p>}
          {priority.length > 0 && <p style={{ margin: "10px 0 0", fontSize: "14px", color: "#55635E" }}>{es ? "★ = el paciente la marcó como prioridad" : "★ = the patient marked it as a priority"}</p>}
        </section>
        <section style={card} aria-labelledby="pv-h">
          <h2 id="pv-h" style={{ margin: 0, fontSize: "22px" }}>{es ? "Cita y motivo" : "Visit and reason"}</h2>
          <p style={{ margin: "10px 0 0", fontSize: "16.5px", color: "#3D4A45" }}>
            {[p.date && formatDate(p.date, L, { weekday: "short", month: "short", day: "numeric" }), formatTime(p.time, L), (es && OPTION_ES[p.specialty]) || p.specialty].filter(Boolean).join(" · ") || "—"}
          </p>
          {p.reason && <p style={{ margin: "10px 0 0", fontSize: "17.5px" }} lang={p.lang}>“{p.reason}”</p>}
          {concerns.length > 0 && (
            <dl style={{ margin: "14px 0 0", display: "flex", flexDirection: "column", gap: "8px", fontSize: "16.5px" }}>
              {concerns.map((c) => (<div key={c.id}><dt style={{ fontWeight: 600, color: "#3F6E6A" }}>{c.label}</dt><dd style={{ margin: 0 }} lang={p.lang}>{c.value}</dd></div>))}
            </dl>
          )}
        </section>
      </div>
      <section style={{ ...card, marginTop: "20px", background: "#EAF2EB", border: "none" }} aria-labelledby="after-h">
        <h2 id="after-h" style={{ margin: 0, fontSize: "22px" }}>{es ? "Después de la cita" : "After the visit"}</h2>
        <p style={{ margin: "8px 0 14px", fontSize: "16.5px" }}>
          {otherLang
            ? es
              ? `Envíe al paciente un resumen en palabras sencillas. El paciente pidió intérprete en ${p.interpreterLang}: escriba el resumen en ese idioma o pida a un intérprete o traductor calificado que lo revise.`
              : `Send the patient a recap in plain words. The patient asked for an interpreter in ${p.interpreterLang}: write the recap in that language, or have a qualified interpreter or translator review it.`
            : es
              ? `Envíe al paciente un resumen en palabras sencillas. Escríbalo en el idioma del paciente (${LANG_NAME[prefLang][L].toLowerCase()}) o pida a un intérprete o traductor calificado que lo revise.`
              : `Send the patient a recap in plain words. Write it in the patient’s language (${LANG_NAME[prefLang][L]}) or have a qualified interpreter or translator review it.`}
        </p>
        {!writing && <H as="button" onClick={() => setWriting(true)} style={solidBtn} hover={{ background: "#1B3B33" }}>{es ? "Escribir el resumen" : "Write the recap"}</H>}
      </section>
      {writing && <RecapWriter ctx={ctx} patientLang={prefLang} date={p.date} sample={p.sample} />}
    </>
  );
}

export const SAMPLE_RECAP = {
  // "problem" is quoted word for word from MedlinePlus (tests/visitloop.test.js checks it).
  en: {
    problem: "It's a very common condition that happens when a nerve in your wrist becomes squeezed.",
    plan: "Wear the wrist splint at night.",
    warning: "Call us if your hand gets weaker or the numbness doesn’t go away.",
    followup: "In 6 weeks.",
  },
  es: {
    problem: "Es una afección muy común que ocurre cuando se estrecha un nervio en la muñeca.",
    plan: "Use la férula de muñeca por la noche.",
    warning: "Llámenos si su mano se pone más débil o si el entumecimiento no se quita.",
    followup: "En 6 semanas.",
  },
};

function RecapWriter({ ctx, patientLang, date, sample }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const L = es ? "es" : "en";
  const [draft, setDraft] = useState({ lang: patientLang, date: date || today(), from: "" });
  const [made, setMade] = useState(false);
  const hasContent = RECAP_FIELDS.some((k) => draft[k]?.trim());
  const set = (k) => (e) => {
    setDraft({ ...draft, [k]: e.target.value });
    setMade(false);
  };
  const hints = plainLanguageHints(RECAP_FIELDS.map((k) => draft[k] || "").join("\n"));
  const mismatch = draft.lang !== patientLang;
  const payload = { v: 1, k: "recap", lang: draft.lang, date: draft.date, from: draft.from, sentAt: today(), sample: Boolean(sample), ...Object.fromEntries(RECAP_FIELDS.map((k) => [k, draft[k] || ""])) };
  const fillSample = () => {
    setDraft({ ...draft, ...SAMPLE_RECAP[draft.lang], from: es ? "Clínica de muestra" : "Sample clinic" });
    setMade(false);
  };
  const input = { padding: "12px 14px", fontSize: "17px", borderRadius: "12px", border: "1.5px solid #B9C6B8", background: "#FFFFFF", font: "inherit" };

  return (
    <section style={{ ...card, marginTop: "20px" }} aria-labelledby="rw-h">
      <h2 id="rw-h" style={{ margin: 0, fontSize: "24px" }}>{es ? "Resumen en palabras sencillas" : "Plain-language recap"}</h2>
      <p style={{ margin: "6px 0 16px", fontSize: "16px", color: "#3D4A45" }}>
        {es ? "Frases cortas, palabras de todos los días, un paso por línea. El paciente lo leerá en casa y luego lo explicará con sus palabras." : "Short sentences, everyday words, one step per line. The patient reads it at home, then explains it back in their own words."}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "14px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="rw-lang" style={{ fontWeight: 600 }}>{es ? "Idioma en que lo escribe" : "Language you’re writing in"}</label>
          <select id="rw-lang" value={draft.lang} onChange={set("lang")} style={{ ...input, minHeight: "50px" }}>
            <option value="en">{LANG_NAME.en[L]}</option>
            <option value="es">{LANG_NAME.es[L]}</option>
          </select>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="rw-date" style={{ fontWeight: 600 }}>{es ? "Fecha de la cita" : "Visit date"}</label>
          <input id="rw-date" type="date" value={draft.date} onChange={set("date")} style={{ ...input, minHeight: "50px" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="rw-from" style={{ fontWeight: 600 }}>{es ? "Clínica o equipo (opcional)" : "Clinic or team (optional)"}</label>
          <input id="rw-from" type="text" maxLength={80} value={draft.from} onChange={set("from")} style={{ ...input, minHeight: "50px" }} />
        </div>
      </div>
      {mismatch && (
        <p role="note" style={{ margin: "12px 0 0", background: "#F7E7E0", color: "#5C2E20", borderRadius: "12px", padding: "10px 14px", fontSize: "15.5px" }}>
          {es ? "Este no es el idioma del paciente. CareBridge le dirá al paciente que pida una copia en su idioma o un intérprete; no lo traduce con una máquina." : "This isn’t the patient’s language. CareBridge will tell the patient to ask for a copy in their language or an interpreter; it won’t machine-translate it."}
        </p>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "16px" }}>
        {RECAP_FIELDS.map((k) => (
          <div key={k} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label htmlFor={`rw-${k}`} style={{ fontWeight: 600 }}>{RECAP_LABELS[k][L]}</label>
            <textarea id={`rw-${k}`} rows={k === "plan" ? 3 : 2} maxLength={1200} value={draft[k] || ""} onChange={set(k)} lang={draft.lang} style={{ ...input, resize: "vertical" }} />
          </div>
        ))}
      </div>
      {(hints.longSentences > 0 || hints.longWords.length > 0) && (
        <p role="note" style={{ margin: "12px 0 0", background: "#F4F7F2", borderRadius: "12px", padding: "10px 14px", fontSize: "15px" }}>
          {es ? "Sugerencia: " : "Tip: "}
          {hints.longSentences > 0 && (es ? `${hints.longSentences} frase(s) de más de 20 palabras. ` : `${hints.longSentences} sentence(s) over 20 words. `)}
          {hints.longWords.length > 0 && (es ? `Palabras largas que quizá pueda cambiar: ${hints.longWords.join(", ")}.` : `Long words you might swap for everyday ones: ${hints.longWords.join(", ")}.`)}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "18px" }}>
        {!made && <H as="button" onClick={() => setMade(true)} disabled={!hasContent} style={{ ...solidBtn, opacity: hasContent ? 1 : 0.5 }} hover={{ background: "#1B3B33" }}>{es ? "Crear el enlace para el paciente" : "Make the link for the patient"}</H>}
        {sample && !made && <H as="button" onClick={fillSample} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? "Llenar con un ejemplo" : "Fill in a sample"}</H>}
      </div>
      {made && (
        <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <ShareLink
            url={shareLink(payload)}
            lang={lang}
            toast={toast}
            subject={draft.lang === "es" ? "Resumen de su cita" : "Your visit recap"}
            intro={draft.lang === "es" ? "Este es el resumen de su cita en palabras sencillas:" : "Here is the recap of your visit in plain words:"}
            who={es ? "El paciente puede escanearlo con la cámara de su teléfono antes de irse." : "The patient can scan this with their phone camera before leaving."}
          />
          <p style={{ margin: 0, fontSize: "14.5px", color: "#3D4A45" }}>
            {es ? "Envíelo por el portal del paciente o muéstrelo como código QR. Cualquier persona con el enlace puede leerlo." : "Send it through your patient portal or show it as a QR code. Anyone with the link can read it."}
          </p>
        </div>
      )}
    </section>
  );
}

function TeachBack({ p, ctx }) {
  const es = ctx.lang === "es";
  const L = es ? "es" : "en";
  const flagged = flaggedItems(p);
  return (
    <>
      <h1 style={{ margin: 0, fontSize: "clamp(30px,4vw,46px)", lineHeight: 1.08, letterSpacing: "-.03em", color: GREEN }}>
        {es ? "Lo que entendió el paciente" : "What the patient understood"}{p.name ? `: ${p.name}` : ""}
      </h1>
      <PatientLine p={p} es={es} />
      <div role="note" style={{ marginTop: "18px", background: flagged.length ? "#F7E7E0" : "#EAF2EB", color: flagged.length ? "#5C2E20" : GREEN, borderRadius: "18px", padding: "16px 20px", fontSize: "19px", fontWeight: 700 }}>
        {flagged.length
          ? es ? `El paciente no está seguro en ${flagged.length} de 3 partes. Conviene llamarle.` : `The patient is unsure about ${flagged.length} of 3 parts. Consider a follow-up call.`
          : es ? "El paciente se siente seguro en las 3 partes." : "The patient feels sure about all 3 parts."}
      </div>
      <p style={{ margin: "10px 0 0", fontSize: "15px", color: "#3D4A45" }}>
        {es ? "CareBridge no califica las respuestas. Compare lo que dijo el paciente con lo que usted indicó." : "CareBridge doesn’t grade the answers. Compare what the patient said with what you told them."}
        {p.recapFrom === "me" && (es ? " El resumen de abajo lo escribió el paciente, no la clínica." : " The recap below was written by the patient, not the clinic.")}
      </p>
      <ul style={{ listStyle: "none", margin: "18px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
        {TEACHBACK_ITEMS.map((k) => {
          const flag = flagged.includes(k);
          return (
            <li key={k} style={{ ...card, borderColor: flag ? "#E9B8A6" : "#E2E8E0", background: flag ? "#FBF3EF" : "#FFFEFB" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", justifyContent: "space-between" }}>
                <h2 style={{ margin: 0, fontSize: "19px" }}>{TEACHBACK[k][L]}</h2>
                <Badge tone={flag ? "alert" : "ok"}>{SURE[p.sure[k]]?.[L] || (es ? "Sin respuesta" : "No answer")}</Badge>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "14px", marginTop: "12px" }}>
                <div>
                  <div style={mono}>{p.recapFrom === "team" ? (es ? "Lo que indicó la clínica" : "What the clinic said") : es ? "Notas del paciente" : "Patient’s notes"}</div>
                  <p style={{ margin: "4px 0 0", fontSize: "17px", whiteSpace: "pre-wrap" }} lang={p.lang}>{p.recap[k] || "—"}</p>
                </div>
                <div>
                  <div style={mono}>{es ? "Con sus palabras" : "In their own words"}</div>
                  <p style={{ margin: "4px 0 0", fontSize: "17px", whiteSpace: "pre-wrap" }} lang={p.lang}>{p.answers[k] || (es ? "(en blanco)" : "(left blank)")}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {p.questions.length > 0 && (
        <section style={{ ...card, marginTop: "18px" }}>
          <h2 style={{ margin: 0, fontSize: "20px" }}>{es ? "Preguntas del paciente" : "The patient’s questions"}</h2>
          <ul style={{ margin: "10px 0 0", paddingLeft: "22px", fontSize: "17px" }} lang={p.lang}>{p.questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
        </section>
      )}
    </>
  );
}
