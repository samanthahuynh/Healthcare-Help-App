import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { LanguageReview } from "../ui/Status.jsx";
import { reviewStatus } from "../content/review.js";
import { authConfigured, signInWithGoogle, useAuth } from "../lib/auth.js";
import { GoogleG } from "./Login.jsx";

const GREEN = "#254D43";

const T = {
  en: {
    tag: "Free · No account needed",
    title: "Healthcare explained your way.",
    lead: "CareBridge helps you understand your health and get ready for your doctor visits, in plain words and at your own pace.",
    start: "Get started",
    home: "Go to my home page",
    how: "See how it works",
    google: "Sign in with Google",
    googleNote: "Have a Google account? Sign in or create your CareBridge account with it. Or get started as a guest, no account needed.",
    opening: "Opening Google…",
    goalH: "Our goal",
    goal: [
      "Doctor visits can feel rushed, and medical words can be hard to follow. It’s easy to leave an appointment with questions you never got to ask.",
      "Our goal is to help every patient walk into an appointment understanding their health and ready with their questions, whatever their age, language or reading level.",
    ],
    goalNote: "CareBridge supports your doctor and care team. It never replaces them.",
    howH: "How it works",
    steps: [
      ["Set it up for you", "Tell us your name, and choose your language and a text size that’s easy to read."],
      ["Learn in plain words", "Look up a health problem, from diabetes and heart health to pregnancy, surgery and recovery. Read it simply, or in full detail."],
      ["Write down your questions", "Note what’s been going on and pick the questions that matter most to you."],
      ["Bring your sheet", "Print a one-page visit sheet, or show it on your phone at your appointment."],
    ],
    benH: "How CareBridge helps",
    benefits: [
      ["Plain words", "Health topics explained simply first, with more detail only if you want it."],
      ["Information you can trust", "Health topics come from MedlinePlus, from the U.S. National Library of Medicine."],
      ["Your language", "Use CareBridge in English or Spanish."],
      ["Easy to see and use", "Large text, big buttons and higher contrast settings."],
      ["Ready for your visit", "Your most important questions go first, so they get asked."],
      ["Private", "What you type stays on this phone or computer. No account needed."],
    ],
    endH: "Ready when you are.",
    end: "It takes about a minute to set up.",
    disclaimer: "CareBridge is for education. It does not diagnose or give medical advice. In an emergency, call 911.",
  },
  es: {
    tag: "Gratis · No necesita cuenta",
    title: "La salud explicada a su manera.",
    lead: "CareBridge le ayuda a entender su salud y a prepararse para sus citas médicas, con palabras sencillas y a su propio ritmo.",
    start: "Empezar",
    home: "Ir a mi página de inicio",
    how: "Ver cómo funciona",
    google: "Iniciar sesión con Google",
    googleNote: "¿Tiene cuenta de Google? Úsela para iniciar sesión o crear su cuenta de CareBridge. O empiece como invitado, sin cuenta.",
    opening: "Abriendo Google…",
    goalH: "Nuestra meta",
    goal: [
      "Las citas médicas pueden sentirse apresuradas y las palabras médicas pueden ser difíciles de entender. Es fácil salir de una cita con preguntas que no alcanzó a hacer.",
      "Nuestra meta es que cada paciente llegue a su cita entendiendo su salud y con sus preguntas listas, sin importar su edad, su idioma o su nivel de lectura.",
    ],
    goalNote: "CareBridge apoya a su médico y a su equipo de salud. Nunca los reemplaza.",
    howH: "Cómo funciona",
    steps: [
      ["Ajústelo a su gusto", "Díganos su nombre y elija su idioma y un tamaño de texto fácil de leer."],
      ["Aprenda con palabras sencillas", "Busque un problema de salud, desde la diabetes y el corazón hasta el embarazo, la cirugía y la recuperación. Léalo de forma sencilla o en detalle."],
      ["Anote sus preguntas", "Escriba lo que le ha pasado y elija las preguntas más importantes para usted."],
      ["Lleve su hoja", "Imprima una hoja de una página o muéstrela en su teléfono durante la cita."],
    ],
    benH: "Cómo le ayuda CareBridge",
    benefits: [
      ["Palabras sencillas", "Primero una explicación simple, y más detalle solo si lo desea."],
      ["Información confiable", "Los temas de salud vienen de MedlinePlus, de la Biblioteca Nacional de Medicina de EE. UU."],
      ["Su idioma", "Use CareBridge en inglés o en español."],
      ["Fácil de ver y usar", "Texto grande, botones grandes y opción de más contraste."],
      ["Listo para su cita", "Sus preguntas más importantes van primero, para que no se queden sin hacer."],
      ["Privado", "Lo que escribe se queda en este teléfono o computadora. No necesita cuenta."],
    ],
    endH: "Cuando usted quiera.",
    end: "Prepararlo toma más o menos un minuto.",
    disclaimer: "CareBridge es educativo. No hace diagnósticos ni da consejos médicos. En una emergencia, llame al 911.",
  },
};

