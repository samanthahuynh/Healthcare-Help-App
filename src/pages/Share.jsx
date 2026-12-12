import React, { useMemo, useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { update, useStore } from "../data/store.js";
import { CONCERN_PROMPTS, CONCERN_PROMPTS_ES, OPTION_ES, formatDate, formatTime, orderedQuestions } from "../lib/visit.js";
import { MAX_SHARED_QUESTIONS, shareLink } from "../lib/share.js";
import ShareLink, { SharePrivacy, lineBtn, solidBtn } from "../ui/ShareLink.jsx";

const GREEN = "#254D43";
const card = { background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "clamp(20px,4vw,32px)" };
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = {};

/** Before the visit: the person chooses to send their reason, concerns and top questions to the clinic. */
export default function Share({ ctx }) {
  const { lang, toast, route } = ctx;
  const es = lang === "es";
  const step = route.param === "2" ? 2 : 1;
  const visit = useStore((s) => s.appointment);
  const questions = useStore((s) => s.questions);
  const profile = useStore((s) => s.profile);
  const share = useStore((s) => s.prefs.share) || EMPTY;
  const [made, setMade] = useState(false);

  const setShare = (patch) => update((s) => ({ ...s, prefs: { ...s.prefs, share: { ...(s.prefs.share || {}), ...patch } } }));
  const interpreter = share.interpreter || "";
  const includeName = share.includeName !== false && Boolean(profile?.displayName);

  const top = orderedQuestions(questions).slice(0, MAX_SHARED_QUESTIONS);
  const concerns = CONCERN_PROMPTS.map((p) => ({ id: p.id, label: es ? CONCERN_PROMPTS_ES[p.id] : p.label, value: visit.concerns?.[p.id]?.trim() || "" })).filter((c) => c.value);
  const nothingYet = !visit.reason?.trim() && !top.length && !concerns.length;

  const payload = {
    v: 1,
    k: "pre",
    lang,
    sentAt: today(),
    name: includeName ? profile.displayName : "",
    date: visit.date,
    time: visit.time,
    specialty: visit.specialty,
    reason: visit.reason,
    concerns: Object.fromEntries(concerns.map((c) => [c.id, c.value])),
    questions: top.map((q) => ({ t: q.text, p: Boolean(q.priority) })),
    interpreter,
    interpreterLang: interpreter === "yes" ? share.interpreterLang || (es ? "Español" : "") : "",
  };
  const url = useMemo(() => (made ? shareLink(payload) : ""), [made, JSON.stringify(payload)]);

  const choose = (v) => {
    setShare({ interpreter: v });
    if (v !== "yes") navigate("/share/2");
  };
  const opts = [
    { v: "yes", label: es ? "Sí, por favor" : "Yes, please" },
    { v: "no", label: es ? "No, gracias" : "No, thank you" },
    { v: "unsure", label: es ? "No estoy seguro" : "I’m not sure" },
  ];

  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      {!nothingYet && <p style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#3F6E6A" }}>{es ? `Enviar a mi clínica · Paso ${step} de 2` : `Send to my clinic · Step ${step} of 2`}</p>}

      {nothingYet ? (
        <section style={{ ...card, marginTop: "14px" }}>
          <h1 style={{ margin: 0, fontSize: "clamp(28px,4.5vw,38px)", color: GREEN }}>{es ? "Primero, prepare su cita" : "First, get ready for your visit"}</h1>
          <p style={{ margin: "10px 0 20px", fontSize: "19px" }}>{es ? "Escriba el motivo de su cita y sus preguntas. Luego puede enviarlas a su clínica." : "Write down why you’re going and your questions. Then you can send them to your clinic."}</p>
          <H as="button" onClick={() => navigate("/visit/1")} style={solidBtn} hover={{ background: "#1B3B33" }}>{es ? "Preparar mi cita" : "Get ready for my visit"}</H>
        </section>
      ) : step === 1 ? (
        <section aria-labelledby="int-h" style={{ marginTop: "14px" }}>
          <h1 id="int-h" style={{ margin: 0, fontSize: "clamp(30px,5vw,42px)", lineHeight: 1.15, color: GREEN }}>{es ? "¿Quiere un intérprete en su cita?" : "Would you like an interpreter at your visit?"}</h1>
          <p style={{ margin: "10px 0 22px", fontSize: "19px", color: "#2F3B37" }}>{es ? "Su clínica lo verá antes de la cita. Muchas clínicas ofrecen intérpretes sin costo." : "Your clinic will see this before the visit. Many clinics offer interpreters at no cost."}</p>
          <div role="group" aria-labelledby="int-h" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {opts.map((o) => (
              <H key={o.v} as="button" aria-pressed={interpreter === o.v} onClick={() => choose(o.v)} style={{ minHeight: "64px", textAlign: "left", padding: "14px 20px", borderRadius: "16px", fontSize: "20px", fontWeight: 700, cursor: "pointer", border: `3px solid ${interpreter === o.v ? GREEN : "#B9C6B8"}`, background: interpreter === o.v ? "#EAF2EB" : "#FFFFFF", color: "#1F2B27" }} hover={{ background: "#EAF2EB" }}>
                {o.label}
              </H>
            ))}
          </div>
          {interpreter === "yes" && (
            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <label htmlFor="int-lang" style={{ fontWeight: 700, fontSize: "19px" }}>{es ? "¿En qué idioma?" : "Which language?"}</label>
              <input id="int-lang" type="text" maxLength={40} value={share.interpreterLang ?? (es ? "Español" : "")} onChange={(e) => setShare({ interpreterLang: e.target.value })} placeholder={es ? "Por ejemplo: Español" : "For example: Spanish, Vietnamese, ASL"} style={{ minHeight: "56px", padding: "10px 14px", fontSize: "19px", borderRadius: "12px", border: "2px solid #7F8F88" }} />
              <H as="button" onClick={() => navigate("/share/2")} style={{ ...solidBtn, alignSelf: "flex-start", marginTop: "8px" }} hover={{ background: "#1B3B33" }}>{es ? "Siguiente" : "Next"}</H>
            </div>
          )}
          <H as="button" onClick={() => navigate("/visit/4")} style={{ ...lineBtn, marginTop: "26px" }} hover={{ background: "#EAF2EB" }}>{es ? "Volver a mi hoja" : "Back to my visit sheet"}</H>
        </section>
      ) : (
        <section aria-labelledby="prev-h" style={{ marginTop: "14px" }}>
          <h1 id="prev-h" style={{ margin: 0, fontSize: "clamp(30px,5vw,42px)", lineHeight: 1.15, color: GREEN }}>{es ? "Esto es lo que verá su clínica" : "This is what your clinic will see"}</h1>
          <p style={{ margin: "10px 0 20px", fontSize: "19px", color: "#2F3B37" }}>{es ? "Así su médico puede leer sus preguntas antes de entrar. Revise que todo esté bien." : "That way your doctor can read your questions before walking in. Check that it looks right."}</p>

          <article style={card} aria-label={es ? "Vista previa" : "Preview"}>
            {profile?.displayName && (
              <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", fontSize: "18px", marginBottom: "10px", cursor: "pointer" }}>
                <input type="checkbox" checked={includeName} onChange={(e) => setShare({ includeName: e.target.checked })} style={{ width: "26px", height: "26px" }} />
                {es ? `Incluir mi nombre (${profile.displayName})` : `Include my name (${profile.displayName})`}
              </label>
            )}
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 16px", fontSize: "18px" }}>
              {includeName && (<><dt style={{ fontWeight: 700 }}>{es ? "Nombre" : "Name"}</dt><dd style={{ margin: 0 }}>{profile.displayName}</dd></>)}
              <dt style={{ fontWeight: 700 }}>{es ? "Cita" : "Visit"}</dt>
              <dd style={{ margin: 0 }}>{visit.date ? [formatDate(visit.date, lang, { weekday: "short", month: "short", day: "numeric" }), formatTime(visit.time, lang)].filter(Boolean).join(" · ") : "—"} · {(es && OPTION_ES[visit.specialty]) || visit.specialty}</dd>
              <dt style={{ fontWeight: 700 }}>{es ? "Intérprete" : "Interpreter"}</dt>
              <dd style={{ margin: 0 }}>{interpreter === "yes" ? `${es ? "Sí" : "Yes"}${payload.interpreterLang ? ` · ${payload.interpreterLang}` : ""}` : interpreter === "no" ? "No" : interpreter === "unsure" ? (es ? "No está seguro" : "Not sure") : "—"}</dd>
            </dl>
            {visit.reason?.trim() && (<><h2 style={{ margin: "18px 0 4px", fontSize: "19px", color: GREEN }}>{es ? "Motivo de la cita" : "Reason for the visit"}</h2><p style={{ margin: 0, fontSize: "18px" }}>{visit.reason}</p></>)}
            {top.length > 0 && (
              <>
                <h2 style={{ margin: "18px 0 6px", fontSize: "19px", color: GREEN }}>{es ? "Mis preguntas principales" : "My top questions"}</h2>
                <ol style={{ margin: 0, paddingLeft: "24px", fontSize: "18px", display: "flex", flexDirection: "column", gap: "4px" }}>
                  {top.map((q) => (<li key={q.id} style={{ fontWeight: q.priority ? 700 : 400 }}>{q.priority ? "★ " : ""}{q.text}</li>))}
                </ol>
                {questions.length > top.length && <p style={{ margin: "6px 0 0", fontSize: "15px", color: "#3D4A45" }}>{es ? `Se envían las primeras ${top.length}. Ponga primero las más importantes.` : `Only the first ${top.length} are sent. Put the most important first.`}</p>}
              </>
            )}
            {concerns.length > 0 && (
              <>
                <h2 style={{ margin: "18px 0 6px", fontSize: "19px", color: GREEN }}>{es ? "Lo que ha estado pasando" : "What’s been going on"}</h2>
                <dl style={{ margin: 0, fontSize: "17px" }}>
                  {concerns.map((c) => (<div key={c.id} style={{ marginBottom: "6px" }}><dt style={{ fontWeight: 600 }}>{c.label}</dt><dd style={{ margin: 0 }}>{c.value}</dd></div>))}
                </dl>
              </>
            )}
            <H as="button" onClick={() => navigate("/visit/1")} style={{ ...lineBtn, marginTop: "18px", minHeight: "48px", fontSize: "16px" }} hover={{ background: "#EAF2EB" }}>{es ? "Cambiar algo" : "Change something"}</H>
          </article>

          <div style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
            {!made ? (
              <H as="button" onClick={() => setMade(true)} style={{ ...solidBtn, alignSelf: "flex-start", minHeight: "64px", fontSize: "20px" }} hover={{ background: "#1B3B33" }}>{es ? "Crear el enlace para mi clínica" : "Make the link for my clinic"}</H>
            ) : (
              <ShareLink
                url={url}
                lang={lang}
                toast={toast}
                subject={es ? "Mis preguntas antes de la cita" : "My questions before my appointment"}
                intro={es ? "Hola, estas son mis preguntas para mi próxima cita:" : "Hello, here are my questions for my upcoming appointment:"}
                who={es ? "Muestre este código en la recepción si su clínica lo puede escanear." : "Show this code at the front desk if your clinic can scan it."}
              />
            )}
            <SharePrivacy lang={lang} />
            <H as="button" onClick={() => navigate("/share/1")} style={{ ...lineBtn, alignSelf: "flex-start" }} hover={{ background: "#EAF2EB" }}>{es ? "Atrás" : "Back"}</H>
          </div>
        </section>
      )}
    </main>
  );
}
