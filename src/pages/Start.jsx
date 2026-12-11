import React, { useEffect, useRef, useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { setName, useStore } from "../data/store.js";
import { authConfigured, signInWithGoogle, signOut, useAuth } from "../lib/auth.js";
import { Avatar, GoogleG } from "./Login.jsx";
import { LanguageReview } from "../ui/Status.jsx";
import { reviewStatus } from "../content/review.js";

const GREEN = "#254D43";

export const bigBtn = { minHeight: "64px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "16px", padding: "16px 28px", fontWeight: "700", cursor: "pointer", fontSize: "20px" };
export const plainBtn = { minHeight: "56px", background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}`, borderRadius: "16px", padding: "12px 22px", fontWeight: "700", cursor: "pointer", fontSize: "18px" };

/**
 * First-time setup, one question per screen: language, name, text size, then a
 * short note on what CareBridge is. Everything is saved only in this browser.
 */
export default function Start({ ctx }) {
  const { lang, setPref, prefs, route } = ctx;
  const es = lang === "es";
  const profile = useStore((s) => s.profile);
  const auth = useAuth();
  const account = auth.status === "signedIn" ? auth.profile : null;
  const [step, setStep] = useState(() => Math.min(5, Math.max(1, Number(route.query.step) || 1)));
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleErr, setGoogleErr] = useState("");
  const [name, setNameV] = useState(profile?.displayName || "");
  const [err, setErr] = useState("");
  const headRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headRef.current?.focus();
  }, [step]);

  const choice = (on) => ({ minHeight: "72px", width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: "16px", padding: "14px 20px", borderRadius: "16px", border: `3px solid ${on ? GREEN : "#B9C6B8"}`, background: on ? "#EAF2EB" : "#FFFFFF", cursor: "pointer", fontSize: "21px", fontWeight: 700, color: "#1F2B27" });
  const dot = (on) => <span aria-hidden="true" style={{ width: "28px", height: "28px", flex: "none", borderRadius: "50%", border: `3px solid ${GREEN}`, background: on ? GREEN : "#FFFFFF", boxShadow: on ? "inset 0 0 0 4px #FFFFFF" : "none" }}></span>;

  // After Google sign-in, offer the Google first name (the person can change it).
  useEffect(() => {
    if (account?.firstName && !name) setNameV(account.firstName);
  }, [account?.firstName]);

  const google = async () => {
    setGoogleBusy(true);
    setGoogleErr("");
    try {
      await signInWithGoogle("#/start?step=3"); // leaves the page for Google
    } catch (e) {
      setGoogleErr(e.message || "");
      setGoogleBusy(false);
    }
  };
  const asGuest = async () => {
    if (account) await signOut();
    setStep(3);
  };

  const saveName = () => {
    const v = name.trim();
    if (!v) {
      setErr(es ? "Escriba su nombre para continuar." : "Please type your name to continue.");
      document.getElementById("start-name")?.focus();
      return;
    }
    setName(v);
    setStep(4);
  };
  const finish = () => {
    setPref("disclaimerSeen", true);
    setPref("started", true);
    navigate("/home");
  };

  const h1 = { margin: "12px 0 0", fontSize: "clamp(30px,5vw,42px)", lineHeight: "1.15", letterSpacing: "-.02em", fontWeight: 700, color: GREEN, outline: "none" };
  const lead = { margin: "12px 0 0", fontSize: "20px", color: "#2F3B37" };
  const stepLabel = es ? `Paso ${step} de 5` : `Step ${step} of 5`;
  const back = step > 1 && (
    <H as="button" onClick={() => setStep(step - 1)} style={{ ...plainBtn, border: "2px solid #B9C6B8" }} hover={{ background: "#EAF2EB" }}>
      {es ? "← Atrás" : "← Back"}
    </H>
  );

  const sizes = [
    { id: "sm", label: es ? "Grande" : "Large", px: "19px" },
    { id: "md", label: es ? "Más grande" : "Larger", px: "21px" },
    { id: "lg", label: es ? "La más grande" : "Largest", px: "23px" },
  ];

  return (
    <main style={{ maxWidth: "640px", margin: "0 auto", padding: "32px 20px 120px" }}>
      <p style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#3F6E6A" }}>{stepLabel}</p>
      <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "6px", marginTop: "10px" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} style={{ height: "8px", borderRadius: "8px", background: n <= step ? GREEN : "#D5DED3" }}></span>
        ))}
      </div>

      {step === 1 && (
        <section>
          <h1 ref={headRef} tabIndex={-1} style={h1}>
            Welcome to CareBridge
            <span lang="es" style={{ display: "block", fontSize: "0.7em", fontWeight: 600, color: "#3F6E6A", marginTop: "6px" }}>Bienvenido a CareBridge</span>
          </h1>
          <p style={lead}>
            Choose your language. <span lang="es">Elija su idioma.</span>
          </p>
          <div role="radiogroup" aria-label="Language / Idioma" style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
            {[["en", "English"], ["es", "Español"]].map(([code, label]) => (
              <button key={code} role="radio" aria-checked={lang === code} lang={code} onClick={() => setPref("lang", code)} style={choice(lang === code)}>
                {dot(lang === code)}
                {label}
              </button>
            ))}
          </div>
          {es && <LanguageReview review={reviewStatus("ui")} style={{ marginTop: "18px" }} />}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "28px" }}>
            <H as="button" onClick={() => setStep(2)} style={bigBtn} hover={{ background: "#1B3B33" }}>
              {es ? "Continuar →" : "Continue →"}
            </H>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h1 ref={headRef} tabIndex={-1} style={h1}>{es ? "¿Cómo quiere continuar?" : "How would you like to continue?"}</h1>
          <p style={lead}>{es ? "Puede usar su cuenta de Google o seguir como invitado. Las dos opciones son gratis." : "You can use your Google account or continue as a guest. Both are free."}</p>
          {account ? (
            <div role="status" style={{ marginTop: "24px", display: "flex", alignItems: "center", gap: "14px", background: "#EAF2EB", border: `3px solid ${GREEN}`, borderRadius: "16px", padding: "16px 18px" }}>
              <Avatar profile={account} size={48} />
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontSize: "20px", fontWeight: 700 }}>{es ? "Sesión iniciada con Google" : "Signed in with Google"}</span>
                <span style={{ display: "block", fontSize: "17px", color: "#3D4A45", overflowWrap: "anywhere" }}>{account.name} · {account.email}</span>
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "24px" }}>
              <H as="button" onClick={google} disabled={!authConfigured || googleBusy || auth.status === "loading"} style={{ ...choice(false), minHeight: "88px", cursor: googleBusy ? "progress" : "pointer", opacity: authConfigured ? 1 : 0.5 }} hover={{ background: "#F4F7F2", border: `3px solid ${GREEN}` }}>
                <span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "50%", background: "#FFFFFF", border: "2px solid #DDE4DB", display: "grid", placeItems: "center" }}><GoogleG size={26} /></span>
                <span>
                  {googleBusy ? (es ? "Abriendo Google…" : "Opening Google…") : es ? "Iniciar sesión o crear una cuenta con Google" : "Sign in or create an account with Google"}
                  <span style={{ display: "block", fontSize: "17px", fontWeight: 400, color: "#3D4A45", marginTop: "2px" }}>{es ? "Usamos su nombre de Google. Si es su primera vez, se crea su cuenta." : "We’ll use your Google name. If it’s your first time, this creates your account."}</span>
                </span>
              </H>
              <H as="button" onClick={asGuest} style={{ ...choice(false), minHeight: "88px" }} hover={{ background: "#F4F7F2", border: `3px solid ${GREEN}` }}>
                <span aria-hidden="true" style={{ flex: "none", width: "48px", height: "48px", borderRadius: "50%", background: GREEN, color: "#FFFFFF", display: "grid", placeItems: "center" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 4-6 8-6s8 2 8 6"></path></svg>
                </span>
                <span>
                  {es ? "Continuar como invitado" : "Continue as a guest"}
                  <span style={{ display: "block", fontSize: "17px", fontWeight: 400, color: "#3D4A45", marginTop: "2px" }}>{es ? "Sin cuenta. Solo díganos su nombre." : "No account. Just tell us your name."}</span>
                </span>
              </H>
            </div>
          )}
          {googleErr && <p role="alert" style={{ margin: "14px 0 0", fontSize: "18px", fontWeight: 700, color: "#8A3A22" }}>{es ? "No se pudo iniciar sesión: " : "Sign-in didn’t work: "}{googleErr}</p>}
          {auth.error && !account && !googleErr && <p role="alert" style={{ margin: "14px 0 0", fontSize: "18px", fontWeight: 700, color: "#8A3A22" }}>{es ? "No se pudo iniciar sesión. Puede intentarlo de nuevo o seguir como invitado." : "Sign-in didn’t work. You can try again or continue as a guest."}</p>}
          <p style={{ margin: "18px 0 0", fontSize: "17px", color: "#3D4A45" }}>
            {es ? "En las dos opciones, sus notas y preguntas se guardan solo en este teléfono o computadora." : "Either way, your notes and questions are saved only on this phone or computer."}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
            {back}
            {account && (
              <H as="button" onClick={() => setStep(3)} style={bigBtn} hover={{ background: "#1B3B33" }}>
                {es ? "Continuar →" : "Continue →"}
              </H>
            )}
          </div>
          {account && (
            <button onClick={asGuest} style={{ marginTop: "16px", background: "none", border: "none", padding: "8px 0", fontSize: "17px", color: GREEN, textDecoration: "underline", cursor: "pointer" }}>
              {es ? "Cerrar sesión y seguir como invitado" : "Sign out and continue as a guest"}
            </button>
          )}
        </section>
      )}

      {step === 3 && (
        <section>
          <h1 ref={headRef} tabIndex={-1} style={h1}>{es ? "¿Cómo se llama?" : "What is your name?"}</h1>
          <p style={lead}>{es ? "Usaremos su nombre para saludarle y ponerlo en su hoja para la cita." : "We’ll use it to greet you and to put on your appointment sheet."}</p>
          <label htmlFor="start-name" style={{ display: "block", marginTop: "24px", fontSize: "19px", fontWeight: 700 }}>
            {es ? "Su nombre" : "Your name"}
          </label>
          <input
            id="start-name"
            type="text"
            autoComplete="given-name"
            value={name}
            maxLength={40}
            onChange={(e) => {
              setNameV(e.target.value);
              if (err) setErr("");
            }}
            onKeyDown={(e) => e.key === "Enter" && saveName()}
            aria-invalid={Boolean(err)}
            aria-describedby="start-name-hint start-name-err"
            style={{ display: "block", width: "100%", marginTop: "8px", minHeight: "64px", padding: "14px 18px", fontSize: "22px", borderRadius: "14px", border: `3px solid ${err ? "#8A3A22" : "#7F8F88"}`, background: "#FFFFFF" }}
          />
          <p id="start-name-hint" style={{ margin: "10px 0 0", fontSize: "17px", color: "#3D4A45" }}>
            {es ? "Su nombre de pila o un apodo es suficiente. Se guarda solo en este teléfono o computadora." : "Your first name or a nickname is enough. It is saved only on this phone or computer."}
          </p>
          {err && (
            <p id="start-name-err" role="alert" style={{ margin: "10px 0 0", fontSize: "18px", fontWeight: 700, color: "#8A3A22" }}>
              {err}
            </p>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
            {back}
            <H as="button" onClick={saveName} style={bigBtn} hover={{ background: "#1B3B33" }}>
              {es ? "Continuar →" : "Continue →"}
            </H>
          </div>
        </section>
      )}

      {step === 4 && (
        <section>
          <h1 ref={headRef} tabIndex={-1} style={h1}>{es ? "Elija el tamaño del texto" : "Pick a text size"}</h1>
          <p style={lead}>{es ? "Elija el que le resulte más fácil de leer. Puede cambiarlo después en Ajustes." : "Choose the one that is easiest for you to read. You can change it later in Settings."}</p>
          <div role="radiogroup" aria-label={es ? "Tamaño del texto" : "Text size"} style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
            {sizes.map((o) => {
              const on = prefs.textSize === o.id;
              return (
                <button key={o.id} role="radio" aria-checked={on} onClick={() => setPref("textSize", o.id)} style={{ ...choice(on), fontSize: o.px }}>
                  {dot(on)}
                  <span>
                    {o.label}
                    <span style={{ display: "block", fontWeight: 400 }}>{es ? "Así se ve el texto." : "This is how text will look."}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
            {back}
            <H as="button" onClick={() => setStep(5)} style={bigBtn} hover={{ background: "#1B3B33" }}>
              {es ? "Continuar →" : "Continue →"}
            </H>
          </div>
        </section>
      )}

      {step === 5 && (
        <section>
          <h1 ref={headRef} tabIndex={-1} style={h1}>{es ? `Mucho gusto, ${profile?.displayName || ""}.` : `Nice to meet you, ${profile?.displayName || ""}.`}</h1>
          <p style={lead}>{es ? "Antes de empezar, tres cosas importantes:" : "Before you start, three things to know:"}</p>
          <ul style={{ listStyle: "none", padding: 0, margin: "20px 0 0", display: "flex", flexDirection: "column", gap: "14px" }}>
            {(es
              ? [
                  "CareBridge explica temas de salud con palabras sencillas y le ayuda a preparar sus preguntas para el médico.",
                  "No reemplaza a su médico ni da diagnósticos. En una emergencia, llame al 911.",
                  "Lo que escriba se guarda solo en este teléfono o computadora. No lo enviamos a nadie.",
                ]
              : [
                  "CareBridge explains health topics in plain words and helps you get your questions ready for the doctor.",
                  "It does not replace your doctor or tell you what is wrong. In an emergency, call 911.",
                  "What you type is saved only on this phone or computer. We don’t send it to anyone.",
                ]
            ).map((line, i) => (
              <li key={i} style={{ display: "flex", gap: "14px", alignItems: "flex-start", background: "#FFFFFF", border: "2px solid #D5DED3", borderRadius: "16px", padding: "16px 18px", fontSize: "19px" }}>
                <span aria-hidden="true" style={{ flex: "none", width: "32px", height: "32px", borderRadius: "50%", background: GREEN, color: "#FFFFFF", display: "grid", placeItems: "center", fontWeight: 700 }}>{i + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
            {back}
            <H as="button" onClick={finish} style={bigBtn} hover={{ background: "#1B3B33" }}>
              {es ? "Empezar →" : "Get started →"}
            </H>
          </div>
        </section>
      )}
    </main>
  );
}
