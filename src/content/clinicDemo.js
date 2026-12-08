// Fictional clinic and SAMPLE aggregate numbers for the clinic-facing demo.
// None of these numbers come from real use: CareBridge does not collect usage
// data today. They exist only to show what an aggregate-only, privacy-first
// practice dashboard could look like. Keep them labeled as sample everywhere.

export const DEMO_CLINIC = {
  id: "riverside-demo",
  name: "Riverside Hand & Orthopedic Clinic",
  short: "Riverside Hand & Ortho",
  note: { en: "Fictional clinic for demonstration", es: "Clínica ficticia para la demostración" },
  topic: { url: "https://medlineplus.gov/carpaltunnelsyndrome.html", title: { en: "Carpal Tunnel Syndrome", es: "Síndrome del túnel carpiano" } },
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
  { en: "Carpal Tunnel Syndrome", es: "Síndrome del túnel carpiano", value: 38 },
  { en: "Carpal Tunnel Release guide", es: "Guía de liberación del túnel carpiano", value: 24 },
  { en: "Hand Injuries and Disorders", es: "Lesiones y enfermedades de la mano", value: 13 },
  { en: "Wrist Injuries and Disorders", es: "Lesiones y enfermedades de la muñeca", value: 11 },
];

export const SAMPLE_QUESTION_THEMES = [
  { en: "Recovery and return to work", es: "Recuperación y regreso al trabajo", value: 19 },
  { en: "Treatment options", es: "Opciones de tratamiento", value: 16 },
  { en: "Anesthesia", es: "Anestesia", value: 11 },
];
