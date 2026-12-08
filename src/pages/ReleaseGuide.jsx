import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate, openTopic } from "../lib/router.js";
import { update, uid, useStore } from "../data/store.js";
import { CTR_GUIDE } from "../content/catalog.js";
import { reviewStatus } from "../content/review.js";
import { CTR_LINKS, CTR_QUESTIONS, CTR_RETRIEVED, CTR_SOURCES, CTR_STAGES } from "../content/carpalTunnelRelease.js";

const GREEN = "#254D43";

/** Simplified cross-section of the wrist. "after" shows the ligament released. */
function WristDiagram({ released, es }) {
  const lig = released ? { left: "M40 64 Q70 40 112 46", right: "M148 46 Q190 40 220 64" } : { left: "M40 64 Q130 22 220 64", right: null };
  return (
    <svg viewBox="0 0 260 190" role="img" aria-labelledby="wd-t" style={{ width: "100%", maxWidth: "380px", display: "block", margin: "0 auto" }}>
      <title id="wd-t">
        {released
          ? es
            ? "Después: el ligamento está cortado, hay más espacio y menos presión sobre el nervio mediano."
            : "After: the ligament is cut, leaving more room and less pressure on the median nerve."
          : es
            ? "Antes: el ligamento forma el techo del túnel y el nervio mediano está apretado."
            : "Before: the ligament forms the roof of the tunnel and the median nerve is squeezed."}
      </title>
      <path d="M22 150 Q130 186 238 150 L238 92 Q130 120 22 92 Z" fill="#DDE4DB" />
      {[50, 92, 134, 176, 210].map((x, i) => (
        <ellipse key={i} cx={x} cy={136} rx="19" ry="13" fill="#C9D3C7" />
      ))}
      <path d={lig.left} stroke={GREEN} strokeWidth="9" fill="none" strokeLinecap="round" style={{ transition: "d .5s" }} />
      {lig.right && <path d={lig.right} stroke={GREEN} strokeWidth="9" fill="none" strokeLinecap="round" />}
      {[[88, 92], [112, 100], [150, 100], [172, 92], [104, 76], [158, 76]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={released ? y + 2 : y + 6} r="10" fill="#A8BFA8" style={{ transition: "cy .5s" }} />
      ))}
      <ellipse cx="130" cy={released ? 66 : 74} rx={released ? 17 : 14} ry={released ? 13 : 8} fill="#E9B8A6" stroke="#C97F67" strokeWidth="3" style={{ transition: "all .5s" }} />
      {released && <path d="M118 34 L130 50 L142 34" stroke="#C97F67" strokeWidth="2.5" fill="none" strokeDasharray="4 4" />}
    </svg>
  );
}

function SourceChip({ src, lang }) {
  const s = CTR_SOURCES[src];
  return (
    <a href={s.url[lang] || s.url.en} target="_blank" rel="noopener noreferrer" style={{ fontFamily: "'DM Mono',monospace", fontSize: "11.5px", letterSpacing: ".04em", color: "#3F6E6A" }}>
      {(lang === "es" ? "FUENTE: " : "SOURCE: ") + (s.title[lang] || s.title.en).toUpperCase()} · MEDLINEPLUS ↗
    </a>
  );
}

function Block({ b, lang }) {
  const es = lang === "es";
  if (b.kind === "cb") {
    return (
      <div style={{ background: "#F7E7E0", borderRadius: "16px", padding: "14px 18px", color: "#5C2E20" }}>
        <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "11.5px", letterSpacing: ".06em", color: "#7A3E2B", marginBottom: "4px" }}>{es ? "NOTA DE CAREBRIDGE" : "CAREBRIDGE NOTE"}</div>
        <p style={{ margin: 0 }}>{b[lang] || b.en}</p>
      </div>
    );
  }
  const body =
    b.kind === "list" ? (
      <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
        {(b[lang] || b.en).map((li, i) => (
          <li key={i}>{li}</li>
        ))}
      </ul>
    ) : (
      <p style={{ margin: 0, fontSize: b.em ? "19px" : "17px", fontWeight: b.em ? 600 : 400, color: b.em ? GREEN : "#27332F", textWrap: "pretty" }}>{b[lang] || b.en}</p>
    );
  return (
    <blockquote style={{ margin: 0, borderLeft: "3px solid #A8BFA8", padding: "2px 0 2px 16px", display: "flex", flexDirection: "column", gap: "6px" }}>
      {body}
      <SourceChip src={b.src} lang={lang} />
    </blockquote>
  );
}

