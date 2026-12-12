import React, { useEffect, useRef, useState } from "react";
import { H } from "../ui/H.jsx";
import { ErrorCard, Loading, OfflineNote } from "../ui/Status.jsx";
import { lead } from "../ui/Blocks.jsx";
import { navigate, openTopic } from "../lib/router.js";
import { update, useStore } from "../data/store.js";
import { askAi, getAiStatus, searchTopics } from "../services/api.js";
import { CATEGORIES, FEATURED_TOPICS, MEDLINEPLUS_SEARCH, TERM_SUGGESTIONS, categoryFor, tintFor } from "../content/catalog.js";

function TermDef({ entry, lang, aiEnabled }) {
  const es = lang === "es";
  const [ai, setAi] = useState({ status: "idle" });
  if (entry.status === "loading") return <span style={{ color: "#55635E" }}>{es ? "Buscando en MedlinePlus…" : "Looking it up on MedlinePlus…"}</span>;
  if (entry.status === "error") return <span style={{ color: "#8A3A22" }}>{entry.message}</span>;
  if (entry.status === "none")
    return (
      <span>
        {es ? "MedlinePlus no tiene un tema para esta palabra. " : "MedlinePlus has no topic for this word. "}
        <a href={MEDLINEPLUS_SEARCH(entry.term, lang)} target="_blank" rel="noopener noreferrer">
          {es ? "Buscar en el sitio ↗" : "Search the full site ↗"}
        </a>
      </span>
    );
  const explain = async () => {
    setAi({ status: "loading" });
    try {
      const data = await askAi({ task: "explain", term: entry.term, lang });
      setAi({ status: "done", text: data.text });
    } catch (e) {
      setAi({ status: "error", message: e.message });
    }
  };
  return (
    <span style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <span style={{ fontSize: "12.5px", fontFamily: "'DM Mono',monospace", color: "#3F6E6A" }}>
        {es ? "TEMA MÁS CERCANO EN MEDLINEPLUS: " : "CLOSEST MEDLINEPLUS TOPIC: "}
        <a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title} ↗</a>
      </span>
      <span>{lead(entry.lead, 260)}</span>
      {aiEnabled && ai.status === "idle" && (
        <button onClick={explain} style={{ alignSelf: "flex-start", background: "none", border: "1.5px solid #A8BFA8", borderRadius: "999px", padding: "6px 12px", fontWeight: "600", fontSize: "13.5px", cursor: "pointer", color: "#254D43" }}>
          {es ? "Explicar con palabras más sencillas (IA)" : "Explain in simpler words (AI)"}
        </button>
      )}
      {ai.status === "loading" && <span style={{ color: "#55635E", fontSize: "14px" }}>{es ? "Preparando explicación…" : "Writing a simpler explanation…"}</span>}
      {ai.status === "error" && <span style={{ color: "#8A3A22", fontSize: "14px" }}>{ai.message}</span>}
      {ai.status === "done" && (
        <span style={{ background: "#F4F7F2", borderRadius: "12px", padding: "10px 12px", fontSize: "14.5px", whiteSpace: "pre-line" }}>
          <span style={{ display: "block", fontFamily: "'DM Mono',monospace", fontSize: "11px", letterSpacing: ".05em", color: "#7A3E2B", marginBottom: "4px" }}>
            {es ? "IA · BASADO SOLO EN EL TEXTO DE MEDLINEPLUS · VERIFIQUE CON SU EQUIPO DE SALUD" : "AI · BASED ONLY ON THE MEDLINEPLUS TEXT · CHECK WITH YOUR CARE TEAM"}
          </span>
          {ai.text}
        </span>
      )}
    </span>
  );
}

