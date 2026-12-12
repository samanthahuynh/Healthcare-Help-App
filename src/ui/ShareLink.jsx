import React, { useEffect, useState } from "react";
import { H } from "./H.jsx";

const GREEN = "#254D43";
export const solidBtn = { minHeight: "56px", background: GREEN, color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "12px 22px", fontWeight: 700, fontSize: "18px", cursor: "pointer" };
export const lineBtn = { minHeight: "56px", background: "#FFFFFF", color: GREEN, border: `2px solid ${GREEN}`, borderRadius: "14px", padding: "10px 20px", fontWeight: 700, fontSize: "18px", cursor: "pointer" };

/**
 * Hands a share link to the person: copy it, put it in an email they address
 * themselves, or show a QR code. CareBridge never sends anything on its own.
 */
export default function ShareLink({ url, lang, toast, subject, intro, who }) {
  const es = lang === "es";
  const [qr, setQr] = useState(null);
  const [showQr, setShowQr] = useState(false);
  const isLocal = /localhost|127\.0\.0\.1/.test(url);

  useEffect(() => {
    if (!showQr) return undefined;
    let cancelled = false;
    import("qrcode")
      .then((QR) => QR.toDataURL(url, { margin: 1, width: 560, errorCorrectionLevel: "L", color: { dark: "#1B3B33", light: "#FFFFFF" } }))
      .then((src) => !cancelled && setQr({ src }))
      .catch(() => !cancelled && setQr({ error: true }));
    return () => {
      cancelled = true;
    };
  }, [showQr, url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast(es ? "Enlace copiado" : "Link copied");
    } catch {
      toast(es ? "No se pudo copiar. Mantenga presionado el enlace para copiarlo." : "Couldn’t copy. Press and hold the link to copy it.");
    }
  };
  const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${intro}\n\n${url}`)}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        <H as="button" onClick={copy} style={solidBtn} hover={{ background: "#1B3B33" }}>{es ? "Copiar el enlace" : "Copy the link"}</H>
        <H as="a" href={mailto} style={{ ...lineBtn, display: "inline-flex", alignItems: "center", textDecoration: "none" }} hover={{ background: "#EAF2EB" }}>{es ? "Ponerlo en un correo" : "Put it in an email"}</H>
        <H as="button" onClick={() => setShowQr((v) => !v)} aria-expanded={showQr} style={lineBtn} hover={{ background: "#EAF2EB" }}>{showQr ? (es ? "Ocultar el código QR" : "Hide the QR code") : es ? "Mostrar un código QR" : "Show a QR code"}</H>
      </div>
      {showQr && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center", background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "18px", padding: "16px" }}>
          <div style={{ width: "260px", height: "260px", display: "grid", placeItems: "center", flex: "none" }}>
            {qr?.src && <img src={qr.src} width="260" height="260" alt={es ? "Código QR con el enlace" : "QR code with the link"} />}
            {!qr && <span role="status">{es ? "Creando código…" : "Creating code…"}</span>}
            {qr?.error && <span role="alert" style={{ color: "#8A3A22" }}>{es ? "El enlace es muy largo para un código QR. Copie el enlace en su lugar." : "This link is too long for a QR code. Copy the link instead."}</span>}
          </div>
          <p style={{ margin: 0, flex: "1 1 220px", fontSize: "17px" }}>{who}</p>
        </div>
      )}
      <details>
        <summary style={{ cursor: "pointer", minHeight: "48px", display: "flex", alignItems: "center", fontSize: "17px", fontWeight: 600, color: GREEN }}>{es ? "Ver el enlace completo" : "See the full link"}</summary>
        <code style={{ display: "block", fontSize: "13px", background: "#F4F7F2", borderRadius: "10px", padding: "10px 12px", overflowWrap: "anywhere" }}>{url}</code>
      </details>
      {isLocal && (
        <p role="note" style={{ margin: 0, fontSize: "15px", color: "#7A3E2B" }}>
          {es ? "Esta es una dirección local de prueba, así que solo funciona en esta computadora." : "This is a local test address, so the link only works on this computer."}
        </p>
      )}
    </div>
  );
}

/** Plain statement of what sharing means, shown next to every share step. */
export function SharePrivacy({ lang, style }) {
  const es = lang === "es";
  return (
    <p role="note" style={{ margin: 0, display: "flex", gap: "10px", alignItems: "flex-start", background: "#EFE9D8", color: "#4A3F1E", borderRadius: "16px", padding: "14px 16px", fontSize: "16px", ...style }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "3px" }}><rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>
      <span>
        {es
          ? "CareBridge no envía esto por usted y no guarda una copia. Lo que ve arriba va dentro del enlace. Cualquier persona que tenga el enlace puede leerlo, así que envíelo solo a su clínica, por ejemplo por el portal del paciente."
          : "CareBridge doesn’t send this for you and keeps no copy. What you see above travels inside the link. Anyone who has the link can read it, so send it only to your clinic, for example through your patient portal."}
      </span>
    </p>
  );
}
