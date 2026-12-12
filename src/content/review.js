// Language review status for CareBridge content.
//
// Health content in Spanish is shown exactly as MedlinePlus en español (NLM)
// publishes it. CareBridge's own Spanish text (navigation, labels, notes,
// question prompts) was written for this prototype. When a qualified medical
// translator or bilingual clinician reviews it, record that here; the app then
// shows the reviewer and date instead of "review pending". Never mark something
// reviewed unless that review actually happened.
export const REVIEWS = {
  // ui: { reviewer: "Name, credential", date: "YYYY-MM-DD", scope: "Navigation, My Visit, question prompts" },
  ui: null,
  guide: null, // Carpal tunnel release guide: CareBridge-written headings, notes and questions
  visitLoop: null, // Send-to-clinic, after-visit recap and teach-back screens and prompts
};

// What each area covers, for the review status list on the clinic page.
export const REVIEW_AREAS = [
  { id: "health", en: "Health topics (MedlinePlus en español)", es: "Temas de salud (MedlinePlus en español)", source: "nlm" },
  { id: "ui", en: "Buttons, menus and My Visit", es: "Botones, menús y Mi cita" },
  { id: "guide", en: "Carpal tunnel release guide notes", es: "Notas de la guía de liberación del túnel carpiano" },
  { id: "visitLoop", en: "Send to my clinic, recap and teach-back", es: "Enviar a mi clínica, resumen y explicación con sus palabras" },
];

export function reviewStatus(area) {
  return REVIEWS[area] || null;
}
