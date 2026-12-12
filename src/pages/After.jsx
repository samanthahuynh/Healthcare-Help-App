import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { update, uid, useStore } from "../data/store.js";
import { RECAP_FIELDS, TEACHBACK_ITEMS, flaggedItems, shareLink } from "../lib/share.js";
import ShareLink, { SharePrivacy, lineBtn, solidBtn } from "../ui/ShareLink.jsx";
import { LanguageReview } from "../ui/Status.jsx";
import { reviewStatus } from "../content/review.js";
import { RECAP_LABELS, RecapCard } from "../ui/Recap.jsx";

const GREEN = "#254D43";
const card = { background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "clamp(20px,4vw,32px)" };
const h1 = { margin: 0, fontSize: "clamp(30px,5vw,42px)", lineHeight: 1.15, letterSpacing: "-.01em", color: GREEN };
const lead = { margin: "10px 0 22px", fontSize: "19px", color: "#2F3B37" };
const NONE = [];
const today = () => new Date().toISOString().slice(0, 10);


// "Teach-back": the person explains the plan in their own words. CareBridge
// doesn't grade the answers; it only notes where the person feels unsure, so the
// care team can follow up.
export const TEACHBACK = {
  problem: { en: "In your own words, what is the main health problem?", es: "Con sus propias palabras, ¿cuál es el problema de salud principal?" },
  plan: { en: "What do you need to do next, at home?", es: "¿Qué necesita hacer ahora, en casa?" },
  warning: { en: "What signs mean you should call your care team or get help?", es: "¿Qué señales indican que debe llamar a su equipo de salud o buscar ayuda?" },
};
// Where each teach-back answer is compared in the recap. "plan" also shows medicines.
const RECAP_FOR = { problem: ["problem"], plan: ["plan", "meds"], warning: ["warning"] };

export const SURE = {
  sure: { en: "I feel sure", es: "Me siento seguro" },
  unsure: { en: "A little unsure", es: "Un poco inseguro" },
  notsure: { en: "Not sure at all", es: "Nada seguro" },
};

/** After the visit: keep a plain-language recap, then explain it back to check understanding. */
export default function After({ ctx }) {
  const { lang, route } = ctx;
  const es = lang === "es";
  const recaps = (useStore((s) => s.recaps) || NONE);
  const profile = useStore((s) => s.profile);
  const recap = recaps.find((r) => r.id === route.query.id) || recaps[0] || null;
  const section = route.param || "";
  const sub = (route.path || "").split("?")[0].split("/")[3] || "";

  const setRecap = (id, fn) => update((s) => ({ ...s, recaps: s.recaps.map((r) => (r.id === id ? fn(r) : r)) }));

  if (section === "write") return <WriteRecap ctx={ctx} />;
  if (!recap) return <NoRecap es={es} />;
  if (section === "check") return <Check key={sub || "1"} ctx={ctx} recap={recap} n={Math.min(3, Math.max(1, Number(sub) || 1))} setRecap={setRecap} />;
  if (section === "done") return <Done ctx={ctx} recap={recap} profile={profile} />;

  const tb = recap.teachBack;
  const otherRecaps = recaps.filter((r) => r.id !== recap.id);
  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={h1}>{es ? "Después de mi cita" : "After my visit"}</h1>
      <p style={lead}>{es ? "Esto es lo que le dijo su equipo de salud, en palabras sencillas." : "Here’s what your care team told you, in plain words."}</p>
      <RecapCard recap={recap} lang={lang} />
      <section style={{ ...card, marginTop: "18px", background: "#EAF2EB", border: "none" }} aria-labelledby="tb-h">
        <h2 id="tb-h" style={{ margin: 0, fontSize: "24px", color: GREEN }}>{es ? "¿Lo puede explicar con sus palabras?" : "Can you explain it in your own words?"}</h2>
        <p style={{ margin: "8px 0 16px", fontSize: "18px" }}>
          {es
            ? "Tres preguntas cortas. No es un examen: le ayuda a ver qué preguntar, y si quiere, su clínica puede ver dónde tiene dudas."
            : "Three short questions. It isn’t a test: it helps you see what to ask, and if you want, your clinic can see where you’re unsure."}
        </p>
        <H as="button" onClick={() => navigate("/after/check/1", { id: recap.id })} style={solidBtn} hover={{ background: "#1B3B33" }}>
          {tb?.doneAt ? (es ? "Hacerlo otra vez" : "Do it again") : es ? "Empezar" : "Start"}
        </H>
        {tb?.doneAt && (
          <H as="button" onClick={() => navigate("/after/done", { id: recap.id })} style={{ ...lineBtn, marginLeft: "10px" }} hover={{ background: "#FFFFFF" }}>{es ? "Ver mis respuestas" : "See my answers"}</H>
        )}
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "18px" }}>
        <H as="button" onClick={() => navigate("/after/write")} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? "Anotar otra cita" : "Write down another visit"}</H>
        {otherRecaps.length > 0 && (
          <H as="button" onClick={() => navigate("/notebook", { tab: "recaps" })} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? `Resúmenes anteriores (${otherRecaps.length})` : `Earlier recaps (${otherRecaps.length})`}</H>
        )}
      </div>
      {es && <LanguageReview review={reviewStatus("visitLoop")} style={{ marginTop: "20px" }} />}
    </main>
  );
}

