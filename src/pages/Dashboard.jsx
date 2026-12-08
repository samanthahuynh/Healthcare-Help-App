import React from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { useStore } from "../data/store.js";
import { formatDate, formatTime } from "../lib/visit.js";

const GREEN = "#254D43";
const ICONS = {
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  clipboard: "M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4",
  notes: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
};

/** Home: a greeting and three clear choices. Everything else is one level down. */
export default function Dashboard({ ctx }) {
  const { lang, narrow } = ctx;
  const es = lang === "es";
  const appt = useStore((s) => s.appointment);
  const questions = useStore((s) => s.questions);
  const profile = useStore((s) => s.profile);
  const name = profile?.displayName || ctx.account?.firstName || "";

  const apptLine = appt.date
    ? `${es ? "Su cita" : "Your appointment"}: ${formatDate(appt.date, lang, { weekday: "long", month: "long", day: "numeric" })}${appt.time ? `, ${formatTime(appt.time, lang)}` : ""}`
    : es ? "Escriba sus preguntas y haga una hoja para llevar." : "Write down your questions and make a sheet to bring.";
  const qLine = questions.length
    ? es ? `Tiene ${questions.length} pregunta(s) guardada(s).` : `You have ${questions.length} question${questions.length === 1 ? "" : "s"} saved.`
    : es ? "Todo lo que guarde aparecerá aquí." : "Everything you save shows up here.";

  const cards = [
    { n: 1, icon: ICONS.book, title: es ? "Aprender sobre un problema de salud" : "Learn about a health problem", desc: es ? "Información confiable, explicada con palabras sencillas." : "Trusted information, explained in plain words.", path: "/understand" },
    { n: 2, icon: ICONS.clipboard, title: es ? "Prepararme para mi cita" : "Get ready for my appointment", desc: apptLine, path: "/visit/1" },
    { n: 3, icon: ICONS.notes, title: es ? "Mis notas y preguntas" : "My notes and questions", desc: qLine, path: "/notebook" },
  ];
  const more = [
    { label: es ? "Guías de cirugía y recuperación" : "Surgery and recovery guides", path: "/next" },
    { label: es ? "Mi historial de salud" : "My health history", path: "/history" },
  ];

  return (
    <main style={{ maxWidth: "760px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(32px,5vw,44px)", lineHeight: "1.15", letterSpacing: "-.02em", fontWeight: 700, color: GREEN }}>
        {name ? (es ? `Hola, ${name}.` : `Hello, ${name}.`) : es ? "Hola." : "Hello."}
      </h1>
      <p style={{ margin: "10px 0 0", fontSize: "21px", color: "#2F3B37" }}>{es ? "¿Qué le gustaría hacer hoy?" : "What would you like to do today?"}</p>

      <ul style={{ listStyle: "none", padding: 0, margin: "26px 0 0", display: "flex", flexDirection: "column", gap: "14px" }}>
        {cards.map((c) => (
          <li key={c.n}>
            <H
              as="button"
              onClick={() => navigate(c.path)}
              style={{ width: "100%", minHeight: "104px", textAlign: "left", display: "flex", alignItems: "center", gap: "18px", background: "#FFFFFF", border: "2px solid #B9C6B8", borderRadius: "20px", padding: narrow ? "16px" : "18px 20px", cursor: "pointer", color: "#1F2B27" }}
              hover={{ background: "#EAF2EB", border: `2px solid ${GREEN}` }}
            >
              {!narrow && <span aria-hidden="true" style={{ flex: "none", width: "56px", height: "56px", borderRadius: "16px", background: GREEN, color: "#FFFFFF", display: "grid", placeItems: "center" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={c.icon}></path></svg>
              </span>}
              <span style={{ flex: 1 }}>
                <span style={{ display: "block", fontSize: narrow ? "20px" : "22px", fontWeight: 700, color: GREEN, lineHeight: "1.25" }}>{c.title}</span>
                <span style={{ display: "block", fontSize: "17px", color: "#3D4A45", marginTop: "4px" }}>{c.desc}</span>
              </span>
              <span aria-hidden="true" style={{ fontSize: "28px", color: GREEN, flex: "none" }}>›</span>
            </H>
          </li>
        ))}
      </ul>

      <h2 style={{ margin: "36px 0 0", fontSize: "19px", fontWeight: 700, color: "#2F3B37" }}>{es ? "Más" : "More"}</h2>
      <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "flex", flexDirection: "column", gap: "8px" }}>
        {more.map((m) => (
          <li key={m.path}>
            <H as="button" onClick={() => navigate(m.path)} style={{ width: "100%", minHeight: "56px", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F1F5EF", border: "none", borderRadius: "14px", padding: "12px 18px", fontSize: "18px", fontWeight: 600, color: GREEN, cursor: "pointer" }} hover={{ background: "#E2ECE1" }}>
              {m.label}
              <span aria-hidden="true">›</span>
            </H>
          </li>
        ))}
      </ul>
    </main>
  );
}
