import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import { CATALOG_BY_ID, CATEGORY_LABELS } from "../data/catalog";
import { getSource, getStructureContent } from "./content";
import { Icon } from "./Icons";
import { disease, pulledIds, select, selectedEntry, status, viewer } from "./state";

function Section({ name, children }: { name: string; children: ComponentChildren }) {
  return <section class="content-section"><h3>{name}</h3>{children}</section>;
}
function Paragraphs({ name, items }: { name: string; items?: string[] }) {
  return items?.length ? <Section name={name}>{items.map((item, i) => <p key={i}>{item}</p>)}</Section> : null;
}
function Chips({ ids, tone }: { ids: string[]; tone?: string }) {
  return <div class="chips">{ids.map(id => <button key={id} class={"chip " + (tone ?? "")}
    onClick={() => select(id)}>{CATALOG_BY_ID[id]?.name ?? id}<Icon name="right" size={13} /></button>)}</div>;
}
function Welcome() {
  return <article class="welcome">
    <div class="panel-symbol"><Icon name="cursor" size={23} /></div>
    <h2>Explore the heart</h2>
    <p>Select a structure on the model or in the list to bring it into focus.</p>
    <section class="starting"><h3>Suggested starting points</h3>
      {["left_ventricle", "aortic_valve", "left_anterior_descending_artery", "sinoatrial_node"].map(id => {
        const e = CATALOG_BY_ID[id];
        return <button class="suggestion" key={id} onClick={() => select(id)}>
          <i class={"category-dot " + e.category} /><span>{e.name}<small>{CATEGORY_LABELS[e.category]}{e.kind === "schematic" && " · Schematic"}</small></span>
          <Icon name="arrow" size={16} /></button>;
      })}
    </section>
    <section class="navigation-help"><h3>Viewer controls</h3><dl>
      <dt>Rotate</dt><dd>Drag or arrow keys</dd><dt>Zoom</dt><dd>Scroll or <kbd>+</kbd> <kbd>−</kbd></dd>
      <dt>Pan</dt><dd>Right-drag or Shift + arrows</dd><dt>Reset view</dt><dd><kbd>0</kbd></dd>
      <dt>Clear selection</dt><dd><kbd>Esc</kbd></dd>
      <dt>Pull a part out:</dt><dd>Ctrl + drag · Put it back: double-click</dd>
    </dl></section>
  </article>;
}
export function InfoPanel() { return <StructureInfo embedded={false} />; }
export function PullButton() {
  const entry = selectedEntry.value;
  if (entry?.kind !== "mesh") return null;
  const pulled = pulledIds.value.has(entry.id);
  return <button class="text-button" disabled={status.value !== "ready"}
    onClick={() => pulled ? viewer.value?.putBack(entry.id) : viewer.value?.pullOut(entry.id)}>
    {pulled ? "Put back" : "Pull out"}</button>;
}
export function StructureInfo({ embedded }: { embedded: boolean }) {
  const entry = selectedEntry.value;
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { ref.current?.scrollTo(0, 0); }, [entry?.id]);
  const c = entry && getStructureContent(entry.id);
  return <div ref={ref} class={embedded ? "normal-structure" : "info-scroll"}>{!entry ? <Welcome /> : <article class="details">
    <div class="detail-top"><span class="category-chip"><i class={"category-dot " + entry.category} />{CATEGORY_LABELS[entry.category]}</span>
      {!embedded && <button class="icon-button" aria-label="Clear selection" title="Clear selection" onClick={() => select(null)}><Icon name="x" /></button>}</div>
    <h2>{entry.name}</h2>
    {!embedded && <PullButton />}
    {(entry.abbr || c?.latin) && <p class="aliases">{entry.abbr && <strong>{entry.abbr}</strong>}{c?.latin && <i>{c.latin}</i>}</p>}
    {!!c?.aka?.length && <p class="aliases">Also called {c.aka.join(", ")}.</p>}
    {entry.kind === "schematic" && <p class="schematic-note"><Icon name="info" size={16} />Schematic illustration</p>}
    {entry.kind === "landmark" && <p class="landmark-note"><Icon name="focus" size={16} />Landmark pin</p>}
    {!c ? <p class="pending">Details are on the way</p> : <>
      <p class="summary">{c.summary}</p>
      {!embedded && disease.value && <a class="inline-action" href={"#/conditions/" + disease.value.id + "/" + entry.id}>View in {disease.value.name}</a>}
      <Paragraphs name="Anatomy" items={c.anatomy} /><Paragraphs name="Function" items={c.function} />
      {c.bloodFlow && <Section name="Blood flow">
        {c.bloodFlow.receivesFrom.length > 0 && <><h4>Receives from</h4><Chips ids={c.bloodFlow.receivesFrom} tone={c.bloodFlow.oxygenation} /></>}
        {c.bloodFlow.sendsTo.length > 0 && <><h4>Sends to</h4><Chips ids={c.bloodFlow.sendsTo} tone={c.bloodFlow.oxygenation} /></>}
        <p class="flow-note">{c.bloodFlow.oxygenation[0].toUpperCase() + c.bloodFlow.oxygenation.slice(1)} blood</p>
        {c.bloodFlow.note && <p>{c.bloodFlow.note}</p>}
      </Section>}
      {c.supply && <Section name="Supply"><dl class="supply">{Object.entries(c.supply).map(([key, value]) =>
        <div key={key}><dt>{key[0].toUpperCase() + key.slice(1)}</dt><dd>{value}</dd></div>)}</dl></Section>}
      {!!c.facts.length && <Section name="Key numbers"><table><caption class="sr-only">Key numbers for {entry.name}</caption><tbody>
        {c.facts.map((f, i) => <tr key={i}><th scope="row">{f.label}</th><td>{f.value}{f.note && <small>{f.note}</small>}</td></tr>)}
      </tbody></table></Section>}
      <Paragraphs name="Clinical correlations" items={c.clinical} /><Paragraphs name="Exam and imaging" items={c.examAndImaging} />
      {c.modelNote && <Section name="Model note"><p>{c.modelNote}</p></Section>}
      {!!c.related.length && <Section name="Related structures"><Chips ids={c.related} /></Section>}
      {!!c.sourceIds.length && <Section name="Sources"><ol class="sources">{c.sourceIds.map(id => {
        const source = getSource(id);
        return source && <li key={id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.citation}</a> : source.citation}</li>;
      })}</ol></Section>}
    </>}
  </article>}</div>;
}
