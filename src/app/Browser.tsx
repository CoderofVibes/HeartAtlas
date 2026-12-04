import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { CATALOG, CATALOG_BY_ID, CATEGORY_LABELS, CATEGORY_ORDER } from "../data/catalog";
import type { CatalogEntry, StructureCategory } from "../data/types";
import { Icon } from "./Icons";
import { hidden, select, selection, toggleLayer } from "./state";

function matches(entry: CatalogEntry, query: string) {
  return [entry.id, entry.name, entry.abbr ?? ""].some(s => s.toLowerCase().includes(query));
}
export function Browser() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<StructureCategory>>(() => new Set(["chamber", "valve", "great-artery"]));
  const root = useRef<HTMLDivElement>(null);
  const selected = selection.value;
  useLayoutEffect(() => {
    if (!selected) return;
    const category = CATALOG_BY_ID[selected].category;
    setExpanded(previous => previous.has(category) ? previous : new Set([...previous, category]));
    const frame = requestAnimationFrame(() => root.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" }));
    return () => cancelAnimationFrame(frame);
  }, [selected]);
  const query = search.trim().toLowerCase(), entries = query ? CATALOG.filter(e => matches(e, query)) : CATALOG;
  const [collapsedMatches, setCollapsedMatches] = useState<Set<StructureCategory>>(new Set());
  const changeSearch = (value: string) => { setSearch(value); setCollapsedMatches(new Set()); };
  const move = (event: KeyboardEvent, fromSearch = false) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) || (fromSearch && event.key !== "ArrowDown")) return;
    const rows = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".structure-row") ?? []);
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    if ((!fromSearch && index < 0) || !rows.length) return;
    const target = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 : index + (event.key === "ArrowDown" ? 1 : -1);
    rows[Math.max(0, Math.min(rows.length - 1, target))].focus();
    event.preventDefault();
  };
  return <div ref={root} class="browser">
    <div class="browser-head"><div class="section-heading"><h2>Structures</h2><span class="count">{entries.length}</span></div>
      <label class="search"><Icon name="search" /><span class="sr-only">Search structures by name, abbreviation or ID</span>
        <input type="search" name="structure-search" autocomplete="off" spellcheck={false} placeholder="Search structures…" value={search} onInput={e => changeSearch(e.currentTarget.value)}
          onKeyDown={e => move(e, true)} /></label>
    </div>
    <div class="structure-scroll" onKeyDown={e => move(e)}>
      {CATEGORY_ORDER.map(category => {
        const group = entries.filter(e => e.category === category);
        if (!group.length) return null;
        const open = query ? !collapsedMatches.has(category) : expanded.has(category), visible = !hidden.value.has(category);
        const toggle = () => {
          const next = new Set(query ? collapsedMatches : expanded);
          if (next.has(category)) next.delete(category); else next.add(category);
          (query ? setCollapsedMatches : setExpanded)(next);
        };
        const groupId = "structures-" + category;
        return <section key={category} class={'structure-group' + (visible ? "" : " layer-hidden")}>
          <div class="group-heading"><h3><button onClick={toggle} aria-expanded={open} aria-controls={open ? groupId : undefined}>
            <span class={'caret' + (open ? " open" : "")}><Icon name="right" size={13} /></span>{CATEGORY_LABELS[category]}
            <small>{group.length}</small></button></h3>
            <button class="icon-button eye" aria-label={`${visible ? "Hide" : "Show"} ${CATEGORY_LABELS[category]} layer`}
              title={visible ? "Hide layer" : "Show layer"} aria-pressed={visible} onClick={() => toggleLayer(category)}>
              <Icon name={visible ? "eye" : "eyeOff"} size={16} /></button></div>
          {open && <ul id={groupId}>{group.map(e => <li key={e.id}><button class="structure-row" aria-current={selected === e.id ? "true" : undefined}
            title={e.name} onClick={() => select(e.id)}><span class="row-name">{e.name}</span>
            <span class="row-meta">{e.abbr && <small>{e.abbr}</small>}{e.kind !== "mesh" && <small class="kind-tag">{e.kind}</small>}</span>
          </button></li>)}</ul>}
        </section>;
      })}
      {!entries.length && <div class="no-results"><h3>No matching structures</h3><p>Try a name such as “aorta” or an abbreviation such as “LV”.</p>
        <button class="text-button" onClick={() => changeSearch("")}>Clear search</button></div>}
    </div>
  </div>;
}