export default function Understand({ ctx }) {
  const { t, lang, toast, route } = ctx;
  const es = lang === "es";
  const savedTopics = useStore((s) => s.savedTopics);
  const [search, setSearchValue] = useState("");
  const [cat, setCat] = useState("all");
  const [state, setState] = useState({ status: "idle", results: [] });
  const [termQ, setTermQ] = useState("");
  const [termErr, setTermErr] = useState("");
  const [lookedUp, setLookedUp] = useState([]);
  const [aiEnabled, setAiEnabled] = useState(false);
  const reqRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    getAiStatus().then((s) => setAiEnabled(Boolean(s.enabled)));
  }, []);

  useEffect(() => {
    if (route.query.focus === "terms") document.getElementById("terms")?.scrollIntoView();
  }, [route.query.focus]);

  const runSearch = (q) => {
    reqRef.current?.abort();
    const query = q.trim();
    if (query.length < 2) {
      setState({ status: "idle", results: [] });
      return;
    }
    const ac = new AbortController();
    reqRef.current = ac;
    setState((s) => ({ ...s, status: "loading" }));
    searchTopics(query, lang, { signal: ac.signal })
      .then((data) => setState({ status: "done", results: data.results, count: data.count, query, offline: Boolean(data.offline), retrievedAt: data.retrievedAt }))
      .catch((e) => {
        if (ac.signal.aborted) return;
        setState({ status: "error", results: [], message: e.message, query });
      });
  };

  // Re-run the current search when the language changes.
  useEffect(() => {
    if (search.trim().length >= 2) runSearch(search);
    return () => reqRef.current?.abort();
  }, [lang]);

  const setSearch = (e) => {
    const v = e.target.value;
    setSearchValue(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => runSearch(v), 450);
  };
  const clearSearch = () => {
    setSearchValue("");
    setCat("all");
    runSearch("");
    document.getElementById("lib-search")?.focus();
  };

  const catDef = CATEGORIES.find((c) => c.id === cat);

  const cats = CATEGORIES.map((c) => ({ label: c[lang] || c.en, on: cat === c.id, onClick: () => setCat(c.id) }));

  const isSaved = (url) => savedTopics.some((s) => s.url === url);
  const toggleSave = (item) => {
    const saved = isSaved(item.url);
    update((s) => ({
      ...s,
      savedTopics: saved ? s.savedTopics.filter((x) => x.url !== item.url) : [{ url: item.url, title: item.title, groups: item.groups, lang: item.lang, savedAt: new Date().toISOString() }, ...s.savedTopics],
    }));
    toast(saved ? (es ? "Quitado de Mis notas" : "Removed from My notes") : es ? "Guardado en Mis notas" : "Saved to My notes");
  };

  const searching = search.trim().length >= 2;
  let items;
  if (searching) {
    items = state.results
      .filter((r) => cat === "all" || r.groups.some((g) => catDef.groups.includes(g)))
      .map((r) => ({ url: r.url, title: r.title, groups: r.groups, lang, sub: lead(r.lead || r.snippet, 180) }));
  } else {
    items = FEATURED_TOPICS.filter((f) => cat === "all" || f.cat === cat).map((f) => {
      const c = CATEGORIES.find((x) => x.id === f.cat);
      return { url: f.url[lang], title: f.title[lang], groups: c.groups, lang, sub: es ? "Tema de salud de MedlinePlus en español." : "MedlinePlus health topic from the National Library of Medicine." };
    });
  }

  const library = items.map((it) => {
    const saved = isSaved(it.url);
    const c = categoryFor(it.groups);
    return {
      name: it.title,
      sub: it.sub,
      cat: c ? c[lang] || c.en : it.groups[0] || "MedlinePlus",
      tint: tintFor(it.url),
      onOpen: () => openTopic(it.url, it.title),
      onSave: () => toggleSave(it),
      saved,
      saveLabel: saved ? (es ? `Quitar ${it.title} de Mis notas` : `Remove ${it.title} from My notes`) : es ? `Guardar ${it.title}` : `Save ${it.title}`,
      saveFill: saved ? "currentColor" : "none",
    };
  });

  const loading = searching && state.status === "loading";
  const failed = searching && state.status === "error";
  const hasResults = !loading && !failed && library.length > 0;
  const noResults = searching && state.status === "done" && library.length === 0;
  const resultLabel = !searching
    ? es ? "Temas comunes:" : "Common topics:"
    : loading
      ? es ? "Buscando en MedlinePlus…" : "Searching MedlinePlus…"
      : failed
        ? ""
        : es ? `${library.length} tema(s) de MedlinePlus para “${state.query}”` : `${library.length} MedlinePlus topic${library.length === 1 ? "" : "s"} for “${state.query}”`;

  const lookupTerm = async (raw) => {
    const term = (raw ?? termQ).trim();
    if (term.length < 2) {
      setTermErr(es ? "Escriba una palabra para buscar." : "Type a word to look up.");
      return;
    }
    setTermErr("");
    setTermQ("");
    const id = `${term}-${Date.now()}`;
    setLookedUp((l) => [{ id, term, status: "loading" }, ...l.filter((x) => x.term.toLowerCase() !== term.toLowerCase())].slice(0, 8));
    try {
      const data = await searchTopics(term, lang);
      const top = data.results[0];
      setLookedUp((l) => l.map((x) => (x.id === id ? (top ? { ...x, status: "done", title: top.title, url: top.url, lead: top.lead || top.snippet } : { ...x, status: "none" }) : x)));
    } catch (e) {
      setLookedUp((l) => l.map((x) => (x.id === id ? { ...x, status: "error", message: e.message } : x)));
    }
  };
  const terms = lookedUp.map((x) => ({ term: x.term, def: <TermDef entry={x} lang={lang} aiEnabled={aiEnabled} /> }));

  return (
<>
<main style={{maxWidth: "1120px", margin: "0 auto", padding: "36px 20px 120px", animation: "cbUp .35s ease"}}>
<h1 style={{margin: "0", fontSize: "clamp(32px,5vw,44px)", lineHeight: "1.15", letterSpacing: "-.02em", fontWeight: "700", color: "#254D43"}}>{t.und.title}</h1>
<p style={{margin: "10px 0 0", fontSize: "20px", color: "#2F3B37"}}>{es ? "Escriba el nombre de un problema de salud o elija uno de la lista." : "Type the name of a health problem, or pick one from the list."}</p>
<label htmlFor="lib-search" style={{display: "block", marginTop: "24px", fontSize: "19px", fontWeight: "700"}}>{t.und.search}</label>
<div style={{marginTop: "8px", position: "relative", maxWidth: "760px"}}>
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#254D43" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{position: "absolute", left: "18px", top: "50%", transform: "translateY(-50%)"}}><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
<H as="input" id="lib-search" type="search" value={search} onChange={setSearch} placeholder={es ? "Por ejemplo: presión arterial alta" : "For example: high blood pressure"} style={{width: "100%", minHeight: "64px", padding: "14px 18px 14px 54px", borderRadius: "14px", border: "2px solid #7F8F88", background: "#FFFFFF", fontSize: "20px"}} focusStyle={{border: "2px solid #254D43"}} />
</div>
<div role="group" aria-label={es ? "Filtrar por tema" : "Filter by body area"} style={{display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "18px"}}>
{cats.map((c, __i) => <button key={__i} aria-pressed={c.on} onClick={c.onClick} style={{minHeight: "48px", borderRadius: "12px", padding: "8px 16px", fontSize: "17px", fontWeight: "600", cursor: "pointer", border: `2px solid ${c.on ? "#254D43" : "#B9C6B8"}`, background: c.on ? "#254D43" : "#FFFFFF", color: c.on ? "#FFFFFF" : "#1F2B27"}}>{c.label}</button>)}
</div>
<p aria-live="polite" style={{margin: "22px 0 0", color: "#2F3B37", fontSize: "17px", fontWeight: "600"}}>{resultLabel}</p>
{loading && <div style={{display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px"}}><Loading height="90px" lines={2} /><Loading height="90px" lines={2} /></div>}
{failed && <div style={{marginTop: "14px"}}><ErrorCard message={state.message} onRetry={() => runSearch(search)} fallbackHref={MEDLINEPLUS_SEARCH(search, lang)} /></div>}
{(hasResults && searching && state.offline) && <OfflineNote retrievedAt={state.retrievedAt} lang={lang} style={{marginTop: "14px"}} />}
{(hasResults) && (<>
<ul style={{listStyle: "none", padding: "0", margin: "12px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))", gap: "16px"}}>
{(library).map((c, __i) => (<li key={__i} style={{display: "flex"}}>
<article style={{width: "100%", background: "#FFFFFF", border: "2px solid #DDE4DB", borderRadius: "20px", overflow: "hidden", display: "flex", flexDirection: "column"}}>
<div style={{background: c.tint, padding: "12px 18px", fontSize: "16px", fontWeight: "700", color: "#254D43"}}>{c.cat}</div>
<div style={{padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: "8px", flex: "1"}}>
<h2 style={{margin: "0", fontSize: "22px", fontWeight: "700", color: "#254D43", lineHeight: "1.25"}}>{c.name}</h2>
{searching && c.sub && <p style={{margin: "0", fontSize: "16px", color: "#3D4A45"}}>{c.sub}</p>}
<div style={{display: "flex", gap: "8px", marginTop: "auto", paddingTop: "8px"}}>
<H as="button" onClick={c.onOpen} style={{flex: "1", minHeight: "52px", background: "#254D43", color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "10px 16px", fontWeight: "700", fontSize: "17px", cursor: "pointer"}} hover={{background: "#1B3B33"}}>{es ? "Leer" : "Read"}<span style={{position: "absolute", left: "-9999px"}}> {c.name}</span></H>
<H as="button" onClick={c.onSave} aria-pressed={c.saved} aria-label={c.saveLabel} title={c.saveLabel} style={{minHeight: "52px", display: "flex", alignItems: "center", gap: "6px", borderRadius: "14px", border: "2px solid #254D43", background: "#FFFFFF", cursor: "pointer", color: "#254D43", padding: "8px 14px", fontSize: "16px", fontWeight: "700"}} hover={{background: "#EAF2EB"}}><svg width="20" height="20" viewBox="0 0 24 24" fill={c.saveFill} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>{c.saved ? (es ? "Guardado" : "Saved") : (es ? "Guardar" : "Save")}</H>
</div>
</div>
</article>
</li>))}
</ul>
<p style={{margin: "14px 0 0", fontSize: "16px", color: "#3D4A45"}}>{es ? "Toda la información viene de MedlinePlus en español, de la Biblioteca Nacional de Medicina de EE. UU." : "All information comes from MedlinePlus, from the U.S. National Library of Medicine."}</p>
</>)}
{(noResults) && (<>
<div style={{marginTop: "14px", background: "#F1F5EF", borderRadius: "16px", padding: "28px", textAlign: "center"}}>
<p style={{margin: "0", fontSize: "20px", fontWeight: "700", color: "#254D43"}}>{es ? `No encontramos “${search}”.` : `We couldn’t find “${search}”.`}</p>
<p style={{margin: "6px 0 18px", color: "#2F3B37"}}>{es ? "Pruebe otra palabra o revise la ortografía." : "Try a different word or check the spelling."}</p>
<button onClick={clearSearch} style={{minHeight: "52px", background: "#254D43", color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "12px 22px", fontWeight: "700", cursor: "pointer"}}>{es ? "Borrar la búsqueda" : "Clear search"}</button>
</div>
</>)}
<H as="button" onClick={() => navigate("/next")} style={{marginTop: "28px", width: "100%", maxWidth: "760px", minHeight: "60px", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F1F5EF", border: "none", borderRadius: "14px", padding: "12px 18px", fontSize: "18px", fontWeight: "700", color: "#254D43", cursor: "pointer"}} hover={{background: "#E2ECE1"}}>{es ? "Guías de cirugía y recuperación" : "Surgery and recovery guides"}<span aria-hidden="true">›</span></H>
<section id="terms" aria-labelledby="terms-h" style={{marginTop: "48px", maxWidth: "760px"}}>
<h2 id="terms-h" style={{margin: "0", fontSize: "28px", fontWeight: "700", color: "#254D43"}}>{es ? "Términos médicos, en palabras sencillas" : "Medical terms, in plain words"}</h2>
<p style={{margin: "8px 0 0", color: "#2F3B37"}}>{es ? "¿Escuchó una palabra que no entendió? Búsquela aquí. La respuesta viene de MedlinePlus." : "Heard a word you didn’t understand? Look it up here. The answer comes from MedlinePlus."}</p>
<form onSubmit={(e) => { e.preventDefault(); lookupTerm(); }} style={{display: "flex", gap: "8px", marginTop: "18px", maxWidth: "560px"}}>
<label htmlFor="term-q" style={{position: "absolute", left: "-9999px"}}>{es ? "Palabra médica" : "Medical word"}</label>
<input id="term-q" type="text" value={termQ} onChange={(e) => setTermQ(e.target.value)} maxLength={60} placeholder={es ? "p. ej. biopsia" : "e.g. biopsy"} aria-describedby="term-err" style={{flex: "1", minWidth: "0", minHeight: "60px", padding: "12px 16px", borderRadius: "14px", border: "2px solid #7F8F88", background: "#FFFFFF", fontSize: "19px"}} />
<button type="submit" style={{minHeight: "60px", background: "#254D43", color: "#FFFFFF", border: "none", borderRadius: "14px", padding: "0 22px", fontWeight: "700", fontSize: "18px", cursor: "pointer"}}>{es ? "Buscar" : "Look up"}</button>
</form>
{termErr && <span id="term-err" role="alert" style={{display: "block", marginTop: "6px", color: "#8A3A22", fontSize: "14.5px"}}>{termErr}</span>}
<div style={{display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px"}}>
{TERM_SUGGESTIONS[lang].map((w) => <H as="button" key={w} onClick={() => lookupTerm(w)} style={{minHeight: "48px", background: "#FFFFFF", border: "2px solid #B9C6B8", borderRadius: "12px", padding: "8px 16px", fontWeight: "600", fontSize: "17px", cursor: "pointer"}} hover={{background: "#EAF2EB"}}>{w}</H>)}
</div>
<dl aria-live="polite" style={{display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))", gap: "12px", margin: "20px 0 0"}}>
{terms.map((g, __i) => (<React.Fragment key={__i}>
<div style={{background: "#FFFEFB", border: "1px solid #E2E8E0", borderRadius: "18px", padding: "18px"}}><dt style={{fontWeight: "700", color: "#254D43"}}>{g.term}</dt><dd style={{margin: "6px 0 0", fontSize: "15px", color: "#3D4A45"}}>{g.def}</dd></div>
</React.Fragment>))}
</dl>
</section>
</main>
</>
  );
}
