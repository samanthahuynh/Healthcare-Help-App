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
};

export function reviewStatus(area) {
  return REVIEWS[area] || null;
}
