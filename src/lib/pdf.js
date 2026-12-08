// Builds the appointment preparation sheet as a real, text-based PDF file
// (selectable text, US Letter, page numbers) entirely in the browser.
// Nothing is uploaded: the file is generated and downloaded on the device.
import { formatDate, formatMonth, formatTime, orderedQuestions, CONCERN_PROMPTS, CONCERN_PROMPTS_ES } from "./visit.js";

const C = {
  ink: [39, 51, 47],
  green: [37, 77, 67],
  muted: [85, 99, 94],
  line: [221, 228, 219],
  soft: [234, 242, 235],
  rose: [251, 243, 239],
  roseInk: [138, 58, 34],
};

const L = {
  en: {
    title: "Appointment preparation sheet",
    prepared: "Prepared",
    demo: "Demo patient (fictional data)",
    details: "Appointment details",
    date: "Date",
    time: "Time",
    type: "Type",
    specialty: "Specialty",
    clinician: "Clinician",
    reason: "Reason for visit",
    topic: "Topic I read about",
    concerns: "My concerns, in my words",
    timeline: "Symptom notes",
    history: "My history (in my words)",
    questions: "My questions",
    priorityNote: "Priority questions are listed first.",
    priority: "PRIORITY",
    notes: "Notes during my visit",
    none: "Not added.",
    diagnosis: "Diagnosis",
    test: "Test",
    footer:
      "Prepared by the patient with CareBridge. Patient-entered notes for discussion only. Not a medical record and not medical advice. In an emergency, call 911.",
    page: (n, t) => `Page ${n} of ${t}`,
    file: "carebridge-visit-sheet",
  },
  es: {
    title: "Hoja de preparación para la cita",
    prepared: "Preparada",
    demo: "Paciente de demostración (datos ficticios)",
    details: "Datos de la cita",
    date: "Fecha",
    time: "Hora",
    type: "Tipo",
    specialty: "Especialidad",
    clinician: "Profesional",
    reason: "Motivo de la cita",
    topic: "Tema que leí",
    concerns: "Mis inquietudes, en mis palabras",
    timeline: "Notas de síntomas",
    history: "Mis antecedentes (en mis palabras)",
    questions: "Mis preguntas",
    priorityNote: "Las preguntas prioritarias aparecen primero.",
    priority: "PRIORIDAD",
    notes: "Notas durante mi cita",
    none: "No se agregó.",
    diagnosis: "Diagnóstico",
    test: "Prueba",
    footer:
      "Preparada por el paciente con CareBridge. Notas escritas por el paciente solo para conversar. No es un expediente médico ni consejo médico. En una emergencia, llame al 911.",
    page: (n, t) => `Página ${n} de ${t}`,
    file: "carebridge-hoja-de-cita",
  },
};

/** Replace characters the built-in PDF fonts can't draw. */
const safe = (s = "") => String(s).replace(/[★☆]/g, "*").replace(/→/g, "->").replace(/[^\n -ÿ–—‘’“”…•]/g, "");

