import React from "react";
import { RECAP_FIELDS } from "../lib/share.js";
import { formatDate } from "../lib/visit.js";

const GREEN = "#254D43";
const LANG_NAME = { en: { en: "English", es: "inglés" }, es: { en: "Spanish", es: "español" } };

export const RECAP_LABELS = {
  problem: { en: "What’s going on", es: "Lo que está pasando" },
  plan: { en: "What to do next", es: "Qué hacer ahora" },
  meds: { en: "Medicines", es: "Medicinas" },
  warning: { en: "When to call or get help", es: "Cuándo llamar o buscar ayuda" },
  followup: { en: "Next appointment", es: "Próxima cita" },
};

/**
 * Who wrote a recap and in which language. CareBridge never machine-translates
 * care instructions, so when the recap's language differs from the reader's,
 * it says so and points to the clinic for a reviewed copy or an interpreter.
 */
export function recapLanguageNote(recap, lang) {
  const es = lang === "es";
  const written = LANG_NAME[recap.lang]?.[lang] || recap.lang;
  if (recap.from !== "team") return { tone: "plain", text: es ? "Sus propias notas de la cita." : "Your own notes from the visit." };
  if (recap.lang === lang) {
    return { tone: "ok", text: es ? `Escrito en ${written} por su equipo de salud. CareBridge no lo tradujo.` : `Written in ${written} by your care team. CareBridge did not translate it.` };
  }
  return {
    tone: "warn",
    text: es
      ? `Su equipo de salud escribió esto en ${written}. CareBridge no traduce instrucciones médicas con una máquina. Pida a su clínica una copia en español o un intérprete.`
      : `Your care team wrote this in ${written}. CareBridge doesn’t machine-translate care instructions. Ask your clinic for a copy in English or for an interpreter.`,
  };
}

export function RecapCard({ recap, lang }) {
  const es = lang === "es";
  const note = recapLanguageNote(recap, lang);
  const tones = { ok: ["#EAF2EB", "#1F3F37"], warn: ["#F7E7E0", "#5C2E20"], plain: ["#F4F7F2", "#3D4A45"] };
  const [bg, fg] = tones[note.tone];
  const fields = RECAP_FIELDS.filter((k) => recap[k]);
  return (
    <article style={{ background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "22px", padding: "clamp(20px,4vw,32px)" }} lang={recap.lang || lang}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 14px", alignItems: "center", justifyContent: "space-between" }} lang={lang}>
        <span style={{ fontSize: "17px", fontWeight: 700, color: "#3F6E6A" }}>
          {recap.date ? formatDate(recap.date, lang, { weekday: "long", month: "long", day: "numeric" }) : ""}
          {recap.clinic ? ` · ${recap.clinic}` : ""}
        </span>
        {recap.sample && (
          <span style={{ background: "#EFE9D8", color: "#4A3F1E", borderRadius: "999px", padding: "4px 12px", fontSize: "13px", fontWeight: 700 }}>{es ? "MUESTRA · FICTICIO" : "SAMPLE · FICTIONAL"}</span>
        )}
      </div>
      <dl style={{ margin: "12px 0 0", display: "flex", flexDirection: "column", gap: "16px" }}>
        {fields.map((k) => (
          <div key={k}>
            <dt style={{ fontWeight: 700, fontSize: "19px", color: GREEN }} lang={lang}>{RECAP_LABELS[k][lang]}</dt>
            <dd style={{ margin: "4px 0 0", fontSize: "20px", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{recap[k]}</dd>
          </div>
        ))}
      </dl>
      <p role="note" lang={lang} style={{ margin: "18px 0 0", background: bg, color: fg, borderRadius: "14px", padding: "12px 14px", fontSize: "16px" }}>{note.text}</p>
    </article>
  );
}
