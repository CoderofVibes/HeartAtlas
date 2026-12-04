import { effect, signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { CATALOG, CATALOG_BY_ID } from "../../data/catalog";
import type { Disease, DiseaseCategory } from "../../data/types";
import { DISEASES, DISEASE_BY_ID, getSource, getStructureContent, RHYTHM_BY_ID } from "../../app/content";
import { Icon } from "../../app/Icons";
import { InfoPanel, PullButton, StructureInfo } from "../../app/InfoPanel";
import type { AtlasMode } from "../../app/modes";
import { disease, drawer, select, selectedEntry, sheet, viewer } from "../../app/state";
import { territory } from "./territory";
import { showCondition } from "./scene";
import "./styles.css";

const categories: Record<DiseaseCategory, string> = {
  coronary: "Coronary artery disease", "heart-failure-cardiomyopathy": "Heart failure and cardiomyopathy",
  valvular: "Valvular disease", "arrhythmia-conduction": "Arrhythmias and conduction",
  congenital: "Congenital heart disease", "pericardial-inflammatory": "Pericardial and inflammatory", vascular: "Vascular",
};
const treated = signal(true), markerId = signal<string | null>(null);
effect(() => { disease.value; treated.value = true; markerId.value = null; });

function Library() {
  const [search, setSearch] = useState("");
  const query = search.toLowerCase().trim();
  const matches = DISEASES.filter(d => [d.name, d.id, d.abbr, ...(d.aka ?? [])].some(s => s?.toLowerCase().includes(query)));
  return <div class="browser"><div class="browser-head"><div class="section-heading"><h2>Conditions</h2><span class="count">{matches.length}</span></div>
    <label class="search"><Icon name="search"/><span class="sr-only">Search conditions</span>
      <input type="search" name="condition-search" placeholder="Search conditions…" autocomplete="off" spellcheck={false}
        value={search} onInput={e => setSearch(e.currentTarget.value)} /></label></div>
    <div class="structure-scroll">{Object.entries(categories).map(([key, label]) => {
      const rows = matches.filter(d => d.category === key);
      return rows.length > 0 && <section key={key} class="structure-group disease-group"><h3>{label}</h3><ul>
        {rows.map(d => <li key={d.id}><a class="structure-row" href={"#/conditions/" + d.id}
          onClick={() => { drawer.value = false; sheet.value = true; }} aria-current={d.id === disease.value?.id ? "page" : undefined}>
          <span class="row-name">{d.name}</span><small>{d.abbr}</small></a></li>)}</ul></section>;
    })}{!matches.length && <p class="no-results">No matching conditions.</p>}</div></div>;
}

function Scene() {
  const host = useRef<HTMLDivElement>(null);
  const d = disease.value, engine = viewer.value, enabled = treated.value, selected = selectedEntry.value;
  useLayoutEffect(() => {
    if (!engine?.specimen || !d || selected) return;
    const region = territory(engine.specimen.anatomy, d);
    // Coronary territories and Takotsubo turn toward the lesion; every other condition returns to the anterior view.
    engine.frameTerritory(region.coronaryWeight || d.id === "takotsubo-cardiomyopathy" ? region.centroid : undefined);
  }, [engine, d, selected]);
  useLayoutEffect(() => {
    if (!engine || !d || !enabled || !host.current) return;
    return showCondition(engine, d, host.current, id => { markerId.value = id; sheet.value = true; }, !selected);
  }, [engine, d, enabled, selected]);
  return <div class="lesion-labels" ref={host} />;
}

function List({ items }: { items?: string[] }) {
  return items?.length ? <ul>{items.map(item => <li key={item}>{item}</li>)}</ul> : null;
}
function Comparison() {
  return <div class="comparison" role="group" aria-label="Compare heart appearance">{[false, true].map(on =>
    <button aria-pressed={treated.value === on} onClick={() => { treated.value = on; markerId.value = null; }}>{on ? "Condition" : "Healthy"}</button>)}</div>;
}

function Overview({ d }: { d: Disease }) {
  const ref = useRef<HTMLDivElement>(null);
  const marker = d.markers.find(m => m.id === markerId.value);
  useLayoutEffect(() => { if (marker) ref.current?.scrollTo(0, 0); }, [marker]);
  const sections: [string, ComponentChildren][] = [
    ["Pathophysiology", d.pathophysiology.map(p => <p key={p}>{p}</p>)],
    ["Causes and risk factors", <List items={d.etiology} />], ["Symptoms", <List items={d.symptoms} />],
    ["Signs", <List items={d.signs} />], ["Hemodynamics", d.hemodynamics?.length && <List items={d.hemodynamics} />],
    ["Workup", <table><thead><tr><th>Test</th><th>Finding</th></tr></thead><tbody>{d.diagnostics.map(row =>
      <tr key={row.test}><th scope="row">{row.test}</th><td>{row.finding}</td></tr>)}</tbody></table>],
    ["Treatment", d.treatment.map(({ category, items }) => <div key={category}><h4>{category[0].toUpperCase() + category.slice(1)}</h4><List items={items} /></div>)],
    ["Complications", <List items={d.complications} />], ["High-yield pearls", <List items={d.pearls} />],
    ["Typical vitals", d.vitals && <dl class="supply">{Object.entries(d.vitals).map(([key, value]) => <div key={key}>
      <dt>{{ heartRate: "Heart rate", bloodPressure: "Blood pressure", spo2: "SpO₂", other: "Other findings" }[key]}</dt><dd>{value}</dd></div>)}</dl>],
    ["Rhythm", d.rhythmIds.map(id => <div class="rhythm-link" key={id}><span>{RHYTHM_BY_ID[id].name}</span>
      <a class="inline-action" href={"#/heartbeat/" + id} aria-label={"See " + RHYTHM_BY_ID[id].name + " beat"}>See it beat</a></div>)],
    ["Heart sounds", <><p>{d.auscultation.description}</p>{!!d.auscultation.murmurs.length && <table><thead><tr><th>Murmur</th><th>Features</th></tr></thead>
      <tbody>{d.auscultation.murmurs.map(m => <tr key={m.name}><th scope="row">{m.name}</th><td>{m.phase} {m.timing}, {m.shape}, grade {m.grade}/6,
        {" "}{m.pitch} pitch{m.quality && ", " + m.quality}. Best at {m.bestHeardAt}.{m.radiation && " " + m.radiation}{m.maneuvers && " " + m.maneuvers}</td></tr>)}</tbody></table>}</>],
    ["Affected structures", <><div class="chips">{d.affected.map(e => <button class="chip" key={e.structureId} onClick={() => select(e.structureId)}>
      {CATALOG_BY_ID[e.structureId].name}<Icon name="right" size={13}/></button>)}</div>
      <label class="field">Inspect any structure<select value="" onChange={e => { if (e.currentTarget.value) select(e.currentTarget.value); }}>
        <option value="">Choose a structure…</option>{CATALOG.map(e => <option value={e.id} key={e.id}>{e.name}</option>)}</select></label></>],
    ["Sources", <ol class="sources">{d.sourceIds.map(id => { const s = getSource(id)!;
      return <li key={id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.citation}</a> : s.citation}</li>; })}</ol>],
  ];
  return <div class="info-scroll" ref={ref}><article class="details condition-details">
    <span class="category-chip">{categories[d.category]}</span><h2>{d.name}</h2>{d.abbr && <p class="aliases">{d.abbr}</p>}
    <p class="summary">{d.summary}</p><Comparison />
    {marker && <section class="marker-detail" aria-live="polite"><h3>{marker.label}</h3><p>{marker.description}</p></section>}
    <label class="section-jump">Jump to section<select aria-label="Jump to condition section" value="" onChange={e => {
      const node = ref.current?.querySelector<HTMLElement>("#section-" + e.currentTarget.value);
      node?.focus({ preventScroll: true }); node?.scrollIntoView({ block: "start" }); e.currentTarget.value = "";
    }}><option value="">Select section…</option>{sections.map(([name, content], i) => content && <option value={i}>{name}</option>)}</select></label>
    {sections.map(([name, content], i) => content && <section class="content-section" key={name} id={"section-" + i} tabIndex={-1}><h3>{name}</h3>{content}</section>)}
  </article></div>;
}

