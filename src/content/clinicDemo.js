// Fictional clinic and SAMPLE aggregate numbers for the clinic-facing demo.
// None of these numbers come from real use: CareBridge does not collect usage
// data today. They exist only to show what an aggregate-only, privacy-first
// practice dashboard could look like. Keep them labeled as sample everywhere.

export const DEMO_CLINIC = {
  id: "riverside-demo",
  name: "Riverside Community Health Center",
  short: "Riverside Community Health",
  note: { en: "Fictional clinic for demonstration", es: "Clínica ficticia para la demostración" },
  topic: { url: "https://medlineplus.gov/highbloodpressure.html", title: { en: "High Blood Pressure", es: "Presión arterial alta" } },
};

/** Smallest group the dashboard will show. Smaller counts are hidden. */
export const MIN_GROUP = 10;

export const SAMPLE_PERIOD = { en: "Sample 30-day period", es: "Periodo de muestra de 30 días" };

export const SAMPLE_TILES = [
  { id: "scans", value: 64, en: "QR code scans", es: "Escaneos del código QR" },
  { id: "guides", value: 41, en: "Guides opened", es: "Guías abiertas" },
  { id: "sheets", value: 23, en: "Visit sheets created", es: "Hojas de cita creadas" },
  { id: "es", value: "28%", en: "Used CareBridge in Spanish", es: "Usaron CareBridge en español" },
];

export const SAMPLE_TOPICS = [
  { en: "High Blood Pressure", es: "Presión arterial alta", value: 38 },
  { en: "Diabetes Type 2", es: "Diabetes tipo 2", value: 24 },
  { en: "Knee Replacement", es: "Reemplazo de rodilla", value: 13 },
  { en: "Prenatal Care", es: "Atención prenatal", value: 11 },
];

export const SAMPLE_QUESTION_THEMES = [
  { en: "Recovery and return to work", es: "Recuperación y regreso al trabajo", value: 19 },
  { en: "Treatment options", es: "Opciones de tratamiento", value: 16 },
  { en: "Anesthesia", es: "Anestesia", value: 11 },
];

// FICTIONAL sample payloads for the visit-loop demo on the clinic page. They open
// in the same clinic view a real shared link would, marked "sample · fictional".
// The recap's "problem" line is quoted word for word from MedlinePlus
// (tests/visitloop.test.js checks it); the rest is a fictional care team's wording.
export const SAMPLE_PRE = {
  v: 1,
  k: "pre",
  sample: true,
  lang: "es",
  name: "Rosa (paciente de muestra)",
  date: "2027-01-14",
  time: "09:30",
  specialty: "Orthopedics",
  reason: "Se me duermen los dedos de la mano derecha en la noche.",
  concerns: { when: "Hace unos tres meses, y cada vez más seguido.", daily: "Me cuesta abrir frascos y coser.", worry: "Si voy a necesitar cirugía." },
  questions: [
    { t: "¿Qué está causando el adormecimiento?", p: true },
    { t: "¿Voy a necesitar cirugía?", p: true },
    { t: "¿Puedo seguir trabajando mientras tanto?", p: false },
  ],
  interpreter: "yes",
  interpreterLang: "Español",
};

export const SAMPLE_TB = {
  v: 1,
  k: "tb",
  sample: true,
  lang: "en",
  name: "Sam (sample patient)",
  date: "2027-01-14",
  recapFrom: "team",
  recap: {
    problem: "It's a very common condition that happens when a nerve in your wrist becomes squeezed.",
    plan: "Wear the wrist splint at night.",
    warning: "Call us if your hand gets weaker or the numbness doesn’t go away.",
  },
  answers: {
    problem: "A nerve in my wrist is getting pinched.",
    plan: "Wear the brace. I wasn't sure if it's only at night or all day too.",
    warning: "",
  },
  sure: { problem: "sure", plan: "unsure", warning: "notsure" },
  questions: ["Can you go over what I should do at home, step by step?", "Which signs mean I should call or get help?"],
};