const ICONS = [
  "M4 6h16M4 12h10M4 18h7", // plain words
  "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", // trust
  "M3 5h12M9 3v2M4.5 13s3-2 4.5-8M6 9s2 4 6 5M12 20l4-9 4 9M13.5 17h5", // language
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", // see
  "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9", // ready
  "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", // private
];

/** "Our goal" page: what CareBridge is for, how it works, and why it helps. Shown before setup on a first visit. */
export default function Landing({ ctx, started }) {
  const { lang, prefs } = ctx;
  const t = T[lang] || T.en;
  const go = () => {
    ctx.setPref("portal", "patient");
    navigate(started ? "/home" : "/start");
  };
  const goClinic = () => {
    ctx.setPref("portal", "clinic");
    navigate("/clinic");
  };
  const auth = useAuth();
  const signedIn = auth.status === "signedIn";
  const [busy, setBusy] = useState(false);
  const google = async () => {
    setBusy(true);
    try {
      await signInWithGoogle("#/start?step=2"); // leaves the page for Google
    } catch {
      setBusy(false);
      navigate("/login");
    }
  };
  const scrollHow = () => document.getElementById("how")?.scrollIntoView({ behavior: prefs.reduceMotion ? "auto" : "smooth" });
  const primary = { minHeight: "60px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "16px", padding: "14px 28px", fontWeight: 700, fontSize: "20px", cursor: "pointer" };
  const secondary = { minHeight: "60px", background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}`, borderRadius: "16px", padding: "12px 24px", fontWeight: 700, fontSize: "19px", cursor: "pointer" };
  const sectionH = { margin: 0, fontSize: "clamp(28px,4vw,38px)", lineHeight: "1.2", letterSpacing: "-.02em", fontWeight: 700, color: GREEN };

  return (
    <main>
      <section style={{ maxWidth: "1120px", margin: "0 auto", padding: "48px 20px 56px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "40px", alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, display: "inline-block", background: "#EAF2EB", color: GREEN, fontWeight: 700, fontSize: "16px", padding: "6px 14px", borderRadius: "999px" }}>{t.tag}</p>
          <h1 style={{ margin: "18px 0 0", fontSize: "clamp(40px,6vw,64px)", lineHeight: "1.05", letterSpacing: "-.03em", fontWeight: 700, color: GREEN }}>{t.title}</h1>
          <p style={{ margin: "18px 0 0", fontSize: "21px", lineHeight: "1.5", color: "#2F3B37", maxWidth: "540px" }}>{t.lead}</p>
          {lang === "es" && <LanguageReview review={reviewStatus("ui")} style={{ marginTop: "18px" }} />}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "28px" }}>
            <H as="button" onClick={go} style={primary} hover={{ background: "#1B3B33" }}>{started ? t.home : t.start} →</H>
            {!started && !signedIn && authConfigured ? (
              <H as="button" onClick={google} disabled={busy} style={{ ...secondary, display: "inline-flex", alignItems: "center", gap: "10px", color: "#1F1F1F", border: "2px solid #747775" }} hover={{ background: "#F4F7F2" }}>
                <GoogleG size={24} />
                {busy ? t.opening : t.google}
              </H>
            ) : (
              <H as="button" onClick={scrollHow} style={secondary} hover={{ background: "#EAF2EB" }}>{t.how}</H>
            )}
          </div>
          {!started && !signedIn && authConfigured && <p style={{ margin: "14px 0 0", fontSize: "17px", color: "#3D4A45", maxWidth: "520px" }}>{t.googleNote}</p>}
          <div style={{ marginTop: "22px", paddingTop: "18px", borderTop: "2px solid #DDE4DB", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 16px" }}>
            <span style={{ fontSize: "18px", color: "#2F3B37" }}>{lang === "es" ? "¿Trabaja en una clínica o consultorio?" : "Work at a clinic or practice?"}</span>
            <H as="button" onClick={goClinic} style={{ ...secondary, minHeight: "52px", fontSize: "17px", padding: "10px 18px" }} hover={{ background: "#EAF2EB" }}>{lang === "es" ? "Portal del equipo de salud →" : "Care team portal →"}</H>
          </div>
        </div>
        <div aria-hidden="true" style={{ background: "#EAF2EB", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {t.steps.map(([title], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "14px", background: "#FFFFFF", borderRadius: "18px", padding: "16px 18px", boxShadow: "0 10px 24px -20px rgba(37,77,67,.6)" }}>
              <span style={{ flex: "none", width: "40px", height: "40px", borderRadius: "50%", background: i % 2 ? "#F3DCD2" : GREEN, color: i % 2 ? GREEN : "#FFFFFF", display: "grid", placeItems: "center", fontWeight: 700, fontSize: "18px" }}>{i + 1}</span>
              <span style={{ fontSize: "19px", fontWeight: 700, color: "#1F2B27" }}>{title}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="goal-h" style={{ background: GREEN, color: "#FFFFFF" }}>
        <div style={{ maxWidth: "820px", margin: "0 auto", padding: "56px 20px" }}>
          <h2 id="goal-h" style={{ ...sectionH, color: "#FFFFFF" }}>{t.goalH}</h2>
          {t.goal.map((p, i) => (
            <p key={i} style={{ margin: "18px 0 0", fontSize: i ? "23px" : "20px", lineHeight: "1.55", fontWeight: i ? 600 : 400, color: i ? "#FFFFFF" : "#E4EDE3" }}>{p}</p>
          ))}
          <p style={{ margin: "22px 0 0", fontSize: "18px", color: "#E4EDE3", borderLeft: "4px solid #E9B8A6", paddingLeft: "14px" }}>{t.goalNote}</p>
        </div>
      </section>

      <section id="how" aria-labelledby="how-h" style={{ maxWidth: "1120px", margin: "0 auto", padding: "56px 20px 24px" }}>
        <h2 id="how-h" style={sectionH}>{t.howH}</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: "16px" }}>
          {t.steps.map(([title, desc], i) => (
            <li key={i} style={{ background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "20px", padding: "22px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <span aria-hidden="true" style={{ width: "48px", height: "48px", borderRadius: "50%", background: GREEN, color: "#FFFFFF", display: "grid", placeItems: "center", fontWeight: 700, fontSize: "21px" }}>{i + 1}</span>
              <span style={{ fontSize: "21px", fontWeight: 700, color: GREEN }}>{title}</span>
              <span style={{ fontSize: "17px", color: "#2F3B37" }}>{desc}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ben-h" style={{ maxWidth: "1120px", margin: "0 auto", padding: "40px 20px 24px" }}>
        <h2 id="ben-h" style={sectionH}>{t.benH}</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: "16px" }}>
          {t.benefits.map(([title, desc], i) => (
            <li key={i} style={{ background: i % 3 === 1 ? "#F7E7E0" : "#F1F5EF", borderRadius: "20px", padding: "22px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
              <span aria-hidden="true" style={{ flex: "none", width: "48px", height: "48px", borderRadius: "14px", background: "#FFFFFF", color: GREEN, display: "grid", placeItems: "center" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[i]}></path></svg>
              </span>
              <span>
                <span style={{ display: "block", fontSize: "20px", fontWeight: 700, color: GREEN }}>{title}</span>
                <span style={{ display: "block", fontSize: "17px", color: "#2F3B37", marginTop: "4px" }}>{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section style={{ maxWidth: "1120px", margin: "0 auto", padding: "40px 20px 72px" }}>
        <div style={{ background: "#EAF2EB", borderRadius: "28px", padding: "36px 28px", display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ ...sectionH, fontSize: "30px" }}>{t.endH}</h2>
            <p style={{ margin: "6px 0 0", fontSize: "19px", color: "#2F3B37" }}>{t.end}</p>
          </div>
          <H as="button" onClick={go} style={primary} hover={{ background: "#1B3B33" }}>{started ? t.home : t.start} →</H>
        </div>
        <p style={{ margin: "18px 0 0", fontSize: "16px", color: "#3D4A45" }}>{t.disclaimer}</p>
      </section>
    </main>
  );
}