function Panel() {
  const d = disease.value, entry = selectedEntry.value;
  if (!d && entry) return <InfoPanel />;
  if (!d) return <article class="welcome"><div class="panel-symbol"><Icon name="book" /></div><h2>Conditions</h2>
    <p>Choose a condition to see where it affects the heart and how those changes explain the clinical findings.</p></article>;
  if (!entry) return <Overview key={d.id} d={d} />;
  const effect = d.affected.find(item => item.structureId === entry.id);
  return <div class="info-scroll" key={entry.id}><article class="details condition-details">
    <h2>{entry.name} in {d.name}</h2>
    <PullButton />
    {effect ? <><p class="aliases">{effect.role === "primary" ? "Primary" : "Secondary"} involvement · Severity {effect.severity}/3</p>
      <p class="summary">{effect.effect}</p><section class="content-section"><h3>Symptoms and signs</h3><List items={effect.symptoms}/></section></> :
      <><h3 class="content-section">Not directly affected in {d.name}</h3><p>{getStructureContent(entry.id)?.summary}</p></>}
    <button class="text-button" onClick={() => select(null)}>Back to overview</button>
    <details><summary>Normal anatomy and function</summary><StructureInfo embedded /></details>
  </article></div>;
}

export const conditions: AtlasMode = {
  id: "conditions", label: "Conditions", icon: "book", browserLabel: "Condition library", leftPanel: Library, infoPanel: Panel, scene: Scene,
  validate: s => !s.length || (s.length <= 2 && Object.hasOwn(DISEASE_BY_ID, s[0]) && (s.length === 1 || Object.hasOwn(CATALOG_BY_ID, s[1]))),
  onPick: id => { if (disease.peek()) select(id); },
};
