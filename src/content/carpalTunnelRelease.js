// Interactive guide to carpal tunnel release surgery.
//
// Every medical statement below is quoted word for word from MedlinePlus
// (U.S. National Library of Medicine), in English and in MedlinePlus's own
// Spanish edition, retrieved 2026-12-02. CareBridge's own words are limited to
// headings, instructions and questions to ask, and are marked `kind: "cb"`.
// Where the sources don't cover something (stitches, splints, when to drive or
// work), the guide says so and points the patient to their surgeon.

const mp = (en, es) => ({ en: `https://medlineplus.gov/${en}`, es: `https://medlineplus.gov/spanish/${es || en}` });

export const CTR_SOURCES = {
  cts: { title: { en: "Carpal Tunnel Syndrome", es: "Síndrome del túnel carpiano" }, url: mp("carpaltunnelsyndrome.html"), org: { en: "MedlinePlus · National Library of Medicine", es: "MedlinePlus · Biblioteca Nacional de Medicina" } },
  after: { title: { en: "After Surgery", es: "Después de una cirugía" }, url: mp("aftersurgery.html"), org: { en: "MedlinePlus · Agency for Healthcare Research and Quality", es: "MedlinePlus · Agencia para la Investigación y Calidad de la Atención Médica" } },
  anesthesia: { title: { en: "Anesthesia", es: "Anestesia" }, url: mp("anesthesia.html"), org: { en: "MedlinePlus · National Library of Medicine", es: "MedlinePlus · Biblioteca Nacional de Medicina" } },
};

export const CTR_RETRIEVED = "2026-12-02";

/** Further reading on MedlinePlus (linked, not reproduced). */
export const CTR_LINKS = [
  { label: { en: "Carpal tunnel release (MedlinePlus Medical Encyclopedia)", es: "Liberación del túnel carpiano (Enciclopedia médica de MedlinePlus)" }, url: mp("ency/article/002976.htm") },
  { label: { en: "Carpal tunnel repair, picture series (MedlinePlus)", es: "Reparación del túnel carpiano, serie de imágenes (MedlinePlus)" }, url: mp("ency/presentations/100078_1.htm") },
];