function NoRecap({ es }) {
  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={h1}>{es ? "¿Qué le dijo su equipo de salud?" : "What did your care team tell you?"}</h1>
      <p style={lead}>
        {es
          ? "Anótelo mientras lo recuerda. Si su clínica usa CareBridge, también le puede enviar un resumen en palabras sencillas."
          : "Write it down while you remember. If your clinic uses CareBridge, they can also send you a recap in plain words."}
      </p>
      <H as="button" onClick={() => navigate("/after/write")} style={{ ...solidBtn, minHeight: "64px", fontSize: "20px" }} hover={{ background: "#1B3B33" }}>{es ? "Anotar lo que me dijeron" : "Write down what they told me"}</H>
      <p style={{ margin: "22px 0 0", fontSize: "17px", color: "#3D4A45" }}>
        {es ? "¿Recibió un enlace de su clínica? Ábralo en este teléfono o computadora y se guardará aquí." : "Got a link from your clinic? Open it on this phone or computer and it will be saved here."}
      </p>
    </main>
  );
}

function WriteRecap({ ctx }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const [draft, setDraft] = useState({ date: today() });
  const [err, setErr] = useState(false);
  const save = () => {
    if (!draft.problem?.trim() && !draft.plan?.trim()) {
      setErr(true);
      document.getElementById("r-problem")?.focus();
      return;
    }
    const id = uid();
    const clean = Object.fromEntries(RECAP_FIELDS.map((k) => [k, (draft[k] || "").trim().slice(0, 1200)]));
    update((s) => ({ ...s, recaps: [{ id, from: "me", lang, date: draft.date || today(), clinic: "", ...clean, savedAt: new Date().toISOString(), teachBack: null }, ...(s.recaps || [])] }));
    toast(es ? "Guardado en este dispositivo" : "Saved on this device");
    navigate("/after", { id });
  };
  const hints = {
    problem: es ? "Por ejemplo: un nervio apretado en la muñeca" : "For example: a squeezed nerve in my wrist",
    plan: es ? "Por ejemplo: usar la férula de noche" : "For example: wear the splint at night",
    meds: es ? "Nombre, cuánto y cuándo" : "Name, how much and when",
    warning: es ? "Lo que le dijeron que vigile" : "What they told you to watch for",
    followup: es ? "Por ejemplo: en 6 semanas" : "For example: in 6 weeks",
  };
  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={h1}>{es ? "¿Qué le dijo su equipo de salud?" : "What did your care team tell you?"}</h1>
      <p style={lead}>{es ? "Notas cortas están bien. Deje en blanco lo que no le dijeron. Se guarda solo en este dispositivo." : "Short notes are fine. Leave blank anything they didn’t mention. Saved only on this device."}</p>
      <section style={{ ...card, display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="r-date" style={{ fontWeight: 700, fontSize: "19px" }}>{es ? "Fecha de la cita" : "Date of the visit"}</label>
          <input id="r-date" type="date" value={draft.date || ""} onChange={(e) => setDraft({ ...draft, date: e.target.value })} style={{ minHeight: "56px", padding: "10px 14px", fontSize: "19px", borderRadius: "12px", border: "2px solid #7F8F88", maxWidth: "260px" }} />
        </div>
        {RECAP_FIELDS.map((k) => (
          <div key={k} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label htmlFor={`r-${k}`} style={{ fontWeight: 700, fontSize: "19px" }}>{RECAP_LABELS[k][lang]}</label>
            <textarea id={`r-${k}`} rows={k === "plan" ? 3 : 2} maxLength={1200} value={draft[k] || ""} placeholder={hints[k]} aria-invalid={err && k === "problem"} onChange={(e) => { setDraft({ ...draft, [k]: e.target.value }); setErr(false); }} style={{ padding: "12px 14px", fontSize: "18px", borderRadius: "12px", border: "2px solid #7F8F88", resize: "vertical" }} />
          </div>
        ))}
        {err && <p role="alert" style={{ margin: 0, color: "#8A3A22", fontSize: "17px" }}>{es ? "Escriba al menos lo que está pasando o qué hacer ahora." : "Write at least what’s going on or what to do next."}</p>}
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "20px" }}>
        <H as="button" onClick={save} style={{ ...solidBtn, minHeight: "64px", fontSize: "20px" }} hover={{ background: "#1B3B33" }}>{es ? "Guardar" : "Save"}</H>
        <H as="button" onClick={() => navigate("/after")} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? "Cancelar" : "Cancel"}</H>
      </div>
    </main>
  );
}

