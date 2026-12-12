import React, { useCallback, useEffect, useRef, useState } from "react";
import { H } from "./ui/H.jsx";
import { setName, update, useStore } from "./data/store.js";
import { activeProvider } from "./i18n/translation.js";
import { INFO } from "./content/info.js";
import { navigate, useRoute } from "./lib/router.js";
import Dashboard from "./pages/Dashboard.jsx";
import Understand from "./pages/Understand.jsx";
import Topic from "./pages/Topic.jsx";
import Visit from "./pages/Visit.jsx";
import Procedures from "./pages/Procedures.jsx";
import Procedure from "./pages/Procedure.jsx";
import ReleaseGuide from "./pages/ReleaseGuide.jsx";
import Clinic from "./pages/Clinic.jsx";
import ClinicView from "./pages/ClinicView.jsx";
import ClinicHome from "./pages/ClinicHome.jsx";
import Share from "./pages/Share.jsx";
import After, { ReceiveRecap } from "./pages/After.jsx";
import { decodePayload } from "./lib/share.js";
import Start from "./pages/Start.jsx";
import Landing from "./pages/Landing.jsx";
import Notebook from "./pages/Notebook.jsx";
import Documents from "./pages/Documents.jsx";
import History from "./pages/History.jsx";
import Login, { Avatar } from "./pages/Login.jsx";
import { useAuth } from "./lib/auth.js";

// Text size multipliers. Even the smallest choice is larger than a typical site,
// because many CareBridge users are older adults.
const SIZES = { sm: 1.1, md: 1.22, lg: 1.36 };

