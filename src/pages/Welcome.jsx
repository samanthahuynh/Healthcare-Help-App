import React from "react";
import { H } from "../ui/H.jsx";
import { navigate, openTopic } from "../lib/router.js";
import { DEMO_CLINIC } from "../content/clinicDemo.js";

/** Where a patient lands after scanning a clinic's QR code. Nothing is sent back to the clinic. */
export default function Welcome({ ctx }) {
  const { lang, setPref, route } = ctx;
  const es = lang === "es";
  const known = route.query.clinic === DEMO_CLINIC.id;
  const GREEN = "#254D43";
  const btn = { background: GREEN, color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "14px 22px", fontWeight: "600", cursor: "pointer", fontSize: "16.5px" };
  const outline = { background: "#FFFEFB", color: GREEN, border: "1.5px solid #A8BFA8", borderRadius: "999px", padding: "13px 20px", fontWeight: "600", cursor: "pointer", fontSize: "16.5px" };
  return (
    <main style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 24px 110px", animation: "cbUp .35s ease" }}>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#3F6E6A" }}>
        {known ? `${DEMO_CLINIC.name} · ${DEMO_CLINIC.note[lang]}` : "CareBridge"}
      </div>
      <h1 style={{ margin: "10px 0 0", fontSize: "clamp(32px,5vw,50px)", lineHeight: "1.05", letterSpacing: "-.035em", fontWeight: 600, color: GREEN }}>
        {known ? (es ? "Su equipo de la mano le invitó a CareBridge." : "Your hand care team invited you to CareBridge.") : es ? "Bienvenido a CareBridge." : "Welcome to CareBridge."}
      </h1>
      <p style={{ margin: "14px 0 0", fontSize: "19px", color: "#3D4A45" }}>
        {es
          ? "Lea información de salud confiable en palabras sencillas y prepare sus preguntas antes de su cita. Es gratis."
          : "Read trusted health information in plain words and get your questions ready before your appointment. It’s free."}
      </p>
      <div role="group" aria-label={es ? "Idioma" : "Language"} style={{ display: "flex", gap: "8px", marginTop: "22px" }}>
        {[["en", "English"], ["es", "Español"]].map(([code, label]) => (
          <button key={code} aria-pressed={lang === code} onClick={() => setPref("lang", code)} style={{ minHeight: "48px", padding: "0 20px", borderRadius: "14px", border: `2px solid ${lang === code ? GREEN : "#D5DED3"}`, background: lang === code ? "#EAF2EB" : "#FFFEFB", fontWeight: 600, cursor: "pointer" }}>{label}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "26px", alignItems: "flex-start" }}>
        <H as="button" onClick={() => openTopic(DEMO_CLINIC.topic.url.replace("medlineplus.gov/", es ? "medlineplus.gov/spanish/" : "medlineplus.gov/"), DEMO_CLINIC.topic.title[lang])} style={btn} hover={{ background: "#1B3B33" }}>{es ? "Aprender sobre el túnel carpiano" : "Learn about carpal tunnel syndrome"}</H>
        <H as="button" onClick={() => navigate("/procedure/carpaltunnelrelease")} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Guía de la cirugía de liberación" : "Carpal tunnel release surgery guide"}</H>
        <H as="button" onClick={() => navigate("/visit/1")} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Preparar mi cita" : "Prepare for my appointment"}</H>
      </div>
      <div role="note" style={{ marginTop: "28px", background: "#EAF2EB", borderRadius: "18px", padding: "16px 18px", fontSize: "15.5px" }}>
        <strong>{es ? "Su privacidad: " : "Your privacy: "}</strong>
        {es
          ? "lo que escriba en CareBridge se guarda solo en este teléfono o computadora. Su clínica no puede verlo. No escriba su nombre completo ni números de identificación."
          : "what you type in CareBridge is saved only on this phone or computer. Your clinic can’t see it. Please don’t enter your full name or ID numbers."}
      </div>
      <p style={{ margin: "14px 0 0", fontSize: "14px", color: "#55635E" }}>
        {es ? "CareBridge no diagnostica ni reemplaza a su equipo de salud. En una emergencia, llame al 911." : "CareBridge doesn’t diagnose or replace your care team. In an emergency, call 911."}
      </p>
    </main>
  );
}