export default function ReleaseGuide({ ctx }) {
  const { lang, toast, route } = ctx;
  const es = lang === "es";
  const savedProcedures = useStore((s) => s.savedProcedures);
  const careNote = useStore((s) => s.careNotes[CTR_GUIDE.id] || "");
  const existing = useStore((s) => s.questions);
  const [stageIdx, setStageIdx] = useState(() => Math.max(0, CTR_STAGES.findIndex((s) => s.id === route.query.stage)));
  const [released, setReleased] = useState(false);
  const [picked, setPicked] = useState({});
  const [draft, setDraft] = useState(careNote);
  const [pickErr, setPickErr] = useState(false);

  const stage = CTR_STAGES[stageIdx];
  const name = CTR_GUIDE.title[lang];
  const isSaved = savedProcedures.some((x) => x.id === CTR_GUIDE.id);
  const existingTexts = new Set(existing.map((q) => q.text));

  const go = (i) => {
    setStageIdx(i);
    document.getElementById("ctr-stage")?.focus({ preventScroll: true });
    document.getElementById("ctr-steps")?.scrollIntoView({ behavior: ctx.prefs.reduceMotion ? "auto" : "smooth", block: "start" });
  };
  const toggleSave = () => {
    update((s) => ({ ...s, savedProcedures: isSaved ? s.savedProcedures.filter((x) => x.id !== CTR_GUIDE.id) : [{ id: CTR_GUIDE.id, savedAt: new Date().toISOString() }, ...s.savedProcedures] }));
    toast(isSaved ? (es ? "Quitado del cuaderno" : "Removed from Notebook") : es ? "Guía guardada en el cuaderno" : "Guide saved to Notebook");
  };
  const addQs = () => {
    const chosen = CTR_QUESTIONS.filter((_, i) => picked[i]).map((q) => q[lang] || q.en);
    if (!chosen.length) {
      setPickErr(true);
      return;
    }
    const fresh = chosen.filter((t) => !existingTexts.has(t));
    const now = new Date().toISOString();
    update((s) => ({ ...s, questions: [...s.questions, ...fresh.map((text) => ({ id: uid(), text, priority: false, source: name, createdAt: now }))] }));
    setPicked({});
    toast(fresh.length ? (es ? `${fresh.length} pregunta(s) agregada(s) a Mi cita` : `Added ${fresh.length} question${fresh.length === 1 ? "" : "s"} to My Visit`) : es ? "Ya estaban en su lista" : "Those are already in your list");
  };
  const saveNote = () => {
    update((s) => ({ ...s, careNotes: { ...s.careNotes, [CTR_GUIDE.id]: draft.slice(0, 4000) } }));
    toast(es ? "Notas guardadas en el cuaderno" : "Notes saved to Notebook");
  };

  const btn = { background: GREEN, color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "13px 20px", fontWeight: "600", cursor: "pointer" };
  const outline = { background: "transparent", color: GREEN, border: "1.5px solid #A8BFA8", borderRadius: "999px", padding: "12px 18px", fontWeight: "600", cursor: "pointer" };
  const retrieved = new Date(`${CTR_RETRIEVED}T00:00:00Z`).toLocaleDateString(es ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <main style={{ maxWidth: "1080px", margin: "0 auto", padding: "32px 24px 110px", animation: "cbUp .35s ease" }}>
      <nav aria-label="Breadcrumb" style={{ fontSize: "14.5px", color: "#55635E", display: "flex", gap: "8px", alignItems: "center" }}>
        <button onClick={() => navigate("/next")} style={{ background: "none", border: "none", padding: "4px 0", color: "#3F6E6A", fontWeight: "600", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px" }}>{ctx.t.nav.next}</button>
        <span aria-hidden="true">›</span>
        <span>{name}</span>
      </nav>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", justifyContent: "space-between", alignItems: "flex-end", marginTop: "18px" }}>
        <div style={{ maxWidth: "700px" }}>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", color: "#3F6E6A" }}>{CTR_GUIDE.kind[lang]} · {es ? "GUÍA INTERACTIVA" : "INTERACTIVE GUIDE"}</div>
          <h1 style={{ margin: "8px 0 0", fontSize: "clamp(34px,4.4vw,56px)", lineHeight: "1.04", letterSpacing: "-.04em", fontWeight: "600", color: GREEN }}>{name}</h1>
          <p style={{ margin: "12px 0 0", fontSize: "19px", color: "#3D4A45" }}>
            {es ? "Qué es, cómo prepararse y qué preguntar, en cinco pasos cortos. Cada dato médico es una cita textual de MedlinePlus." : "What it is, how to prepare and what to ask, in five short steps. Every medical fact is quoted word for word from MedlinePlus."}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <H as="button" onClick={toggleSave} aria-pressed={isSaved} style={{ ...outline, background: isSaved ? "#EAF2EB" : "transparent" }} hover={{ background: "#EAF2EB" }}>{isSaved ? (es ? "Guardada ✓" : "Saved ✓") : es ? "Guardar en el cuaderno" : "Save to Notebook"}</H>
          <H as="button" onClick={() => openTopic(CTR_SOURCES.cts.url[lang], CTR_SOURCES.cts.title[lang])} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Leer sobre el síndrome" : "Read about the condition"}</H>
        </div>
      </div>

      <div role="note" style={{ marginTop: "22px", background: "#F7E7E0", borderRadius: "18px", padding: "14px 18px", color: "#5C2E20", fontSize: "15.5px" }}>
        {es ? "Esta guía es educación general, no un plan de tratamiento. Si su cirujano le dio instrucciones, siga las de su cirujano. Si nota algo que le preocupa después de una cirugía, llame a su equipo de salud; en una emergencia, llame al 911." : "This guide is general education, not a treatment plan. If your surgeon gave you instructions, follow theirs. If something worries you after surgery, call your care team; in an emergency, call 911."}
      </div>

      <ol id="ctr-steps" aria-label={es ? "Pasos de la guía" : "Guide steps"} style={{ listStyle: "none", padding: 0, margin: "28px 0 0", display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: "6px", scrollMarginTop: "90px" }}>
        {CTR_STAGES.map((s, i) => {
          const on = i === stageIdx;
          const done = i < stageIdx;
          return (
            <li key={s.id}>
              <button onClick={() => go(i)} aria-current={on ? "step" : undefined} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start", background: "none", border: "none", padding: "4px 0", cursor: "pointer", textAlign: "left" }}>
                <span style={{ height: "6px", width: "100%", borderRadius: "9px", background: on || done ? GREEN : "#DDE4DB" }}></span>
                <span style={{ fontSize: ctx.narrow ? "12.5px" : "15px", fontWeight: on ? 700 : 500, color: on ? GREEN : "#3D4A45" }}>
                  <span aria-hidden="true">{i + 1}. </span>
                  {s.label[lang]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <section id="ctr-stage" tabIndex={-1} aria-labelledby="ctr-stage-h" style={{ marginTop: "20px", background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "28px", padding: "clamp(22px,4vw,40px)", outline: "none" }}>
        <h2 id="ctr-stage-h" style={{ margin: 0, fontSize: "28px", letterSpacing: "-.025em", fontWeight: 600 }}>{stage.title[lang]}</h2>
        <div style={{ display: "grid", gridTemplateColumns: stage.diagram && !ctx.narrow ? "1.1fr 1fr" : "1fr", gap: "28px", marginTop: "22px", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {stage.blocks.map((b, i) => (
              <Block key={i} b={b} lang={lang} />
            ))}
          </div>
          {stage.diagram && (
            <figure style={{ margin: 0, background: "#F4F7F2", borderRadius: "20px", padding: "20px 16px" }}>
              <div role="radiogroup" aria-label={es ? "Vista del diagrama" : "Diagram view"} style={{ display: "flex", justifyContent: "center", gap: "6px", marginBottom: "14px" }}>
                {[false, true].map((v) => (
                  <button key={String(v)} role="radio" aria-checked={released === v} onClick={() => setReleased(v)} style={{ border: "none", borderRadius: "999px", padding: "8px 16px", fontWeight: 600, cursor: "pointer", background: released === v ? GREEN : "#FFFEFB", color: released === v ? "#FAF9F6" : "#27332F" }}>
                    {v ? (es ? "Después de la liberación" : "After release") : es ? "Antes" : "Before"}
                  </button>
                ))}
              </div>
              <WristDiagram released={released} es={es} />
              <figcaption style={{ marginTop: "12px", fontSize: "14px", color: "#3D4A45", display: "flex", flexWrap: "wrap", gap: "10px 16px", justifyContent: "center" }}>
                <span><span aria-hidden="true" style={{ display: "inline-block", width: "16px", height: "6px", background: GREEN, borderRadius: "3px", marginRight: "6px", verticalAlign: "middle" }}></span>{es ? "Ligamento" : "Ligament"}</span>
                <span><span aria-hidden="true" style={{ display: "inline-block", width: "12px", height: "12px", background: "#E9B8A6", border: "2px solid #C97F67", borderRadius: "50%", marginRight: "6px", verticalAlign: "middle" }}></span>{es ? "Nervio mediano" : "Median nerve"}</span>
                <span><span aria-hidden="true" style={{ display: "inline-block", width: "12px", height: "12px", background: "#A8BFA8", borderRadius: "50%", marginRight: "6px", verticalAlign: "middle" }}></span>{es ? "Tendones" : "Tendons"}</span>
                <span><span aria-hidden="true" style={{ display: "inline-block", width: "16px", height: "10px", background: "#C9D3C7", borderRadius: "5px", marginRight: "6px", verticalAlign: "middle" }}></span>{es ? "Huesos de la muñeca" : "Wrist bones"}</span>
              </figcaption>
              <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: "12.5px", color: "#55635E" }}>{es ? "Dibujo simplificado hecho por CareBridge, no está a escala." : "Simplified drawing made by CareBridge, not to scale."}</p>
            </figure>
          )}
        </div>

        {stage.questions && (
          <div style={{ marginTop: "24px" }}>
            <fieldset style={{ border: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
              <legend style={{ fontWeight: 600, marginBottom: "10px" }}>{es ? "Elija las preguntas que quiere llevar" : "Pick the questions you want to bring"}</legend>
              {CTR_QUESTIONS.map((q, i) => {
                const text = q[lang] || q.en;
                const inList = existingTexts.has(text);
                return (
                  <label key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "12px 16px", borderRadius: "16px", border: `2px solid ${picked[i] ? GREEN : "#E2E8E0"}`, background: picked[i] ? "#F4F7F2" : "#FFFEFB", cursor: "pointer" }}>
                    <input type="checkbox" checked={Boolean(picked[i])} onChange={() => { setPicked((p) => ({ ...p, [i]: !p[i] })); setPickErr(false); }} style={{ width: "20px", height: "20px", accentColor: GREEN, flex: "none", marginTop: "3px" }} />
                    <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span>{text}</span>
                      <span style={{ fontSize: "12.5px", color: "#55635E" }}>
                        {q.src === "after" ? (es ? "Sugerida por MedlinePlus" : "Suggested by MedlinePlus") : es ? "Sugerida por CareBridge" : "Suggested by CareBridge"}
                        {inList ? (es ? " · ya está en Mi cita" : " · already in My Visit") : ""}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            {pickErr && <p role="alert" style={{ margin: "10px 0 0", color: "#8A3A22", fontWeight: 500 }}>{es ? "Elija al menos una pregunta." : "Pick at least one question."}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" }}>
              <H as="button" onClick={addQs} style={btn} hover={{ background: "#1B3B33" }}>{es ? "Agregar a Mi cita" : "Add to My Visit"}</H>
              <H as="button" onClick={() => navigate("/visit/3")} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Ver Mi cita →" : "Go to My Visit →"}</H>
            </div>

            <div style={{ marginTop: "28px" }}>
              <label htmlFor="ctr-notes" style={{ fontWeight: 600, display: "block" }}>{es ? "Lo que me dijo mi cirujano" : "What my surgeon told me"}</label>
              <p style={{ margin: "4px 0 8px", fontSize: "14.5px", color: "#55635E" }}>{es ? "Escriba aquí las instrucciones de su equipo. Se guarda solo en este navegador." : "Write down your care team’s instructions. Saved only in this browser."}</p>
              <textarea id="ctr-notes" rows="5" maxLength={4000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={es ? "p. ej., Cuándo me quitan los puntos" : "e.g. When my stitches come out"} style={{ width: "100%", padding: "12px 14px", borderRadius: "14px", border: "1.5px solid #D5DED3", font: "inherit", background: "#FFFEFB", resize: "vertical" }} />
              <H as="button" onClick={saveNote} style={{ ...outline, marginTop: "8px" }} hover={{ background: "#EAF2EB" }}>{es ? "Guardar notas" : "Save notes"}</H>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "30px" }}>
          {stageIdx > 0 ? <H as="button" onClick={() => go(stageIdx - 1)} style={outline} hover={{ background: "#EAF2EB" }}>← {CTR_STAGES[stageIdx - 1].label[lang]}</H> : <span />}
          {stageIdx < CTR_STAGES.length - 1 && <H as="button" onClick={() => go(stageIdx + 1)} style={btn} hover={{ background: "#1B3B33" }}>{CTR_STAGES[stageIdx + 1].label[lang]} →</H>}
        </div>
      </section>

      <section aria-labelledby="ctr-src" style={{ marginTop: "28px", fontSize: "14.5px", color: "#3D4A45" }}>
        <h2 id="ctr-src" style={{ fontSize: "17px", margin: "0 0 8px" }}>{es ? "Fuentes" : "Sources"}</h2>
        <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "4px" }}>
          {Object.values(CTR_SOURCES).map((s) => (
            <li key={s.url.en}>
              <a href={s.url[lang]} target="_blank" rel="noopener noreferrer">{s.title[lang]}</a> · {s.org[lang]} · {es ? "consultado el" : "retrieved"} {retrieved}
            </li>
          ))}
          {CTR_LINKS.map((l) => (
            <li key={l.url.en}>
              <a href={l.url[lang]} target="_blank" rel="noopener noreferrer">{l.label[lang]}</a> {es ? "(lectura adicional)" : "(further reading)"}
            </li>
          ))}
        </ul>
        <p style={{ margin: "10px 0 0", fontSize: "13px", color: "#55635E" }}>
          {(() => {
            const r = reviewStatus("guide");
            if (r) return es ? `Las citas en español vienen de MedlinePlus en español (NLM). El texto propio de CareBridge fue revisado por ${r.reviewer} el ${r.date}.` : `Spanish quotes come from MedlinePlus en español (NLM). CareBridge’s own Spanish wording was reviewed by ${r.reviewer} on ${r.date}.`;
            return es ? "Las citas en español vienen de MedlinePlus en español (NLM). Los títulos, notas y preguntas de CareBridge en español aún no han sido revisados por un traductor médico calificado." : "Spanish quotes come from MedlinePlus en español (NLM). CareBridge’s own Spanish headings, notes and questions have not yet been reviewed by a qualified medical translator.";
          })()}
        </p>
      </section>
    </main>
  );
}