function Check({ ctx, recap, n, setRecap }) {
  const { lang } = ctx;
  const es = lang === "es";
  const key = TEACHBACK_ITEMS[n - 1];
  const saved = recap.teachBack || { answers: {}, sure: {} };
  const [answer, setAnswer] = useState(saved.answers?.[key] || "");
  const [sure, setSure] = useState(saved.sure?.[key] || "");
  const [shown, setShown] = useState(false);
  const recapText = RECAP_FOR[key].map((f) => recap[f] && { label: RECAP_LABELS[f][lang], text: recap[f] }).filter(Boolean);

  const save = () =>
    setRecap(recap.id, (r) => {
      const tb = r.teachBack || { answers: {}, sure: {} };
      return { ...r, teachBack: { ...tb, answers: { ...tb.answers, [key]: answer.trim().slice(0, 1200) }, sure: { ...tb.sure, [key]: sure }, doneAt: n === 3 ? new Date().toISOString() : tb.doneAt || null } };
    });
  const compare = () => {
    save();
    setShown(true);
  };
  const next = () => {
    save();
    navigate(n < 3 ? `/after/check/${n + 1}` : "/after/done", { id: recap.id });
  };
  const ready = Boolean(sure);

  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <p style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#3F6E6A" }}>{es ? `Pregunta ${n} de 3` : `Question ${n} of 3`}</p>
      <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "6px", margin: "10px 0 18px" }}>
        {[1, 2, 3].map((i) => <span key={i} style={{ height: "8px", borderRadius: "9px", background: i <= n ? GREEN : "#DDE4DB" }}></span>)}
      </div>
      <label htmlFor="tb-answer" style={{ ...h1, display: "block" }}>{TEACHBACK[key][lang]}</label>
      <p style={lead}>{es ? "Escriba como si se lo explicara a un familiar. No hay respuestas malas." : "Write it as if you were telling a family member. There are no wrong answers."}</p>
      <textarea id="tb-answer" rows={4} maxLength={1200} value={answer} onChange={(e) => setAnswer(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: "14px 16px", fontSize: "19px", borderRadius: "14px", border: "2px solid #7F8F88", resize: "vertical" }} />

      <fieldset style={{ border: "none", padding: 0, margin: "22px 0 0" }}>
        <legend style={{ fontWeight: 700, fontSize: "20px", marginBottom: "10px" }}>{es ? "¿Qué tan seguro se siente?" : "How sure do you feel?"}</legend>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "10px" }}>
          {Object.keys(SURE).map((k) => (
            <H key={k} as="button" aria-pressed={sure === k} onClick={() => setSure(k)} style={{ minHeight: "60px", borderRadius: "14px", fontSize: "18px", fontWeight: 700, cursor: "pointer", border: `3px solid ${sure === k ? GREEN : "#B9C6B8"}`, background: sure === k ? "#EAF2EB" : "#FFFFFF", color: "#1F2B27" }} hover={{ background: "#EAF2EB" }}>
              {SURE[k][lang]}
            </H>
          ))}
        </div>
      </fieldset>

      {shown && (
        <section aria-live="polite" style={{ ...card, marginTop: "22px", background: "#F4F7F2" }}>
          <h2 style={{ margin: 0, fontSize: "20px", color: GREEN }}>{recap.from === "team" ? (es ? "Lo que escribió su equipo de salud" : "What your care team wrote") : es ? "Lo que usted anotó" : "What you wrote down"}</h2>
          {recapText.length ? (
            recapText.map((r) => (
              <div key={r.label} style={{ marginTop: "10px" }}>
                <div style={{ fontWeight: 700, fontSize: "16px", color: "#3F6E6A" }}>{r.label}</div>
                <p style={{ margin: "2px 0 0", fontSize: "19px", whiteSpace: "pre-wrap" }}>{r.text}</p>
              </div>
            ))
          ) : (
            <p style={{ margin: "8px 0 0", fontSize: "18px" }}>{es ? "El resumen no dice nada sobre esto. Es una buena pregunta para su equipo." : "The recap doesn’t say anything about this. That’s a good question for your care team."}</p>
          )}
          <p style={{ margin: "12px 0 0", fontSize: "16px", color: "#3D4A45" }}>{es ? "¿Algo no coincide? Puede cambiar su respuesta o marcar que no está seguro." : "Something doesn’t match? You can change your answer or mark that you’re unsure."}</p>
        </section>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "22px" }}>
        {!shown && <H as="button" onClick={compare} disabled={!ready} style={{ ...lineBtn, opacity: ready ? 1 : 0.5 }} hover={{ background: "#EAF2EB" }}>{es ? "Comparar con el resumen" : "Compare with the recap"}</H>}
        <H as="button" onClick={next} disabled={!ready} style={{ ...solidBtn, opacity: ready ? 1 : 0.5 }} hover={{ background: "#1B3B33" }}>{n < 3 ? (es ? "Siguiente pregunta" : "Next question") : es ? "Terminar" : "Finish"}</H>
      </div>
      {!ready && <p style={{ margin: "10px 0 0", fontSize: "16px", color: "#3D4A45" }}>{es ? "Elija qué tan seguro se siente para seguir." : "Choose how sure you feel to go on."}</p>}
    </main>
  );
}