export async function buildVisitPdf({ appointment, questions, history = [], lang = "en", demo = false, optionLabel = (v) => v }) {
  const { jsPDF } = await import("jspdf");
  const t = L[lang] || L.en;
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 54;
  const CW = W - M * 2;
  const FOOT = 64;
  let y = M;

  const color = (c) => doc.setTextColor(...c);
  const font = (style = "normal", size = 11) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
  };
  const ensure = (h) => {
    if (y + h > H - FOOT) {
      doc.addPage();
      y = M;
    }
  };
  const para = (text, { size = 11, style = "normal", c = C.ink, indent = 0, gap = 4, lh = 1.35 } = {}) => {
    font(style, size);
    color(c);
    const lines = doc.splitTextToSize(safe(text), CW - indent);
    const step = size * lh;
    for (const line of lines) {
      ensure(step);
      doc.text(line, M + indent, y + size);
      y += step;
    }
    y += gap;
  };
  const heading = (text) => {
    ensure(40);
    y += 10;
    font("bold", 13);
    color(C.green);
    doc.text(safe(text), M, y + 13);
    y += 19;
    doc.setDrawColor(...C.line);
    doc.setLineWidth(1);
    doc.line(M, y, W - M, y);
    y += 10;
  };

  // Header band
  doc.setFillColor(...C.green);
  doc.rect(0, 0, W, 78, "F");
  font("bold", 20);
  color([250, 249, 246]);
  doc.text("CareBridge", M, 40);
  font("normal", 10.5);
  color([168, 191, 168]);
  doc.text(lang === "es" ? "La salud explicada a su manera" : "Healthcare explained your way", M, 58);
  font("bold", 13);
  color([250, 249, 246]);
  doc.text(safe(t.title), W - M, 40, { align: "right" });
  const today = new Date().toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "long", day: "numeric", year: "numeric" });
  font("normal", 10);
  color([220, 232, 220]);
  doc.text(safe(`${t.prepared} ${today}${demo ? ` · ${t.demo}` : ""}`), W - M, 58, { align: "right" });
  y = 102;

  // Details grid (2 columns)
  heading(t.details);
  const details = [
    [t.date, appointment.date ? formatDate(appointment.date, lang, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "—"],
    [t.time, formatTime(appointment.time, lang) || "—"],
    [t.type, optionLabel(appointment.type) || "—"],
    [t.specialty, optionLabel(appointment.specialty) || "—"],
    [t.clinician, appointment.clinician || "—"],
  ];
  if (appointment.topic?.title) details.push([t.topic, `${appointment.topic.title} (MedlinePlus)`]);
  const colW = (CW - 18) / 2;
  for (let i = 0; i < details.length; i += 2) {
    const row = details.slice(i, i + 2);
    const heights = row.map(([, v]) => {
      font("normal", 11);
      return doc.splitTextToSize(safe(v), colW).length * 14.5 + 16;
    });
    const h = Math.max(...heights);
    ensure(h + 6);
    row.forEach(([k, v], j) => {
      const x = M + j * (colW + 18);
      font("bold", 8.5);
      color(C.muted);
      doc.text(safe(k.toUpperCase()), x, y + 9);
      font("normal", 11);
      color(C.ink);
      doc.text(doc.splitTextToSize(safe(v), colW), x, y + 25);
    });
    y += h + 6;
  }

  heading(t.reason);
  para(appointment.reason?.trim() || t.none);

  const prompts = CONCERN_PROMPTS.map((p) => ({ label: lang === "es" ? CONCERN_PROMPTS_ES[p.id] : p.label, value: appointment.concerns?.[p.id] || "" })).filter((p) => p.value.trim());
  heading(t.concerns);
  if (!prompts.length) para(t.none, { c: C.muted });
  for (const p of prompts) {
    para(p.label, { style: "bold", size: 10.5, c: C.green, gap: 1 });
    para(p.value, { gap: 8 });
  }

  const timeline = [...(appointment.timeline || [])].sort((a, b) => a.month.localeCompare(b.month));
  if (timeline.length) {
    heading(t.timeline);
    for (const e of timeline) para(`${formatMonth(e.month, lang)}  —  ${e.label}`, { gap: 3 });
  }

  if (history.length) {
    heading(t.history);
    for (const h of history) para(`${h.when ? formatMonth(h.when, lang) : "—"}  —  ${h.kind === "test" ? t.test : t.diagnosis}: ${h.name}${h.result ? ` — ${h.result}` : ""}`, { gap: 3 });
  }

  heading(t.questions);
  const qs = orderedQuestions(questions);
  if (!qs.length) para(t.none, { c: C.muted });
  else para(t.priorityNote, { size: 9.5, c: C.muted, gap: 6 });
  qs.forEach((q, i) => {
    font(q.priority ? "bold" : "normal", 11);
    const indent = q.priority ? 86 : 24;
    const lines = doc.splitTextToSize(safe(q.text), CW - indent);
    const h = lines.length * 15 + 12;
    ensure(h);
    if (q.priority) {
      doc.setFillColor(...C.rose);
      doc.roundedRect(M - 6, y - 2, CW + 12, h - 4, 6, 6, "F");
    }
    font("bold", 11);
    color(C.green);
    doc.text(`${i + 1}.`, M, y + 11);
    if (q.priority) {
      doc.setFillColor(...C.roseInk);
      doc.roundedRect(M + 22, y + 1, 56, 14, 7, 7, "F");
      font("bold", 7.5);
      color([255, 254, 251]);
      doc.text(t.priority, M + 50, y + 10.5, { align: "center" });
    }
    font(q.priority ? "bold" : "normal", 11);
    color(C.ink);
    doc.text(lines, M + indent, y + 11, { lineHeightFactor: 1.36 });
    y += h;
  });

  // Writing lines: fill the rest of the page (at least 3, at most 8).
  ensure(40 + 3 * 24);
  heading(t.notes);
  doc.setDrawColor(...C.line);
  for (let i = 0; i < 8 && y + 24 <= H - FOOT; i++) {
    y += 24;
    doc.line(M, y, W - M, y);
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let n = 1; n <= pages; n++) {
    doc.setPage(n);
    doc.setDrawColor(...C.line);
    doc.line(M, H - 50, W - M, H - 50);
    font("normal", 8);
    color(C.muted);
    doc.text(doc.splitTextToSize(safe(t.footer), CW - 80), M, H - 38);
    doc.text(t.page(n, pages), W - M, H - 38, { align: "right" });
  }

  const stamp = appointment.date || new Date().toISOString().slice(0, 10);
  return { doc, filename: `${t.file}-${stamp}.pdf` };
}

export async function downloadVisitPdf(opts) {
  const { doc, filename } = await buildVisitPdf(opts);
  doc.save(filename);
  return filename;
}
