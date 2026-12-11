import React, { useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { authConfigured, signInWithGoogle, signOut, useAuth } from "../lib/auth.js";

// Google's standard "G" mark, used as Google's sign-in branding guidelines describe.
export function GoogleG({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function Login({ ctx }) {
  const { lang, route } = ctx;
  const es = lang === "es";
  const auth = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const setUp = Boolean(ctx.prefs.started);
  const returnTo = route.query.next && /^#\/[a-z]/.test(route.query.next) ? route.query.next : setUp ? "#/home" : "#/start?step=2";
  const continueAsGuest = () => (setUp ? navigate("/home") : navigate("/start", { step: "3" }));

  const google = async () => {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle(returnTo); // leaves the page for Google on success
    } catch (e) {
      setError(e.message || (es ? "No se pudo iniciar sesión." : "Sign-in didn’t work."));
      setBusy(false);
    }
  };

  const shownError = error || auth.error;
  const p = auth.profile;

  return (
    <main style={{ maxWidth: "520px", margin: "0 auto", padding: "56px 24px 120px", animation: "cbUp .35s ease" }}>
      <div style={{ background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "28px", padding: "36px 28px", display: "flex", flexDirection: "column", gap: "18px", boxShadow: "0 18px 50px -30px rgba(37,77,67,.35)" }}>
        <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="10" fill="#254D43" />
          <path d="M7.5 21.5 Q16 8 24.5 21.5" stroke="#A8BFA8" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="7.5" cy="21.5" r="2.8" fill="#E9B8A6" />
          <circle cx="24.5" cy="21.5" r="2.8" fill="#FAF9F6" />
        </svg>

        {auth.status === "signedIn" && p ? (
          <>
            <h1 style={{ margin: 0, fontSize: "32px", letterSpacing: "-.03em", fontWeight: "600", color: "#254D43" }}>{es ? `Hola, ${p.firstName}` : `Hi, ${p.firstName}`}</h1>
            <div style={{ display: "flex", gap: "14px", alignItems: "center", background: "#F4F7F2", borderRadius: "18px", padding: "14px" }}>
              <Avatar profile={p} size={48} />
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: "600" }}>{p.name}</span>
                <span style={{ display: "block", fontSize: "14px", color: "#55635E", overflowWrap: "anywhere" }}>{p.email}</span>
              </span>
            </div>
            <H as="button" onClick={() => navigate("/home")} style={{ background: "#254D43", color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "14px 20px", fontWeight: "600", fontSize: "16px", cursor: "pointer" }} hover={{ background: "#1B3B33" }}>
              {es ? "Ir a mi inicio" : "Go to my home"}
            </H>
            <button onClick={signOut} style={{ background: "none", border: "1.5px solid #D5DED3", borderRadius: "999px", padding: "12px 20px", fontWeight: "600", cursor: "pointer", color: "#254D43" }}>
              {es ? "Cerrar sesión" : "Sign out"}
            </button>
          </>
        ) : (
          <>
            <div>
              <h1 style={{ margin: 0, fontSize: "34px", lineHeight: "1.08", letterSpacing: "-.035em", fontWeight: "600", color: "#254D43" }}>{es ? "Iniciar sesión o crear una cuenta" : "Sign in or create an account"}</h1>
              <p style={{ margin: "10px 0 0", color: "#2F3B37", fontSize: "19px" }}>{es ? "Use su cuenta de Google. Si es su primera vez, se crea su cuenta de CareBridge." : "Use your Google account. If it’s your first time, this creates your CareBridge account."}</p>
            </div>

            <H
              as="button"
              onClick={google}
              disabled={!authConfigured || busy || auth.status === "loading"}
              style={{ minHeight: "64px", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", width: "100%", background: "#FFFFFF", color: "#1F1F1F", border: "2px solid #747775", borderRadius: "16px", padding: "13px 20px", fontWeight: "700", fontSize: "19px", fontFamily: "inherit", cursor: busy ? "progress" : "pointer", opacity: !authConfigured ? 0.5 : 1 }}
              hover={{ background: "#F7F8F8" }}
            >
              <GoogleG size={26} />
              {busy ? (es ? "Abriendo Google…" : "Opening Google…") : es ? "Continuar con Google" : "Continue with Google"}
            </H>

            {shownError && (
              <p role="alert" style={{ margin: 0, background: "#F7E7E0", color: "#5C2E20", borderRadius: "14px", padding: "12px 14px", fontSize: "15px" }}>
                {es ? "No se pudo iniciar sesión: " : "Sign-in didn’t work: "}
                {shownError}
              </p>
            )}
            {!authConfigured && (
              <p role="status" style={{ margin: 0, color: "#55635E", fontSize: "15px" }}>{es ? "El inicio de sesión aún no está configurado en este sitio." : "Sign-in isn’t set up on this site yet."}</p>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#3D4A45", fontSize: "17px" }}>
              <span style={{ flex: 1, height: "1px", background: "#E2E8E0" }}></span>
              {es ? "o" : "or"}
              <span style={{ flex: 1, height: "1px", background: "#E2E8E0" }}></span>
            </div>
            <button onClick={continueAsGuest} style={{ minHeight: "64px", background: "#254D43", border: "none", borderRadius: "16px", padding: "12px 20px", fontWeight: "700", fontSize: "19px", cursor: "pointer", color: "#FFFFFF" }}>
              {es ? "Continuar como invitado" : "Continue as a guest"}
            </button>
          </>
        )}

        <p style={{ margin: 0, fontSize: "16px", color: "#3D4A45", lineHeight: "1.55" }}>
          {es
            ? "Al iniciar sesión, CareBridge muestra su nombre y su foto de Google. Sus notas, citas e historial de salud siguen guardados solo en este navegador. CareBridge no diagnostica ni da consejos médicos."
            : "Signing in lets CareBridge show your name and photo from Google. Your notes, visit prep and health history still stay only in this browser. CareBridge doesn’t diagnose or give medical advice."}
        </p>
      </div>
    </main>
  );
}

export function Avatar({ profile, size = 30 }) {
  const [broken, setBroken] = useState(false);
  const box = { width: `${size}px`, height: `${size}px`, borderRadius: "50%", flex: "none" };
  if (profile.avatar && !broken) {
    // no-referrer: Google photo URLs can fail to load when a referrer is sent.
    return <img src={profile.avatar} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} style={{ ...box, objectFit: "cover" }} />;
  }
  return (
    <span aria-hidden="true" style={{ ...box, background: "#E9B8A6", display: "grid", placeItems: "center", fontWeight: "700", fontSize: `${Math.round(size * 0.43)}px`, color: "#27332F" }}>
      {profile.initials}
    </span>
  );
}
