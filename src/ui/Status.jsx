import { H } from "./H.jsx";

/** Loading placeholder in the template's card style. */
export function Loading({ label = "Loading…", height = "180px", lines = 3 }) {
  return (
    <div role="status" aria-live="polite" style={{ background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "24px", padding: "24px", minHeight: height, display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ position: "absolute", left: "-9999px" }}>{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} aria-hidden="true" style={{ height: i === 0 ? "22px" : "14px", width: i === 0 ? "45%" : `${90 - i * 12}%`, borderRadius: "8px", background: "#EEF2EC", animation: "cbPulse 1.4s ease-in-out infinite" }}></span>
      ))}
    </div>
  );
}

/** Error card with retry and an external fallback link. */
export function ErrorCard({ title = "We couldn’t load this right now.", message, onRetry, fallbackHref, fallbackLabel = "Open MedlinePlus instead ↗" }) {
  return (
    <div role="alert" style={{ background: "#F7E7E0", borderRadius: "24px", padding: "28px", display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start" }}>
      <p style={{ margin: 0, fontSize: "19px", fontWeight: "600", color: "#5C2E20" }}>{title}</p>
      {message && <p style={{ margin: 0, color: "#5C2E20" }}>{message}</p>}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" }}>
        {onRetry && (
          <H as="button" onClick={onRetry} style={{ background: "#254D43", color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "11px 18px", fontWeight: "600", cursor: "pointer" }} hover={{ background: "#1B3B33" }}>
            Try again
          </H>
        )}
        {fallbackHref && (
          <a href={fallbackHref} target="_blank" rel="noopener noreferrer" style={{ alignSelf: "center", fontWeight: "600" }}>
            {fallbackLabel}
          </a>
        )}
      </div>
    </div>
  );
}

export function SourceLine({ org, url, title, retrievedAt, lang = "en", offline = false }) {
  const date = retrievedAt ? new Date(retrievedAt).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "short", day: "numeric", ...(offline ? { timeZone: "UTC" } : {}) }) : null;
  return (
    <p style={{ margin: 0, fontSize: "13.5px", color: "#55635E", display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
      <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "11.5px", letterSpacing: ".05em", color: "#3F6E6A" }}>{lang === "es" ? "FUENTE" : "SOURCE"}</span>
      <a href={url} target="_blank" rel="noopener noreferrer">
        {title ? `${title} · ${org}` : org} ↗
      </a>
      {date && <span>· {offline ? (lang === "es" ? "copia guardada del" : "saved copy from") : lang === "es" ? "consultado" : "retrieved"} {date}</span>}
    </p>
  );
}

/** Shown when content comes from CareBridge's saved copy of MedlinePlus. */
export function OfflineNote({ retrievedAt, lang = "en", style }) {
  const date = retrievedAt ? new Date(retrievedAt).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "";
  return (
    <p role="note" style={{ margin: 0, display: "flex", gap: "10px", alignItems: "flex-start", background: "#EFE9D8", color: "#4A3F1E", borderRadius: "16px", padding: "12px 16px", fontSize: "14.5px", ...style }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><path d="M12 8v4l3 2"></path><circle cx="12" cy="12" r="10"></circle></svg>
      <span>
        {lang === "es"
          ? `No se pudo conectar con MedlinePlus en vivo, así que CareBridge muestra su copia guardada de MedlinePlus del ${date}. El texto es el mismo que publicó la Biblioteca Nacional de Medicina ese día.`
          : `Live MedlinePlus couldn’t be reached, so CareBridge is showing its saved copy of MedlinePlus from ${date}. The text is exactly what the National Library of Medicine published that day.`}
      </span>
    </p>
  );
}

/** Says where Spanish text comes from and whether CareBridge's own wording has been reviewed. */
export function LanguageReview({ review, style }) {
  return (
    <p role="note" style={{ margin: 0, fontSize: "13.5px", color: "#3D4A45", background: "#F4F7F2", borderRadius: "14px", padding: "10px 14px", ...style }}>
      <strong style={{ color: "#254D43" }}>Revisión del idioma · </strong>
      El contenido de salud viene tal cual de MedlinePlus en español (Biblioteca Nacional de Medicina).{" "}
      {review
        ? `El texto propio de CareBridge fue revisado por ${review.reviewer} el ${review.date}.`
        : "El texto propio de CareBridge (botones, notas y preguntas sugeridas) todavía no ha sido revisado por un traductor médico calificado."}
    </p>
  );
}
