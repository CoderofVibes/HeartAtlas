import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { CATALOG_BY_ID } from "../data/catalog";
import { Icon } from "./Icons";
import { MODES } from "./modes";
import { route } from "./router";
import { activeCondition, clearCondition, disease, drawer, hidden, pullAnnouncement, select, selectedEntry, sheet, theme, toggleLayer } from "./state";
import { Viewer } from "./Viewer";

function Modal({ label, onClose, children, drawerStyle = false }: { label: string; onClose: () => void; children: ComponentChildren; drawerStyle?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => { dialog.close(); if (trigger?.isConnected) trigger.focus(); };
  }, []);
  return <dialog ref={ref} class={drawerStyle ? "drawer-modal" : "about-modal"} aria-label={label}
    onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}>
    <div class="modal-body"><div class="modal-heading"><h2>{label}</h2><button class="icon-button" aria-label={"Close " + label}
      onClick={onClose}><Icon name="x" /></button></div>{children}</div></dialog>;
}
function Credits() {
  return <div class="credits"><p>3D heart and vessel geometry: HuBMAP Human Reference Atlas, CCF 3D Reference Object Library (Visible Human Female), models created by Kristen Browne, NIAID. Browne, K., Schlehlein, H., Herr II, B. W., Quardokus, E., Bueckle, A., Börner, K. (2022). HuBMAP CCF 3D Reference Object Library. Licensed CC BY 4.0. Modified for this project: the heart and its own vessels were extracted and combined into one file.</p>
    <p>The conduction system and autonomic nerves are schematic illustrations drawn by this project; they are not part of the scanned model. Rendered with three.js (MIT).</p>
    <p>This is an educational project. It is not medical advice.</p></div>;
}
export function App() {
  const [about, setAbout] = useState(false), [narrow, setNarrow] = useState(() => matchMedia("(max-width: 999px)").matches);
  const mode = MODES.find(m => m.id === route.value.mode) ?? MODES[0], entry = selectedEntry.value;
  const { leftPanel: LeftPanel, infoPanel: Info } = mode;
  useEffect(() => {
    const media = matchMedia("(max-width: 999px)");
    const resize = () => { setNarrow(media.matches); if (!media.matches) drawer.value = false; };
    media.addEventListener("change", resize);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && selectedEntry.value) select(null);
    };
    window.addEventListener("keydown", escape);
    return () => { media.removeEventListener("change", resize); window.removeEventListener("keydown", escape); };
  }, []);
  useEffect(() => {
    if (entry) {
      sheet.value = true;
      if (hidden.peek().has(entry.category)) toggleLayer(entry.category);
      if (entry.anchor) {
        const parent = CATALOG_BY_ID[entry.anchor.structureId].category;
        if (hidden.peek().has(parent)) toggleLayer(parent);
      }
    }
  }, [entry?.id]);
  return <div class="atlas">
    <a class="skip" href="#viewer" onClick={e => { e.preventDefault(); document.getElementById("viewer")?.focus(); }}>Skip to viewer</a>
    <header class="topbar"><div class="brand"><span class="brand-mark"><Icon name="atlas" size={26} /></span><h1>Heart Atlas</h1></div>
      <nav class="mode-tabs" aria-label="Atlas modes">{MODES.map(m => <a href={"#/" + m.id + (m.id === "conditions" && activeCondition.value ? "/" + activeCondition.value : "")} key={m.id}
        aria-current={m.id === mode.id ? "page" : undefined}><Icon name={m.icon} />{m.label}</a>)}</nav>
      <div class="top-actions">{disease.value && <div class="condition-chip">
        <a href={"#/conditions/" + disease.value.id} title={disease.value.name}>{disease.value.abbr || disease.value.name}</a>
        <button aria-label={"Clear active condition " + disease.value.name} onClick={clearCondition}><Icon name="x" size={15} /></button></div>}<button class="icon-button" title={"Use " + (theme.value === "dark" ? "light" : "dark") + " theme"}
        aria-label={"Use " + (theme.value === "dark" ? "light" : "dark") + " theme"}
        onClick={() => { theme.value = theme.value === "dark" ? "light" : "dark"; }}><Icon name={theme.value === "dark" ? "sun" : "moon"} /></button>
        <button class="about-button" onClick={() => setAbout(true)} aria-label="About Heart Atlas"><Icon name="info" /><span>About</span></button></div>
    </header>
    <div class="workspace">
      {!narrow && <aside class="sidebar" aria-label={mode.browserLabel ?? "Structures"}><LeftPanel /></aside>}
      <Viewer />
      <aside class={"info-panel" + (sheet.value ? " expanded" : "")} aria-label={mode.label + " information"}>
        {narrow && <button class="sheet-handle" aria-expanded={sheet.value} aria-controls="info-body" onClick={() => { sheet.value = !sheet.value; }}>
          <Icon name="book" size={17} /><span>{entry?.name ?? (mode.id === "explore" ? "Explore the heart" : mode.id === "conditions" ? disease.value?.name ?? "Conditions" : "Rhythm interpretation")}</span><Icon name="down" size={16} /></button>}
        <div id="info-body" hidden={narrow && !sheet.value}><Info /></div>
      </aside>
    </div>
    <div class="sr-only" aria-live="polite" aria-atomic="true">{pullAnnouncement.value || (entry ? entry.name + " selected." : (mode.id === "conditions" ? disease.value?.name ?? "Condition library" : mode.label))}</div>
    {narrow && drawer.value && <Modal label={mode.browserLabel ?? "Structures"} drawerStyle onClose={() => { drawer.value = false; }}><LeftPanel /></Modal>}
    {about && <Modal label="About Heart Atlas" onClose={() => setAbout(false)}><Credits /></Modal>}
  </div>;
}