export const CTR_STAGES = [
  {
    id: "why",
    label: { en: "Why surgery?", es: "¿Por qué cirugía?" },
    title: { en: "When surgery is considered", es: "Cuándo se considera la cirugía" },
    blocks: [
      { kind: "quote", src: "cts", en: "It's easier to treat carpal tunnel syndrome early on, so you should start treatment as soon as possible. Your provider will first treat any health conditions you have that may cause your symptoms. The next step would be treatments for carpal tunnel syndrome. They may include:", es: "Es más fácil tratar el síndrome del túnel carpiano desde el principio, por lo que debe comenzar el tratamiento lo antes posible. Su profesional de la salud tratará primero cualquier problema que tenga y que pueda causar sus síntomas. El siguiente paso es tratar el síndrome del túnel carpiano. Los tratamientos pueden incluir:" },
      { kind: "list", src: "cts", en: ["Wrist splints (usually worn at night).", "Rest.", "Medicines to reduce swelling and pain"], es: ["Férulas para la muñeca (generalmente se usan por la noche)", "Descanso", "Medicamentos para reducir la hinchazón y el dolor"] },
      { kind: "quote", src: "cts", em: true, en: "Surgery may be an option if your symptoms are severe and other treatments don't work.", es: "La cirugía puede ser una opción si sus síntomas son graves y otros tratamientos no funcionan." },
    ],
  },
  {
    id: "what",
    label: { en: "What it does", es: "Qué hace" },
    title: { en: "What the surgery does", es: "Qué hace la cirugía" },
    diagram: true,
    blocks: [
      { kind: "quote", src: "cts", en: "Surgery to make more space in the carpal tunnel. … It involves cutting the wrist ligament to take pressure off the nerve.", es: "Cirugía para hacer más espacio en el túnel carpiano: … Implica cortar el ligamento de la muñeca para aliviar la presión del nervio." },
      { kind: "quote", src: "cts", en: "The carpal tunnel is a narrow opening between the bones in your wrist and the ligament that holds them together. A nerve, called the median nerve, runs from your lower arm through the carpal tunnel and into your hand.", es: "El túnel carpiano es una angosta abertura entre los huesos de la muñeca y el ligamento que los mantiene unidos. Un nervio, llamado nervio mediano, va desde la parte inferior del brazo a través del túnel carpiano hasta la mano." },
    ],
  },
  {
    id: "before",
    label: { en: "Before", es: "Antes" },
    title: { en: "Before: anesthesia and planning", es: "Antes: anestesia y planificación" },
    blocks: [
      { kind: "quote", src: "anesthesia", en: "Anesthesia is the use of medicines, called anesthetics, to prevent pain during surgery and other medical procedures.", es: "La anestesia es el uso de medicamentos, llamados anestésicos, para prevenir el dolor durante una cirugía y otros procedimientos médicos." },
      { kind: "list", src: "anesthesia", en: ["Local anesthesia numbs a small area like a tooth or a cut that needs stitches. You are awake during local anesthesia.", "Regional anesthesia numbs a larger area, like an arm, a leg, or everything below the waist. You may be awake during the procedure, or you may be given sedation.", "General anesthesia affects your whole body. It feels like a deep sleep, but you do not feel anything.", "Monitored sedation makes you relaxed or sleepy. You may be able to talk, depending on the level of sedation, and you probably won't remember the procedure."], es: ["Anestesia local: adormece una pequeña parte del cuerpo como un diente o un corte que requiere sutura. Usted está despierto y alerta durante la anestesia local", "Anestesia regional: Se usa para áreas más grandes del cuerpo, como un brazo, una pierna o todo lo que esté debajo de la cintura. Es posible que esté despierto durante el procedimiento o que le administren sedantes.", "Anestesia general: Afecta a todo el cuerpo. Es similar a un sueño profundo, pero sin sensaciones.", "Sedación monitorizada: le hace sentir relajado o somnoliento. Podría hablar, dependiendo del nivel de sedación, y probablemente no recuerde el procedimiento."] },
      { kind: "quote", src: "anesthesia", em: true, en: "Your overall health, medical history, the procedure you're having, and other factors will help determine the type of anesthesia you receive.", es: "Su salud en general, historial médico, el tipo de procedimiento al que se somete y otros factores ayudarán a determinar el tipo de anestesia que usted recibirá." },
      { kind: "cb", en: "MedlinePlus’s anesthesia page describes anesthesia in general, not carpal tunnel release specifically. Your surgical team will tell you which type they plan to use for you.", es: "La página de anestesia de MedlinePlus describe la anestesia en general, no la liberación del túnel carpiano en particular. Su equipo quirúrgico le dirá qué tipo planea usar en su caso." },
    ],
  },
  {
    id: "after",
    label: { en: "After", es: "Después" },
    title: { en: "After: recovery", es: "Después: la recuperación" },
    blocks: [
      { kind: "quote", src: "cts", em: true, en: "Recovery may take months. Carpal tunnel syndrome rarely comes back after surgery, but mild symptoms may last.", es: "La recuperación puede llevar meses. El síndrome del túnel carpiano rara vez vuelve después de la cirugía, pero los síntomas leves pueden durar." },
      { kind: "quote", src: "after", en: "After any operation, you'll have some side effects. There is usually some pain with surgery. There may also be swelling and soreness around the area that the surgeon cut. Your surgeon can tell you which side effects to expect.", es: "Después de una operación, usted sentirá algunos efectos secundarios. A veces hay dolor. También puede haber hinchazón e inflamación en el área de la incisión. Su cirujano puede avisarle qué efectos secundarios esperar." },
      { kind: "quote", src: "after", en: "There can also be complications. These are unplanned events linked to the operation. Some complications are infection, too much bleeding, reaction to anesthesia, or accidental injury.", es: "También puede haber complicaciones. Hay cosas que no se pueden prever. Algunas complicaciones pueden ser infecciones, sangrado excesivo, reacción a la anestesia o una lesión accidental." },
      { kind: "quote", src: "after", en: "Following your surgeon's advice can help you recover as soon as possible.", es: "Seguir las recomendaciones de su cirujano puede ayudarle a recuperarse más rápidamente." },
      { kind: "cb", en: "CareBridge’s sources don’t give a day-by-day recovery plan for this surgery, such as when stitches come out, how long to wear a splint, or when you can drive or return to work. Those depend on you and your surgeon, so ask them and write their answers below.", es: "Las fuentes de CareBridge no dan un plan de recuperación día a día para esta cirugía, por ejemplo cuándo se quitan los puntos, cuánto tiempo usar una férula o cuándo puede manejar o volver al trabajo. Eso depende de usted y de su cirujano, así que pregúnteles y anote sus respuestas abajo." },
    ],
  },
  {
    id: "ask",
    label: { en: "Questions", es: "Preguntas" },
    title: { en: "Questions to bring to your surgeon", es: "Preguntas para su cirujano" },
    questions: true,
    blocks: [
      { kind: "quote", src: "after", en: "Your surgeon can tell you how you might feel and what you will be able to do - or not do - the first few days, weeks, or months after surgery.", es: "Su cirujano puede decirle cómo se va a sentir y qué puede - o no puede - hacer los primeros días, semanas o meses después de la cirugía." },
    ],
  },
];

/** Questions to ask. Items marked src:"after" are MedlinePlus's own suggested questions. */
export const CTR_QUESTIONS = [
  { src: "after", en: "When can I go back to work?", es: "¿Cuándo puedo volver a trabajar?" },
  { src: "after", en: "When is it OK to start exercising again?", es: "¿Cuándo puedo volver a hacer ejercicio?" },
  { src: "after", en: "Are there any other restrictions on my activities?", es: "¿Hay otras cosas que no deba hacer?" },
  { src: "after", en: "What kind of supplies, equipment, and help might I need when I go home?", es: "¿Qué tipo de cosas, equipos y ayuda podría necesitar cuando vuelva a casa?" },
  { src: "cb", en: "Why do you recommend surgery for me now, and what happens if I wait?", es: "¿Por qué me recomienda la cirugía ahora y qué pasa si espero?" },
  { src: "cb", en: "What type of anesthesia do you plan to use for me?", es: "¿Qué tipo de anestesia planea usar en mi caso?" },
  { src: "cb", en: "Will I need someone to drive me home?", es: "¿Necesitaré que alguien me lleve a casa?" },
  { src: "cb", en: "How should I care for the incision, and when will the stitches come out?", es: "¿Cómo debo cuidar la incisión y cuándo me quitarán los puntos?" },
  { src: "cb", en: "Which changes after surgery mean I should call you right away?", es: "¿Qué cambios después de la cirugía significan que debo llamarle de inmediato?" },
];