function Done({ ctx, recap, profile }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const tb = recap.teachBack || { answers: {}, sure: {} };
  const view = { recap: Object.fromEntries(TEACHBACK_ITEMS.map((k) => [k, RECAP_FOR[k].map((f) => recap[f]).filter(Boolean).join("\n")])), answers: tb.answers || {}, sure: tb.sure || {} };
  const flagged = flaggedItems(view);
  const [sending, setSending] = useState(false);
  const [includeName, setIncludeName] = useState(Boolean(profile?.displayName));
  const questionFor = (k) =>
    ({
      problem: es ? "¿Me puede explicar otra vez cuál es el problema principal?" : "Can you explain the main problem to me again?",
      plan: es ? "¿Me puede repetir qué debo hacer en casa, paso a paso?" : "Can you go over what I should do at home, step by step?",
      warning: es ? "¿Qué señales significan que debo llamar o buscar ayuda?" : "Which signs mean I should call or get help?",
    })[k];

  const addQuestions = () => {
    update((s) => {
      const have = new Set(s.questions.map((q) => q.text));
      const add = flagged.map(questionFor).filter((t) => !have.has(t)).map((text) => ({ id: uid(), text, priority: true, source: es ? "Después de mi cita" : "After my visit", createdAt: new Date().toISOString() }));
      return { ...s, questions: [...s.questions, ...add] };
    });
    toast(es ? "Agregadas a Mis preguntas" : "Added to My questions");
  };

  const payload = {
    v: 1,
    k: "tb",
    lang,
    sentAt: today(),
    name: includeName ? profile?.displayName || "" : "",
    date: recap.date,
    recapFrom: recap.from === "team" ? "team" : "me",
    ...view,
    questions: flagged.map(questionFor),
  };

  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={h1}>{flagged.length ? (es ? "Bien hecho. Algunas cosas vale la pena preguntar." : "Well done. A few things are worth asking about.") : es ? "Bien hecho. Se siente seguro con todo." : "Well done. You feel sure about everything."}</h1>
      <p style={lead}>{es ? "Sus respuestas se guardan solo en este dispositivo." : "Your answers are saved only on this device."}</p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
        {TEACHBACK_ITEMS.map((k) => {
          const flag = flagged.includes(k);
          return (
            <li key={k} style={{ ...card, borderColor: flag ? "#E9B8A6" : "#DDE4DB", background: flag ? "#FBF3EF" : "#FFFFFF" }}>
              <div style={{ fontWeight: 700, fontSize: "17px", color: flag ? "#7A3E2B" : "#3F6E6A" }}>{flag ? (es ? "Para preguntar" : "Worth asking about") : es ? "Seguro" : "Feeling sure"} · {SURE[tb.sure?.[k]]?.[lang] || (es ? "Sin respuesta" : "No answer")}</div>
              <div style={{ fontWeight: 700, fontSize: "19px", marginTop: "4px" }}>{TEACHBACK[k][lang]}</div>
              <p style={{ margin: "6px 0 0", fontSize: "18px", whiteSpace: "pre-wrap" }}>{tb.answers?.[k] || (es ? "(en blanco)" : "(left blank)")}</p>
            </li>
          );
        })}
      </ul>

      {flagged.length > 0 && (
        <section style={{ ...card, marginTop: "18px", background: "#EAF2EB", border: "none" }}>
          <h2 style={{ margin: 0, fontSize: "22px", color: GREEN }}>{es ? "¿Qué quiere hacer?" : "What would you like to do?"}</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" }}>
            <H as="button" onClick={addQuestions} style={solidBtn} hover={{ background: "#1B3B33" }}>{es ? "Agregar a Mis preguntas" : "Add to My questions"}</H>
            <H as="button" onClick={() => setSending(true)} aria-expanded={sending} style={lineBtn} hover={{ background: "#FFFFFF" }}>{es ? "Avisar a mi clínica" : "Let my clinic know"}</H>
          </div>
          <p style={{ margin: "12px 0 0", fontSize: "16px", color: "#3D4A45" }}>{es ? "Si algo es urgente, llame a su clínica. En una emergencia, llame al 911." : "If something is urgent, call your clinic. In an emergency, call 911."}</p>
        </section>
      )}
      {flagged.length === 0 && (
        <H as="button" onClick={() => setSending(true)} aria-expanded={sending} style={{ ...lineBtn, marginTop: "18px" }} hover={{ background: "#EAF2EB" }}>{es ? "Enviar mis respuestas a mi clínica" : "Send my answers to my clinic"}</H>
      )}

      {sending && (
        <section style={{ ...card, marginTop: "18px", display: "flex", flexDirection: "column", gap: "14px" }} aria-label={es ? "Enviar a mi clínica" : "Send to my clinic"}>
          <h2 style={{ margin: 0, fontSize: "22px", color: GREEN }}>{es ? "Su clínica verá sus respuestas y en qué no está seguro" : "Your clinic will see your answers and where you’re unsure"}</h2>
          {profile?.displayName && (
            <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", fontSize: "18px", cursor: "pointer" }}>
              <input type="checkbox" checked={includeName} onChange={(e) => setIncludeName(e.target.checked)} style={{ width: "26px", height: "26px" }} />
              {es ? `Incluir mi nombre (${profile.displayName})` : `Include my name (${profile.displayName})`}
            </label>
          )}
          <ShareLink
            url={shareLink(payload)}
            lang={lang}
            toast={toast}
            subject={es ? "Mis dudas después de la cita" : "My questions after my visit"}
            intro={es ? "Hola, estas son mis respuestas después de la cita y las partes en que no estoy seguro:" : "Hello, here is how I understood my visit and the parts I’m unsure about:"}
            who={es ? "Su clínica puede escanear este código." : "Your clinic can scan this code."}
          />
          <SharePrivacy lang={lang} />
        </section>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "20px" }}>
        <H as="button" onClick={() => navigate("/after", { id: recap.id })} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? "Volver al resumen" : "Back to the recap"}</H>
        <H as="button" onClick={() => navigate("/home")} style={lineBtn} hover={{ background: "#EAF2EB" }}>{es ? "Ir al inicio" : "Go home"}</H>
      </div>
    </main>
  );
}

