import React, { useEffect, useMemo, useState } from "react";
import { H } from "../ui/H.jsx";
import { navigate } from "../lib/router.js";
import { DEMO_CLINIC, MIN_GROUP, SAMPLE_PERIOD, SAMPLE_PRE, SAMPLE_QUESTION_THEMES, SAMPLE_TB, SAMPLE_TILES, SAMPLE_TOPICS } from "../content/clinicDemo.js";
import { encodePayload } from "../lib/share.js";
import { REVIEW_AREAS, reviewStatus } from "../content/review.js";

const GREEN = "#254D43";
const card = { background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "26px", padding: "clamp(20px,3.5vw,32px)" };
const mono = { fontFamily: "'DM Mono',monospace", fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#3F6E6A" };

export function inviteUrl(base) {
  const clean = (base || "").trim().replace(/#.*$/, "").replace(/\/+$/, "");
  return `${clean}/#/welcome?clinic=${DEMO_CLINIC.id}`;
}

function SampleBadge({ es }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#EFE9D8", color: "#4A3F1E", borderRadius: "999px", padding: "4px 10px", fontSize: "12px", fontWeight: 700, letterSpacing: ".04em" }}>
      {es ? "DATOS DE MUESTRA · FICTICIOS" : "SAMPLE DATA · FICTIONAL"}
    </span>
  );
}

/** Single-series horizontal bars (one hue, direct value labels, table-equivalent list semantics). */
function Bars({ rows, lang, label }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul aria-label={label} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
      {rows.map((r) => (
        <li key={r.en} title={`${r[lang] || r.en}: ${r.value}`} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 40px", gap: "4px 10px", alignItems: "center" }}>
          <span style={{ fontSize: "14.5px", gridColumn: "1 / -1" }}>{r[lang] || r.en}</span>
          <span aria-hidden="true" style={{ height: "12px", background: "#EEF2EC", borderRadius: "4px", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${(r.value / max) * 100}%`, background: GREEN, borderRadius: "0 4px 4px 0" }}></span>
          </span>
          <span style={{ fontSize: "14px", fontWeight: 600, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{r.value}</span>
        </li>
      ))}
      <li style={{ fontSize: "13px", color: "#55635E" }}>
        {lang === "es" ? `Otros temas: menos de ${MIN_GROUP} cada uno (ocultos)` : `Other topics: fewer than ${MIN_GROUP} each (hidden)`}
      </li>
    </ul>
  );
}

// The live site. The QR code points here when the app runs on localhost,
// so a phone can always open it.
export const LIVE_SITE_URL = "https://carebrdge.netlify.app/";

function defaultBase() {
  const here = `${window.location.origin}${window.location.pathname}`;
  return /localhost|127\.0\.0\.1/.test(here) ? LIVE_SITE_URL : here;
}

export default function Clinic({ ctx }) {
  const { lang, toast } = ctx;
  const es = lang === "es";
  const [base, setBase] = useState(defaultBase);
  const [qr, setQr] = useState({ status: "loading" });
  const [busy, setBusy] = useState(false);
  const url = useMemo(() => inviteUrl(base), [base]);
  const isLocal = /localhost|127\.0\.0\.1/.test(base);

  useEffect(() => {
    let cancelled = false;
    setQr((q) => ({ ...q, status: "loading" }));
    import("qrcode")
      .then((QR) => QR.toDataURL(url, { margin: 1, width: 480, errorCorrectionLevel: "M", color: { dark: "#1B3B33", light: "#FFFFFF" } }))
      .then((src) => !cancelled && setQr({ status: "done", src }))
      .catch(() => !cancelled && setQr({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast(es ? "Enlace copiado" : "Link copied");
    } catch {
      toast(es ? "No se pudo copiar. Seleccione el enlace y cópielo." : "Couldn’t copy. Select the link and copy it.");
    }
  };

  const flyer = async () => {
    if (qr.status !== "done" || busy) return;
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "letter" });
      const W = doc.internal.pageSize.getWidth();
      doc.setFillColor(37, 77, 67);
      doc.rect(0, 0, W, 120, "F");
      doc.setTextColor(250, 249, 246);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(30);
      doc.text("CareBridge", W / 2, 62, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(14);
      doc.text(es ? "La salud explicada a su manera" : "Healthcare explained your way", W / 2, 90, { align: "center" });
      doc.setTextColor(39, 51, 47);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text(es ? "Prepárese para su próxima cita" : "Get ready for your next appointment", W / 2, 175, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(13);
      const lines = doc.splitTextToSize(
        es
          ? "Escanee el código con la cámara de su teléfono para leer información de MedlinePlus en palabras sencillas, en inglés o español, y preparar sus preguntas. Gratis para pacientes. La clínica solo ve lo que usted decida enviarle."
          : "Scan with your phone camera to read MedlinePlus health information in plain words, in English or Spanish, and prepare your questions. Free for patients. Your clinic sees only what you choose to send.",
        420,
      );
      doc.text(lines, W / 2, 205, { align: "center" });
      doc.addImage(qr.src, "PNG", W / 2 - 120, 265, 240, 240);
      doc.setFontSize(10);
      doc.setTextColor(85, 99, 94);
      doc.text(doc.splitTextToSize(url, 460), W / 2, 525, { align: "center" });
      doc.setFontSize(12);
      doc.setTextColor(39, 51, 47);
      doc.text(`${DEMO_CLINIC.name} (${DEMO_CLINIC.note[lang]})`, W / 2, 580, { align: "center" });
      doc.setFontSize(9);
      doc.setTextColor(85, 99, 94);
      doc.text(
        doc.splitTextToSize(
          es
            ? "CareBridge es un prototipo educativo. No diagnostica y no reemplaza el consejo de su equipo de salud. En una emergencia, llame al 911."
            : "CareBridge is an educational prototype. It does not diagnose and does not replace advice from your care team. In an emergency, call 911.",
          460,
        ),
        W / 2,
        730,
        { align: "center" },
      );
      doc.save(`carebridge-clinic-flyer-${DEMO_CLINIC.id}.pdf`);
      toast(es ? "Volante descargado" : "Flyer downloaded");
    } catch {
      toast(es ? "No se pudo crear el volante." : "Couldn’t create the flyer.");
    } finally {
      setBusy(false);
    }
  };

  const btn = { background: GREEN, color: "#FAF9F6", border: "none", borderRadius: "999px", padding: "12px 20px", fontWeight: "600", cursor: "pointer" };
  const outline = { background: "transparent", color: GREEN, border: "1.5px solid #A8BFA8", borderRadius: "999px", padding: "11px 18px", fontWeight: "600", cursor: "pointer" };

  return (
    <main style={{ maxWidth: "1180px", margin: "0 auto", padding: "40px 24px 110px", animation: "cbUp .35s ease" }}>
      <div style={mono}>{es ? "Para clínicas · Demostración" : "For clinics · Demonstration"}</div>
      <h1 style={{ margin: "10px 0 0", fontSize: "clamp(34px,4.4vw,56px)", lineHeight: "1.03", letterSpacing: "-.04em", fontWeight: "600", color: GREEN }}>
        {es ? "Comparta CareBridge con sus pacientes." : "Share CareBridge with your patients."}
      </h1>
      <p style={{ margin: "12px 0 0", fontSize: "19px", color: "#3D4A45", maxWidth: "760px" }}>
        {es
          ? "Gratis para pacientes. Las clínicas participantes reciben un código QR para su sala de espera y un resumen solo con cifras agregadas, nunca datos de pacientes individuales."
          : "Free for patients. Participating practices get a QR code for their waiting room and an aggregate-only summary, never individual patient data."}
      </p>
      <div role="note" style={{ marginTop: "20px", background: "#EFE9D8", color: "#4A3F1E", borderRadius: "18px", padding: "14px 18px", fontSize: "15px", maxWidth: "900px" }}>
        {es
          ? `Esta página es una demostración. "${DEMO_CLINIC.name}" es una clínica ficticia y todas las cifras son de muestra. CareBridge no recopila datos de uso hoy.`
          : `This page is a demonstration. "${DEMO_CLINIC.name}" is a fictional clinic and every number is sample data. CareBridge does not collect usage data today.`}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "22px", marginTop: "28px", alignItems: "start" }}>
        <section aria-labelledby="qr-h" style={card}>
          <div style={mono}>{es ? "Paso 1 · Código para la sala de espera" : "Step 1 · Waiting-room code"}</div>
          <h2 id="qr-h" style={{ margin: "8px 0 0", fontSize: "26px", letterSpacing: "-.02em", fontWeight: 600 }}>{DEMO_CLINIC.name}</h2>
          <p style={{ margin: "2px 0 0", color: "#55635E", fontSize: "14.5px" }}>{DEMO_CLINIC.note[lang]}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "center", marginTop: "18px" }}>
            <div style={{ width: "200px", height: "200px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E2E8E0", display: "grid", placeItems: "center", flex: "none" }}>
              {qr.status === "done" && <img src={qr.src} width="184" height="184" alt={es ? `Código QR que abre ${url}` : `QR code that opens ${url}`} />}
              {qr.status === "loading" && <span role="status" style={{ color: "#55635E", fontSize: "14px" }}>{es ? "Creando código…" : "Creating code…"}</span>}
              {qr.status === "error" && <span role="alert" style={{ color: "#8A3A22", fontSize: "14px", padding: "12px", textAlign: "center" }}>{es ? "No se pudo crear el código QR." : "Couldn’t create the QR code."}</span>}
            </div>
            <div style={{ flex: "1 1 200px", minWidth: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
              <p style={{ margin: 0, fontSize: "15px" }}>{es ? "Los pacientes lo escanean y llegan a CareBridge para prepararse para su cita." : "Patients scan it and land on CareBridge to get ready for their appointment."}</p>
              <code style={{ fontSize: "12.5px", background: "#F4F7F2", borderRadius: "10px", padding: "8px 10px", overflowWrap: "anywhere" }}>{url}</code>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <H as="button" onClick={flyer} disabled={qr.status !== "done" || busy} style={{ ...btn, opacity: qr.status !== "done" || busy ? 0.6 : 1 }} hover={{ background: "#1B3B33" }}>{busy ? (es ? "Creando…" : "Creating…") : es ? "Descargar volante (PDF)" : "Download flyer (PDF)"}</H>
                <H as="button" onClick={copy} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Copiar enlace" : "Copy link"}</H>
                <H as="button" onClick={() => navigate("/welcome", { clinic: DEMO_CLINIC.id })} style={outline} hover={{ background: "#EAF2EB" }}>{es ? "Ver lo que ve el paciente" : "Preview patient view"}</H>
              </div>
            </div>
          </div>
          <div style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "6px" }}>
            <label htmlFor="qr-base" style={{ fontWeight: 600, fontSize: "14.5px" }}>{es ? "Dirección de la app" : "App address"}</label>
            <input id="qr-base" type="url" value={base} onChange={(e) => setBase(e.target.value)} style={{ padding: "11px 14px", borderRadius: "12px", border: "1.5px solid #D5DED3", font: "inherit", fontSize: "15px", background: "#FFFEFB" }} />
            {isLocal && (
              <p style={{ margin: 0, fontSize: "13.5px", color: "#7A3E2B" }}>
                {es ? "Esta dirección es local, así que un teléfono no podrá abrirla. Para la presentación, use la dirección en línea: https://carebrdge.netlify.app/" : "This address is local, so a phone can’t open it. For the presentation, use the live address: https://carebrdge.netlify.app/"}
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="dash-h" style={card}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
            <div style={mono}>{es ? "Paso 2 · Resumen para la clínica" : "Step 2 · Practice summary"}</div>
            <SampleBadge es={es} />
          </div>
          <h2 id="dash-h" style={{ margin: "8px 0 0", fontSize: "26px", letterSpacing: "-.02em", fontWeight: 600 }}>{DEMO_CLINIC.short}</h2>
          <p style={{ margin: "2px 0 0", color: "#55635E", fontSize: "14.5px" }}>{SAMPLE_PERIOD[lang]} · {es ? "solo cifras agregadas" : "aggregate counts only"}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "10px", marginTop: "18px" }}>
            {SAMPLE_TILES.map((t) => (
              <div key={t.id} style={{ background: "#F4F7F2", borderRadius: "16px", padding: "14px 16px" }}>
                <div style={{ fontSize: "30px", fontWeight: 700, color: GREEN, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{t.value}</div>
                <div style={{ fontSize: "14px", color: "#3D4A45" }}>{t[lang]}</div>
              </div>
            ))}
          </div>
          <h3 style={{ margin: "24px 0 12px", fontSize: "17px" }}>{es ? "Temas más abiertos" : "Most-opened topics"}</h3>
          <Bars rows={SAMPLE_TOPICS} lang={lang} label={es ? "Temas más abiertos, cifras de muestra" : "Most-opened topics, sample counts"} />
          <h3 style={{ margin: "24px 0 12px", fontSize: "17px" }}>{es ? "Temas de las preguntas preparadas" : "Themes of prepared questions"}</h3>
          <Bars rows={SAMPLE_QUESTION_THEMES} lang={lang} label={es ? "Temas de preguntas, cifras de muestra" : "Question themes, sample counts"} />
        </section>
      </div>

      <section aria-labelledby="loop-h" style={{ ...card, marginTop: "22px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
          <div style={mono}>{es ? "Paso 3 · Antes y después de cada cita" : "Step 3 · Before and after each visit"}</div>
          <SampleBadge es={es} />
        </div>
        <h2 id="loop-h" style={{ margin: "8px 0 0", fontSize: "26px", letterSpacing: "-.02em", fontWeight: 600 }}>{es ? "El ciclo de la cita" : "The visit loop"}</h2>
        <ol style={{ margin: "12px 0 0", paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "16px", maxWidth: "860px" }}>
          <li>{es ? "Antes: el paciente decide enviarle sus preguntas principales, su motivo y si quiere intérprete. Usted las lee antes de entrar." : "Before: the patient chooses to send you their top questions, their reason for the visit and whether they want an interpreter. You read them before walking in."}</li>
          <li>{es ? "Después: usted envía un resumen en palabras sencillas, escrito en el idioma del paciente." : "After: you send a plain-language recap, written in the patient’s language."}</li>
          <li>{es ? "En casa: el paciente lo explica con sus palabras. Si no está seguro de algo, se lo puede avisar." : "At home: the patient explains it back in their own words. Where they’re unsure, they can let you know."}</li>
        </ol>
        <p style={{ margin: "10px 0 0", fontSize: "14.5px", color: "#3D4A45", maxWidth: "860px" }}>
          {es ? "No hay servidor en medio: la información va dentro de un enlace o código QR que la persona decide compartir. Los ejemplos usan pacientes ficticios." : "There’s no server in between: the information travels inside a link or QR code that the person chooses to share. The examples use fictional patients."}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "16px" }}>
          <H as="button" onClick={() => navigate("/clinic/view", { d: encodePayload(SAMPLE_PRE) })} style={{ ...btn, minHeight: "48px" }} hover={{ background: "#1B3B33" }}>{es ? "Ver preguntas de muestra antes de la cita" : "See sample questions before a visit"}</H>
          <H as="button" onClick={() => navigate("/clinic/view", { d: encodePayload(SAMPLE_TB) })} style={{ ...outline, minHeight: "48px" }} hover={{ background: "#EAF2EB" }}>{es ? "Ver una explicación de muestra después de la cita" : "See a sample teach-back after a visit"}</H>
        </div>
      </section>

      <section aria-labelledby="lang-h" style={{ ...card, marginTop: "22px" }}>
        <div style={mono}>{es ? "Acceso al idioma" : "Language access"}</div>
        <h2 id="lang-h" style={{ margin: "8px 0 0", fontSize: "24px", letterSpacing: "-.02em", fontWeight: 600 }}>{es ? "Estado de revisión del español" : "Spanish review status"}</h2>
        <p style={{ margin: "6px 0 12px", fontSize: "15px", color: "#3D4A45", maxWidth: "860px" }}>
          {es ? "CareBridge no usa traducción automática para información de salud. Cada parte muestra quién la revisó, o que la revisión está pendiente." : "CareBridge doesn’t use machine translation for health information. Each part shows who reviewed it, or that review is still pending."}
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
          {REVIEW_AREAS.map((a) => {
            const r = a.source === "nlm" ? null : reviewStatus(a.id);
            const label = a.source === "nlm" ? (es ? "Publicado por la Biblioteca Nacional de Medicina" : "Published by the National Library of Medicine") : r ? `${es ? "Revisado por" : "Reviewed by"} ${r.reviewer} · ${r.date}` : es ? "Revisión pendiente por un traductor médico" : "Pending review by a medical translator";
            const ok = a.source === "nlm" || Boolean(r);
            return (
              <li key={a.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "6px 12px", alignItems: "center", background: "#F4F7F2", borderRadius: "14px", padding: "12px 14px" }}>
                <span style={{ fontSize: "15.5px", fontWeight: 600 }}>{a[lang] || a.en}</span>
                <span style={{ fontSize: "13.5px", fontWeight: 700, borderRadius: "999px", padding: "4px 10px", background: ok ? "#EAF2EB" : "#EFE9D8", color: ok ? GREEN : "#4A3F1E" }}>{label}</span>
              </li>
            );
          })}
        </ul>
        <p style={{ margin: "10px 0 0", fontSize: "14px", color: "#3D4A45" }}>
          {es ? "Los resúmenes que escribe la clínica muestran en qué idioma se escribieron. Si no es el idioma del paciente, la app le pide que solicite una copia o un intérprete." : "Recaps a clinic writes show which language they were written in. If it isn’t the patient’s language, the app tells them to ask for a copy or an interpreter."}
        </p>
      </section>

      <section aria-labelledby="priv-h" style={{ ...card, marginTop: "22px", background: "#EAF2EB", border: "none" }}>
        <h2 id="priv-h" style={{ margin: 0, fontSize: "22px", fontWeight: 600 }}>{es ? "Lo que una clínica nunca vería" : "What a practice would never see"}</h2>
        <ul style={{ margin: "12px 0 0", paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
          <li>{es ? "Nombres, fechas de cita o cualquier dato que identifique a un paciente." : "Names, appointment dates or anything that identifies a patient."}</li>
          <li>{es ? "Lo que los pacientes escriben, a menos que ellos mismos decidan enviárselo (paso 3)." : "Anything patients type, unless they choose to send it to you themselves (Step 3)."}</li>
          <li>{es ? `Grupos de menos de ${MIN_GROUP} personas (se ocultan).` : `Groups smaller than ${MIN_GROUP} people (hidden).`}</li>
        </ul>
        <p style={{ margin: "12px 0 0", fontSize: "14.5px", color: "#3D4A45" }}>
          {es
            ? "Hoy todo lo que escribe un paciente se queda en su propio navegador, salvo lo que decida compartir con un enlace. Este resumen muestra el diseño propuesto; aún no está conectado a datos reales."
            : "Today everything a patient types stays in their own browser, except what they choose to share with a link. This summary shows the proposed design; it isn’t connected to real data yet."}
        </p>
      </section>
    </main>
  );
}