function useWide() {
  const query = "(min-width: 900px)";
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export default function App() {
  const prefs = useStore((s) => s.prefs);
  const profile = useStore((s) => s.profile);
  const route = useRoute();
  const auth = useAuth();
  const signedIn = auth.status === "signedIn" && Boolean(auth.profile);
  const account = auth.profile;
  const wide = useWide();
  const narrow = !wide;
  const lang = prefs.lang;
  const t = activeProvider.strings(lang);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [infoKey, setInfoKey] = useState(null);
  const [toast, setToast] = useState("");
  const prefsRef = useRef(null);
  const infoRef = useRef(null);
  const returnFocus = useRef(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const setPref = (k, v) => update((s) => ({ ...s, prefs: { ...s.prefs, [k]: v } }));

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Dialog focus management: focus the close button, Escape closes, restore focus after.
  useEffect(() => {
    if (prefsOpen) prefsRef.current?.focus();
    if (infoKey) infoRef.current?.focus();
    if (!prefsOpen && !infoKey) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setPrefsOpen(false);
        setInfoKey(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prefsOpen, infoKey]);

  useEffect(() => {
    if (!prefsOpen && !infoKey && returnFocus.current) {
      returnFocus.current.focus?.();
      returnFocus.current = null;
    }
  }, [prefsOpen, infoKey]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, route.param]);

  const openPrefs = () => {
    returnFocus.current = document.activeElement;
    setPrefsOpen(true);
  };
  const closePrefs = () => setPrefsOpen(false);
  const openInfo = (key) => {
    returnFocus.current = document.activeElement;
    setInfoKey(key);
  };
  const closeInfo = () => setInfoKey(null);
  const stop = (e) => e.stopPropagation();
  const info = infoKey ? INFO[infoKey][lang] || INFO[infoKey].en : null;
  const hasInfo = Boolean(info);
  const hasToast = Boolean(toast);

  const goHome = () => navigate(route.name === "clinic" || (route.name === "landing" && prefs.portal === "clinic") ? "/clinic" : "/");
  const rmAttr = String(prefs.reduceMotion);
  // Phones have little width to spare, so the same choice scales a bit less there.
  const zoom = narrow ? 1 + ((SIZES[prefs.textSize] || 1.22) - 1) * 0.6 : SIZES[prefs.textSize] || 1.22;
  const filt = prefs.highContrast ? "contrast(1.18) saturate(1.05)" : "none";
  const toastBottom = narrow ? "96px" : "28px";
  const footPad = narrow ? "120px" : "40px";

  // Two portals share one app: patients (default) and care teams (#/clinic...).
  const clinicPortal = route.name === "clinic" || (route.name === "landing" && prefs.portal === "clinic");
  useEffect(() => {
    if (route.name === "clinic" && prefs.portal !== "clinic") setPref("portal", "clinic");
  }, [route.name]);
  const PATIENT_NAV = [
    { id: "home", path: "/home", label: t.nav.home, match: ["home", "landing"], icon: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
    { id: "understand", path: "/understand", label: t.nav.understand, match: ["understand", "topic", "next", "procedure"], icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" },
    { id: "visit", path: "/visit/1", label: t.nav.visit, match: ["visit", "share", "after", "recap"], icon: "M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4" },
    { id: "notebook", path: "/notebook", label: t.nav.notebook, match: ["notebook", "history", "documents"], icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5" },
  ];
  const CLINIC_NAV = [
    { id: "chome", path: "/clinic", label: lang === "es" ? "Inicio" : "Home", match: [""], icon: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
    { id: "copen", path: "/clinic/open", label: lang === "es" ? "Abrir enlace" : "Open a link", match: ["open", "view"], icon: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" },
    { id: "crecap", path: "/clinic/recap", label: lang === "es" ? "Resumen" : "Write a recap", match: ["recap"], icon: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" },
    { id: "ctools", path: "/clinic/tools", label: lang === "es" ? "Sala de espera" : "Waiting room", match: ["tools"], icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z" },
  ];
  const NAV = clinicPortal ? CLINIC_NAV : PATIENT_NAV;
  const nav = NAV.map((n) => {
    const on = clinicPortal ? route.name !== "landing" && n.match.includes(route.param) : n.match.includes(route.name);
    return {
      label: n.label,
      icon: n.icon,
      cur: on ? "page" : undefined,
      onClick: () => navigate(n.path),
      bg: on ? "#EAF2EB" : "transparent",
      fg: on ? "#254D43" : "#2F3B37",
      fw: on ? "700" : "600",
      bar: on ? "#254D43" : "transparent",
    };
  });

  const langOpts = [
    { code: "en", label: "EN", full: "English" },
    { code: "es", label: "ES", full: "Español" },
  ].map((l) => {
    const on = lang === l.code;
    return {
      ...l,
      on,
      onClick: () => setPref("lang", l.code),
      bg: on ? "#254D43" : "transparent",
      fg: on ? "#FAF9F6" : "#3D4A45",
      bd: on ? "#254D43" : "#D5DED3",
      bg2: on ? "#EAF2EB" : "#FFFEFB",
    };
  });

  const sizeOpts = [
    { id: "sm", label: lang === "es" ? "Grande" : "Large", fs: "18px" },
    { id: "md", label: lang === "es" ? "Más grande" : "Larger", fs: "22px" },
    { id: "lg", label: lang === "es" ? "La más grande" : "Largest", fs: "26px" },
  ].map((o) => {
    const on = prefs.textSize === o.id;
    return { ...o, on, onClick: () => setPref("textSize", o.id), bd: on ? "#254D43" : "#D5DED3", bg: on ? "#EAF2EB" : "#FFFEFB" };
  });

  const toggles = [
    { key: "highContrast", label: lang === "es" ? "Más contraste" : "Higher contrast", desc: lang === "es" ? "Hace que el texto y los colores resalten más." : "Make text and colors stand out more." },
    { key: "reduceMotion", label: lang === "es" ? "Menos movimiento" : "Reduce motion", desc: lang === "es" ? "Quita las animaciones." : "Turn off animations." },
  ].map((g) => {
    const on = Boolean(prefs[g.key]);
    return { ...g, on, onClick: () => setPref(g.key, !on), track: on ? "#254D43" : "#C9D3C7", knob: on ? "26px" : "4px" };
  });


  const footLinks = [
    { key: "about", en: "About CareBridge", es: "Acerca de CareBridge", go: "/about" },
    clinicPortal ? { key: "portal", en: "Patient portal", es: "Portal del paciente", fn: true } : { key: "portal", en: "For care teams", es: "Para equipos de salud", fn: true },
    { key: "privacy", en: "Privacy", es: "Privacidad" },
    { key: "sources", en: "Sources", es: "Fuentes" },
    { key: "disclaimer", en: "Not medical advice", es: "No es consejo médico" },
  ].map((f) => ({ label: f[lang] || f.en, onClick: () => (f.fn ? switchPortal() : f.go ? navigate(f.go) : openInfo(f.key)) }));

  const ctx = { lang, t, prefs, wide, narrow, toast: showToast, openInfo, openPrefs, setPref, route, account: signedIn ? account : null };

  // First visit (setup not finished): the home, landing and clinic-invite links open the
  // short "Get started" steps. Links to a specific topic or guide still open directly.
  // A first visit to the home page shows "Our goal" first; a clinic invite link
  // (#/welcome) goes straight to the setup steps.
  const isSetUp = Boolean(prefs.started && profile);
  const needsStart = route.name === "start" || (!isSetUp && route.name === "welcome");
  const showLanding = route.name === "about" || (!isSetUp && ["landing", "home"].includes(route.name));
  const page = (() => {
    if (needsStart) return <Start ctx={ctx} />;
    if (route.name === "landing" && prefs.portal === "clinic") return <ClinicHome ctx={ctx} />;
    if (showLanding) return <Landing ctx={ctx} started={isSetUp} />;
    switch (route.name) {
      case "home":
        return <Dashboard ctx={ctx} />;
      case "understand":
        return <Understand ctx={ctx} />;
      case "topic":
        return <Topic ctx={ctx} key={route.query.u} />;
      case "visit":
        return <Visit ctx={ctx} />;
      case "next":
        return <Procedures ctx={ctx} />;
      case "procedure":
        return route.param === "carpaltunnelrelease" ? <ReleaseGuide ctx={ctx} /> : <Procedure ctx={ctx} key={route.param} />;
      case "notebook":
        return <Notebook ctx={ctx} />;
      case "documents":
        return <Documents ctx={ctx} />;
      case "history":
        return <History ctx={ctx} />;
      case "clinic":
        if (!route.param) return <ClinicHome ctx={ctx} />;
        if (route.param === "tools") return <Clinic ctx={ctx} />;
        return <ClinicView ctx={ctx} key={route.path} />;
      case "share":
        return <Share ctx={ctx} />;
      case "after":
        return <After ctx={ctx} />;
      case "recap":
        return <ReceiveRecap ctx={ctx} payload={decodePayload(route.query.d)} />;
      case "login":
        return <Login ctx={ctx} />;
      default:
        return <Dashboard ctx={ctx} />;
    }
  })();

  const showDisclaimer = !prefs.disclaimerSeen && !needsStart && !showLanding && !clinicPortal;
  const goAccount = () => {
    setPrefsOpen(false);
    navigate("/login", signedIn || !isSetUp ? undefined : { next: `#${route.path || "/home"}` });
  };
  const [nameDraft, setNameDraft] = useState(profile?.displayName || "");
  useEffect(() => setNameDraft(profile?.displayName || ""), [profile?.displayName]);
  const saveNameDraft = () => {
    if (!nameDraft.trim()) return;
    setName(nameDraft);
    showToast(lang === "es" ? "Nombre guardado" : "Name saved");
  };
  const showNav = clinicPortal || (!needsStart && !(showLanding && !isSetUp));
  const switchPortal = () => {
    setPref("portal", clinicPortal ? "patient" : "clinic");
    navigate(clinicPortal ? "/" : "/clinic");
  };

  return (
<div data-root="" data-rm={rmAttr} style={{minHeight: "100vh", background: "#FAF9F6", color: "#27332F", fontFamily: "'DM Sans',system-ui,sans-serif", fontSize: "17px", lineHeight: "1.55", zoom: zoom}}>
<H as="a" href="#main" data-noprint="" style={{position: "absolute", left: "-9999px", top: "8px", background: "#254D43", color: "#FAF9F6", padding: "10px 16px", borderRadius: "10px", zIndex: "100"}} focusStyle={{left: "12px"}}>Skip to main content</H>

<header data-noprint="" style={{position: "sticky", top: "0", zIndex: "40", background: "#FAF9F6", borderBottom: "2px solid #DDE4DB", filter: filt}}>
<div style={{maxWidth: "1180px", margin: "0 auto", padding: wide ? "12px 24px" : "10px 14px", display: "flex", flexWrap: clinicPortal ? "wrap" : "nowrap", alignItems: "center", gap: wide ? (clinicPortal ? "8px 16px" : "16px") : "8px"}}>
<button onClick={goHome} aria-label={lang === "es" ? "CareBridge, inicio" : "CareBridge home"} style={{display: "flex", alignItems: "center", gap: "10px", background: "none", border: "none", cursor: "pointer", padding: "4px", color: "#254D43"}}>
<svg width="38" height="38" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="#254D43"></rect><path d="M7.5 21.5 Q16 8 24.5 21.5" stroke="#A8BFA8" strokeWidth="2.6" fill="none" strokeLinecap="round"></path><circle cx="7.5" cy="21.5" r="2.8" fill="#E9B8A6"></circle><circle cx="24.5" cy="21.5" r="2.8" fill="#FAF9F6"></circle></svg>
<span className="cb-wordmark" style={{fontSize: "23px", fontWeight: "700", letterSpacing: "-.02em"}}>Care<span style={{fontWeight: "500", color: "#3F6E6A"}}>Bridge</span></span>
</button>
{clinicPortal && <span style={{flexShrink: 0, background: "#F3DCD2", color: "#5C2E20", borderRadius: "999px", padding: "4px 10px", fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap"}}>{lang === "es" ? "Equipo de salud" : "Care team"}</span>}
{(wide && showNav) && (<>
<nav aria-label={lang === "es" ? "Principal" : "Main"} style={{display: "flex", gap: "4px", marginLeft: "16px", ...(clinicPortal ? {order: 3, width: "100%", marginLeft: 0} : null)}}>
{(nav).map((n, __i) => (<React.Fragment key={__i}>
<H as="button" aria-current={n.cur} onClick={n.onClick} style={{minHeight: "48px", whiteSpace: "nowrap", padding: "10px 18px", borderRadius: "12px", border: "none", borderBottom: `4px solid ${n.bar}`, background: n.bg, color: n.fg, fontWeight: n.fw, fontSize: "17px", cursor: "pointer"}} hover={{background: "#EAF2EB"}}>{n.label}</H>
</React.Fragment>))}
</nav>
</>)}
<div style={{marginLeft: "auto", display: "flex", alignItems: "center", gap: wide ? "10px" : "6px", flexShrink: 0}}>
{(!clinicPortal && wide && showLanding) && (
<H as="button" onClick={switchPortal} style={{minHeight: "48px", border: "none", background: "transparent", color: "#254D43", borderRadius: "12px", padding: "8px 14px", fontSize: "17px", fontWeight: "700", cursor: "pointer", textDecoration: "underline"}} hover={{background: "#EAF2EB"}}>{lang === "es" ? "Para equipos de salud" : "For care teams"}</H>
)}
{(clinicPortal && wide) && (
<H as="button" onClick={switchPortal} style={{minHeight: "48px", border: "none", background: "transparent", color: "#254D43", borderRadius: "12px", padding: "8px 10px", fontSize: "17px", fontWeight: "700", cursor: "pointer", textDecoration: "underline", whiteSpace: "nowrap"}} hover={{background: "#EAF2EB"}}>{lang === "es" ? "Portal del paciente" : "Patient portal"}</H>
)}
{(!clinicPortal && !needsStart && route.name !== "login") && (
<H as="button" onClick={goAccount} aria-label={signedIn ? `${account.name}: ${lang === "es" ? "mi cuenta" : "my account"}` : undefined} style={{minHeight: "48px", display: "flex", alignItems: "center", gap: "8px", border: "2px solid #254D43", background: signedIn ? "#EAF2EB" : "#254D43", color: signedIn ? "#254D43" : "#FFFFFF", borderRadius: "12px", padding: signedIn ? "4px 14px 4px 4px" : "8px 16px", fontSize: "17px", fontWeight: "700", cursor: "pointer"}} hover={{background: signedIn ? "#DDE9DE" : "#1B3B33"}}>
{signedIn ? <><Avatar profile={account} size={36} />{wide && <span style={{maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{account.firstName}</span>}</> : <span>{lang === "es" ? "Iniciar sesión" : "Sign in"}</span>}
</H>
)}
<H as="button" onClick={openPrefs} aria-haspopup="dialog" style={{minHeight: "48px", display: "flex", alignItems: "center", gap: "8px", border: "2px solid #254D43", background: "#FFFFFF", borderRadius: "12px", padding: "8px 16px", fontSize: "17px", fontWeight: "700", cursor: "pointer", color: "#254D43"}} hover={{background: "#EAF2EB"}}>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"></path></svg>
<span>{t.a11y}</span>
</H>
</div>
</div>
</header>
{showDisclaimer && (<div data-noprint="" role="note" style={{background: "#F7E7E0", borderBottom: "1px solid #EBD3C8", filter: filt}}>
<div style={{maxWidth: "1280px", margin: "0 auto", padding: "12px 24px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap"}}>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7A3E2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flex: "none"}}><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4M12 16h.01"></path></svg>
<p style={{margin: 0, color: "#5C2E20", fontSize: "17px", flex: "1 1 320px"}}>{t.disclaimerBar} <button onClick={() => openInfo("disclaimer")} style={{background: "none", border: "none", padding: 0, color: "#7A3E2B", fontWeight: "600", textDecoration: "underline", cursor: "pointer", fontSize: "17px"}}>{t.disclaimerMore}</button></p>
<H as="button" onClick={() => setPref("disclaimerSeen", true)} style={{background: "#FFFEFB", border: "none", borderRadius: "12px", minHeight: "48px", padding: "9px 18px", fontWeight: "700", cursor: "pointer", color: "#7A3E2B", fontSize: "17px"}} hover={{background: "#FBF3EF"}}>{t.dismiss}</H>
</div>
</div>)}


{(prefsOpen) && (<>
<div data-noprint="" onClick={closePrefs} style={{position: "fixed", inset: "0", zIndex: "60", background: "rgba(39,51,47,.45)"}}></div>
<aside data-noprint="" role="dialog" aria-modal="true" aria-labelledby="prefs-title" style={{position: "fixed", top: "0", right: "0", bottom: "0", left: narrow ? "0" : "auto", width: narrow ? "auto" : "480px", zIndex: "61", background: "#FAF9F6", padding: "24px 24px 40px", overflow: "auto", boxShadow: "-20px 0 60px -20px rgba(37,77,67,.35)", display: "flex", flexDirection: "column", gap: "28px", animation: "cbUp .25s ease"}}>
<div style={{display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px"}}>
<h2 id="prefs-title" style={{margin: "0", fontSize: "28px", color: "#254D43"}}>{t.a11y}</h2>
<button ref={prefsRef} onClick={closePrefs} style={{minHeight: "48px", padding: "8px 18px", borderRadius: "12px", border: "2px solid #254D43", background: "#FFFFFF", cursor: "pointer", fontSize: "17px", fontWeight: "700", color: "#254D43"}}>{lang === "es" ? "Cerrar" : "Close"}</button>
</div>
<fieldset style={{border: "none", padding: "0", margin: "0"}}>
<legend style={{fontWeight: "700", fontSize: "19px", marginBottom: "10px"}}>{lang === "es" ? "Tamaño del texto" : "Text size"}</legend>
<div style={{display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px"}}>
{(sizeOpts).map((o, __i) => (<React.Fragment key={__i}>
<button aria-pressed={o.on} onClick={o.onClick} style={{minHeight: "76px", borderRadius: "14px", border: `3px solid ${o.on ? "#254D43" : "#B9C6B8"}`, background: o.bg, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px"}}><span style={{fontSize: o.fs, fontWeight: "700", lineHeight: "1"}}>Aa</span><span style={{fontSize: "15px", color: "#27332F"}}>{o.label}</span></button>
</React.Fragment>))}
</div>
</fieldset>
<fieldset style={{border: "none", padding: "0", margin: "0"}}>
<legend style={{fontWeight: "700", fontSize: "19px", marginBottom: "10px"}}>{lang === "es" ? "Idioma" : "Language"}</legend>
<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px"}}>
{(langOpts).map((l, __i) => (<React.Fragment key={__i}>
<button aria-pressed={l.on} lang={l.code} onClick={l.onClick} style={{minHeight: "56px", borderRadius: "14px", border: `3px solid ${l.on ? "#254D43" : "#B9C6B8"}`, background: l.bg2, fontWeight: "700", fontSize: "18px", cursor: "pointer"}}>{l.full}</button>
</React.Fragment>))}
</div>
{lang === "es" && <p style={{fontSize: "15px", color: "#3D4A45", margin: "10px 0 0"}}>Los temas de salud vienen de MedlinePlus en español (NLM). Las demás traducciones de CareBridge todavía no han sido revisadas por un traductor médico.</p>}
</fieldset>
<div>
<label htmlFor="prefs-name" style={{display: "block", fontWeight: "700", fontSize: "19px", marginBottom: "8px"}}>{lang === "es" ? "Su nombre" : "Your name"}</label>
<div style={{display: "flex", gap: "8px"}}>
<input id="prefs-name" type="text" maxLength={40} value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveNameDraft()} style={{flex: "1", minWidth: "0", minHeight: "56px", padding: "10px 14px", fontSize: "19px", borderRadius: "12px", border: "2px solid #7F8F88", background: "#FFFFFF"}} />
<button onClick={saveNameDraft} style={{minHeight: "56px", padding: "8px 18px", borderRadius: "12px", border: "none", background: "#254D43", color: "#FFFFFF", fontWeight: "700", fontSize: "17px", cursor: "pointer"}}>{lang === "es" ? "Guardar" : "Save"}</button>
</div>
<p style={{margin: "8px 0 0", fontSize: "15px", color: "#3D4A45"}}>{lang === "es" ? "Se guarda solo en este teléfono o computadora." : "Saved only on this phone or computer."}</p>
</div>
<div style={{display: "flex", flexDirection: "column", gap: "8px"}}>
{(toggles).map((g, __i) => (<React.Fragment key={__i}>
<div style={{display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "14px 16px", background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "16px"}}>
<span><span style={{display: "block", fontWeight: "700", fontSize: "18px"}}>{g.label}</span><span style={{display: "block", fontSize: "15px", color: "#3D4A45"}}>{g.desc}</span></span>
<button role="switch" aria-checked={g.on} aria-label={g.label} onClick={g.onClick} style={{flex: "none", width: "60px", height: "36px", borderRadius: "999px", border: "2px solid #254D43", background: g.on ? "#254D43" : "#FFFFFF", cursor: "pointer", position: "relative", transition: "background .2s"}}><span style={{position: "absolute", top: "3px", left: g.on ? "27px" : "3px", width: "26px", height: "26px", borderRadius: "50%", background: g.on ? "#FFFFFF" : "#254D43", transition: "left .2s"}}></span></button>
</div>
</React.Fragment>))}
</div>
<p style={{margin: "0", fontSize: "15px", color: "#3D4A45"}}>{lang === "es" ? "Los cambios se aplican enseguida y se guardan en este navegador." : "Changes apply right away and are remembered in this browser."} <button onClick={goAccount} style={{background: "none", border: "none", padding: "0", color: "#254D43", textDecoration: "underline", cursor: "pointer", fontSize: "15px"}}>{signedIn ? (lang === "es" ? "Cuenta de Google" : "Google account") : (lang === "es" ? "Iniciar sesión con Google (opcional)" : "Sign in with Google (optional)")}</button></p>
</aside>
</>)}

{(hasInfo) && (<>
<div data-noprint="" onClick={closeInfo} style={{position: "fixed", inset: "0", zIndex: "70", background: "rgba(39,51,47,.35)", display: "grid", placeItems: "center", padding: "20px"}}>
<div role="dialog" aria-modal="true" aria-labelledby="info-title" onClick={stop} style={{maxWidth: "560px", width: "100%", background: "#FAF9F6", borderRadius: "24px", padding: "32px", boxShadow: "0 30px 80px -20px rgba(37,77,67,.4)", animation: "cbUp .25s ease"}}>
<div style={{fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#3F6E6A"}}>CareBridge</div>
<h2 id="info-title" style={{margin: "8px 0 14px", fontSize: "28px", letterSpacing: "-.02em", color: "#254D43"}}>{info.title}</h2>
<p style={{margin: "0", color: "#27332F", textWrap: "pretty"}}>{info.body}</p>
<button ref={infoRef} onClick={closeInfo} style={{marginTop: "24px", background: "#254D43", color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "12px 22px", fontWeight: "600", cursor: "pointer"}}>Close</button>
</div>
</div>
</>)}

<div data-noprint="" role="status" aria-live="polite" style={{position: "fixed", left: "50%", bottom: toastBottom, transform: "translateX(-50%)", zIndex: "80", pointerEvents: "none"}}>
{(hasToast) && (<><div style={{display: "flex", alignItems: "center", gap: "10px", background: "#254D43", color: "#FAF9F6", padding: "13px 20px", borderRadius: "999px", boxShadow: "0 14px 40px -12px rgba(37,77,67,.6)", fontWeight: "500", fontSize: "15px", animation: "cbUp .25s ease", whiteSpace: "nowrap"}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8BFA8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>{toast}</div></>)}
</div>

<div id="main" style={{filter: filt}}>
{page}
</div>

<footer data-noprint="" style={{background: "#EAF2EB", borderTop: "2px solid #DDE4DB", padding: `36px 20px ${footPad}`, filter: filt}}>
<div style={{maxWidth: "1180px", margin: "0 auto", display: "flex", flexWrap: "wrap", gap: "20px", justifyContent: "space-between", alignItems: "flex-start"}}>
<p style={{margin: "0", maxWidth: "460px", fontSize: "16px", color: "#2F3B37"}}><strong style={{color: "#254D43"}}>CareBridge</strong> · {lang === "es" ? "La salud explicada a su manera. No es consejo médico. En una emergencia, llame al 911." : "Healthcare explained your way. Not medical advice. In an emergency, call 911."}</p>
<nav aria-label={lang === "es" ? "Pie de página" : "Footer"} style={{display: "flex", flexWrap: "wrap", gap: "6px"}}>
{(footLinks).map((f, __i) => (<React.Fragment key={__i}><H as="button" onClick={f.onClick} style={{minHeight: "44px", background: "none", border: "none", padding: "8px 12px", fontWeight: "600", color: "#254D43", textDecoration: "underline", cursor: "pointer", borderRadius: "10px", fontSize: "16px"}} hover={{background: "#DCE8DC"}}>{f.label}</H></React.Fragment>))}
</nav>
</div>
</footer>

{(narrow && showNav) && (<>
<nav data-noprint="" aria-label={lang === "es" ? "Principal" : "Main"} style={{position: "fixed", left: "0", right: "0", bottom: "0", zIndex: "45", background: "#FAF9F6", borderTop: "2px solid #DDE4DB", display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", padding: "4px calc(4px + env(safe-area-inset-right)) calc(4px + env(safe-area-inset-bottom)) calc(4px + env(safe-area-inset-left))"}}>
{(nav).map((n, __i) => (<React.Fragment key={__i}>
<button aria-current={n.cur} onClick={n.onClick} style={{minHeight: "64px", border: "none", borderRadius: "12px", background: n.cur ? "#EAF2EB" : "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px", color: n.fg, fontSize: "14px", fontWeight: n.fw, lineHeight: "1.1"}}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={n.icon}></path></svg>{n.label}</button>
</React.Fragment>))}
</nav>
</>)}
</div>
  );
}