/** Opened from a recap link the clinic sent: show it, then keep it on this device. */
export function ReceiveRecap({ ctx, payload }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const recaps = (useStore((s) => s.recaps) || NONE);
  if (!payload || payload.k !== "recap") {
    return (
      <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px" }}>
        <h1 style={h1}>{es ? "Este enlace no se pudo abrir" : "This link couldn’t be opened"}</h1>
        <p style={lead}>{es ? "Puede que esté incompleto. Pida a su clínica que se lo envíe otra vez." : "It may be incomplete. Ask your clinic to send it again."}</p>
        <H as="button" onClick={() => navigate("/home")} style={solidBtn} hover={{ background: "#1B3B33" }}>{es ? "Ir al inicio" : "Go home"}</H>
      </main>
    );
  }
  const recap = { from: "team", lang: payload.lang, date: payload.date, clinic: payload.from, sample: payload.sample, ...Object.fromEntries(RECAP_FIELDS.map((k) => [k, payload[k] || ""])) };
  const same = recaps.find((r) => r.from === "team" && RECAP_FIELDS.every((k) => (r[k] || "") === recap[k]) && r.date === recap.date);
  const keep = () => {
    if (same) return navigate("/after", { id: same.id });
    const id = uid();
    update((s) => ({ ...s, recaps: [{ id, ...recap, savedAt: new Date().toISOString(), teachBack: null }, ...(s.recaps || [])] }));
    toast(es ? "Guardado en este dispositivo" : "Saved on this device");
    navigate("/after", { id });
  };
  return (
    <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={h1}>{es ? "Su equipo de salud le envió un resumen" : "Your care team sent you a recap"}</h1>
      <p style={lead}>{es ? "Léalo cuando quiera. Si lo guarda, se queda solo en este teléfono o computadora." : "Read it whenever you like. If you keep it, it stays only on this phone or computer."}</p>
      <RecapCard recap={recap} lang={lang} />
      <H as="button" onClick={keep} style={{ ...solidBtn, marginTop: "20px", minHeight: "64px", fontSize: "20px" }} hover={{ background: "#1B3B33" }}>{same ? (es ? "Abrir mi resumen guardado" : "Open my saved recap") : es ? "Guardar en mis notas" : "Keep it in my notes"}</H>
    </main>
  );
}
