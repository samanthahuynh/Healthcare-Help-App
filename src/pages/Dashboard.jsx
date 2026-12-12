import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { useStore } from "../data/store.js";
import { TIPS } from "../content/questions.js";
import { formatDate, formatTime, orderedQuestions, visitProgress } from "../lib/visit.js";

const GREEN = "#254D43";
const ICONS = {
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  clipboard: "M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4",
  notes: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
  calendar: "M3 4h18v18H3zM16 2v4M8 2v4M3 10h18",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM9 9h6M9 13h3",
  steps: "M4 17h4v-4h4V9h4V5h4",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  bulb: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4",
};
const Icon = ({ d, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}></path></svg>
);

const card = { background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "24px", display: "flex", flexDirection: "column", gap: "12px" };
const cardHead = { margin: 0, display: "flex", alignItems: "center", gap: "10px", fontSize: "20px", fontWeight: 700, color: GREEN };
const solidBtn = { minHeight: "52px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "12px 20px", fontWeight: 700, fontSize: "17px", cursor: "pointer" };
const lineBtn = { minHeight: "52px", background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}`, borderRadius: "14px", padding: "10px 18px", fontWeight: 700, fontSize: "17px", cursor: "pointer" };

/** Home: a greeting, three main choices, then the person's own appointment, questions and a tip. */
export default function Dashboard({ ctx }) {
  const { lang } = ctx;
  const es = lang === "es";
  const appt = useStore((s) => s.appointment);
  const questions = useStore((s) => s.questions);
  const profile = useStore((s) => s.profile);
  const name = profile?.displayName || ctx.account?.firstName || "";
  const [tipIdx, setTipIdx] = useState(() => new Date().getDate() % TIPS.length);
  const tip = TIPS[tipIdx][lang] || TIPS[tipIdx].en;

  const { pct } = visitProgress(appt, questions);
  const topQs = orderedQuestions(questions).slice(0, 3);

  const cards = [
    { icon: ICONS.book, title: es ? "Aprender sobre mi salud" : "Learn about my health", desc: es ? "Temas de salud confiables, explicados con palabras sencillas." : "Trusted health topics, explained in plain words.", path: "/understand", dark: true },
    { icon: ICONS.clipboard, title: es ? "Prepararme para mi cita" : "Get ready for my appointment", desc: es ? "Anote lo que pasa y haga una hoja para llevar." : "Write down what’s going on and make a sheet to bring.", path: "/visit/1" },
    { icon: ICONS.notes, title: es ? "Mis notas y preguntas" : "My notes and questions", desc: es ? "Todo lo que guarde, en un solo lugar." : "Everything you save, in one place.", path: "/notebook" },
  ];
  const more = [
    { icon: ICONS.chat, label: es ? "Después de mi cita" : "After my visit", desc: es ? "Guarde lo que le dijeron y explíquelo con sus palabras." : "Keep what they told you and explain it back.", path: "/after" },
    { icon: ICONS.folder, label: es ? "Mis documentos" : "My documents", desc: es ? "Papeles de alta, instrucciones y resultados." : "Discharge papers, instructions and results.", path: "/documents" },
    { icon: ICONS.steps, label: es ? "Guías de cirugía y recuperación" : "Surgery and recovery guides", desc: es ? "Qué esperar antes, durante y después." : "What to expect before, during and after.", path: "/next" },
    { icon: ICONS.history, label: es ? "Mi historial de salud" : "My health history", desc: es ? "Diagnósticos y pruebas pasadas, explicados." : "Past diagnoses and tests, explained.", path: "/history" },
  ];

  return (
    <main style={{ maxWidth: "1120px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(32px,5vw,46px)", lineHeight: "1.15", letterSpacing: "-.02em", fontWeight: 700, color: GREEN }}>
        {name ? (es ? `Hola, ${name}.` : `Hello, ${name}.`) : es ? "Hola." : "Hello."}
      </h1>
      <p style={{ margin: "8px 0 0", fontSize: "21px", color: "#2F3B37" }}>{es ? "¿Qué le gustaría hacer hoy?" : "What would you like to do today?"}</p>

      <ul style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: "16px" }}>
        {cards.map((c) => (
          <li key={c.path} style={{ display: "flex" }}>
            <H
              as="button"
              onClick={() => navigate(c.path)}
              style={{ width: "100%", minHeight: "190px", textAlign: "left", display: "flex", flexDirection: "column", gap: "10px", background: c.dark ? GREEN : "#FFFFFF", border: `2px solid ${c.dark ? GREEN : "#B9C6B8"}`, borderRadius: "22px", padding: "22px", cursor: "pointer", color: c.dark ? "#FFFFFF" : "#1F2B27", transition: "transform .2s, box-shadow .2s" }}
              hover={{ transform: "translateY(-2px)", boxShadow: "0 18px 36px -24px rgba(37,77,67,.55)" }}
            >
              <span style={{ width: "52px", height: "52px", borderRadius: "15px", background: c.dark ? "rgba(255,255,255,.16)" : "#EAF2EB", color: c.dark ? "#FFFFFF" : GREEN, display: "grid", placeItems: "center" }}>
                <Icon d={c.icon} size={26} />
              </span>
              <span style={{ fontSize: "22px", fontWeight: 700, lineHeight: "1.25", color: c.dark ? "#FFFFFF" : GREEN, marginTop: "auto" }}>{c.title}</span>
              <span style={{ fontSize: "17px", color: c.dark ? "#E4EDE3" : "#3D4A45" }}>{c.desc}</span>
            </H>
          </li>
        ))}
      </ul>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "16px", marginTop: "16px" }}>
        <section aria-labelledby="appt-h" style={card}>
          <h2 id="appt-h" style={cardHead}><Icon d={ICONS.calendar} size={22} />{es ? "Mi próxima cita" : "My next appointment"}</h2>
          {appt.date ? (
            <>
              <div>
                <div style={{ fontSize: "24px", fontWeight: 700, color: "#1F2B27" }}>{formatDate(appt.date, lang, { weekday: "long", month: "long", day: "numeric" })}</div>
                <div style={{ fontSize: "17px", color: "#3D4A45", marginTop: "2px" }}>{[formatTime(appt.time, lang), appt.clinician].filter(Boolean).join(" · ") || (es ? "Hora sin anotar" : "No time added yet")}</div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "17px", color: "#2F3B37" }}>
                  <span>{es ? "Preparación" : "Getting ready"}</span>
                  <strong>{pct}%</strong>
                </div>
                <div role="progressbar" aria-label={es ? "Preparación para la cita" : "Appointment preparation"} aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" style={{ height: "12px", background: "#E2ECE1", borderRadius: "9px", marginTop: "6px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: GREEN, borderRadius: "9px" }}></div>
                </div>
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: "18px", color: "#2F3B37" }}>{es ? "Todavía no ha anotado una cita. Agregue la fecha y prepare sus preguntas." : "You haven’t added an appointment yet. Add the date and get your questions ready."}</p>
          )}
          <div style={{ marginTop: "auto", paddingTop: "4px" }}>
            <H as="button" onClick={() => navigate("/visit/1")} style={solidBtn} hover={{ background: "#1B3B33" }}>
              {appt.date ? (es ? "Seguir preparándome" : "Keep getting ready") : es ? "Agregar mi cita" : "Add my appointment"}
            </H>
          </div>
        </section>

        <section aria-labelledby="qs-h" style={card}>
          <h2 id="qs-h" style={cardHead}><Icon d={ICONS.chat} size={22} />{es ? "Mis preguntas para el médico" : "My questions for the doctor"}</h2>
          {topQs.length ? (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
              {topQs.map((q) => (
                <li key={q.id} style={{ display: "flex", gap: "10px", padding: "10px 0", borderTop: "1px solid #E2E8E0", fontSize: "18px" }}>
                  <span aria-hidden="true" style={{ color: q.priority ? "#A4512F" : "#6A9C98", flex: "none" }}>{q.priority ? "★" : "•"}</span>
                  <span>{q.text}{q.priority && <span style={{ position: "absolute", left: "-9999px" }}>{es ? " (prioridad)" : " (priority)"}</span>}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: "18px", color: "#2F3B37" }}>{es ? "Aún no tiene preguntas. Le ayudamos a escribirlas." : "No questions yet. We’ll help you write them."}</p>
          )}
          <div style={{ marginTop: "auto", paddingTop: "4px" }}>
            <H as="button" onClick={() => navigate("/visit/3")} style={lineBtn} hover={{ background: "#EAF2EB" }}>
              {topQs.length ? (es ? `Ver todas (${questions.length})` : `See all (${questions.length})`) : es ? "Escribir mis preguntas" : "Write my questions"}
            </H>
          </div>
        </section>
      </div>

      <section aria-labelledby="tip-h" style={{ marginTop: "16px", background: "#F7E7E0", borderRadius: "22px", padding: "22px 24px", display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center" }}>
        <div style={{ flex: "1 1 360px" }}>
          <h2 id="tip-h" style={{ ...cardHead, color: "#7A3E2B", fontSize: "18px" }}><Icon d={ICONS.bulb} size={22} />{es ? "Consejo para su cita" : "Tip for your visit"}</h2>
          <p style={{ margin: "8px 0 0", fontSize: "20px", lineHeight: "1.45", color: "#1F2B27" }}>{tip}</p>
        </div>
        <H as="button" onClick={() => setTipIdx((i) => (i + 1) % TIPS.length)} style={{ ...lineBtn, border: "2px solid #7A3E2B", color: "#7A3E2B" }} hover={{ background: "#FBF3EF" }}>
          {es ? "Otro consejo" : "Another tip"}
        </H>
      </section>

      <ul style={{ listStyle: "none", padding: 0, margin: "16px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "12px" }}>
        {more.map((m) => (
          <li key={m.path} style={{ display: "flex" }}>
            <H as="button" onClick={() => navigate(m.path)} style={{ width: "100%", minHeight: "76px", textAlign: "left", display: "flex", alignItems: "center", gap: "14px", background: "#F1F5EF", border: "none", borderRadius: "18px", padding: "14px 18px", cursor: "pointer", color: GREEN }} hover={{ background: "#E2ECE1" }}>
              <span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "12px", background: "#FFFFFF", display: "grid", placeItems: "center" }}><Icon d={m.icon} size={22} /></span>
              <span style={{ flex: 1 }}>
                <span style={{ display: "block", fontSize: "19px", fontWeight: 700 }}>{m.label}</span>
                <span style={{ display: "block", fontSize: "16px", color: "#3D4A45" }}>{m.desc}</span>
              </span>
              <span aria-hidden="true" style={{ fontSize: "26px" }}>›</span>
            </H>
          </li>
        ))}
      </ul>
    </main>
  );
}
