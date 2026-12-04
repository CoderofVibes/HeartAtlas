import { useEffect, useRef, useState } from "preact/hooks";
import { VIEWS } from "../engine/camera";
import { PLANES, type CutPlane } from "../engine/geometry";
import { Icon, type IconName } from "./Icons";
import { cut, labels, pulledIds, quality, viewer, viewName, xray } from "./state";

const title = (s: string) => s[0].toUpperCase() + s.slice(1);
type Menu = "view" | "cutaway" | "quality";
export function Toolbar() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const close = () => {
    host.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
    setMenu(null);
  };
  useEffect(() => {
    if (!menu) return;
    host.current?.querySelector<HTMLElement>(".tool-menu select, .tool-menu button")?.focus();
    const outside = (e: PointerEvent) => { if (!host.current?.contains(e.target as Node)) setMenu(null); };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape, true); };
  }, [menu]);
  const trigger = (key: Menu, name: string, icon: IconName, active = false) =>
    <button class={"tool " + (active ? "active" : "")} aria-label={name} title={name}
      aria-expanded={menu === key} aria-controls={menu === key ? "tool-menu" : undefined}
      onClick={() => setMenu(menu === key ? null : key)}><Icon name={icon} /><span class="tool-text">{name}</span><i class="menu-caret"><Icon name="down" size={12} /></i></button>;
  return <div class="toolbar-wrap" ref={host} onFocusOut={e => {
    if (e.relatedTarget && !host.current?.contains(e.relatedTarget as Node)) setMenu(null);
  }}>
    <div class="toolbar" role="group" aria-label="Viewer tools">
      {trigger("view", "View", "explore")}
      <button class="tool" title="X-ray" aria-label="X-ray" aria-pressed={xray.value} onClick={() => { xray.value = !xray.value; setMenu(null); }}>
        <Icon name="layers" /><span class="tool-text">X-ray</span></button>
      {trigger("cutaway", "Cutaway", "cut", !!cut.value.plane)}
      <button class="tool" title="Labels" aria-label="Structure labels" aria-pressed={labels.value === "on"}
        onClick={() => { labels.value = labels.value === "on" ? "off" : "on"; setMenu(null); }}><Icon name="label" /><span class="tool-text">Labels</span></button>
      <span class="tool-divider" />
      <button class="tool reassemble" title="Reassemble" disabled={!pulledIds.value.size} onClick={() => { viewer.value?.reassemble(); setMenu(null); }}>
        <Icon name="reassemble" /><span>Reassemble</span></button>
      <button class="tool compact" title="Reset view (0)" aria-label="Reset view" onClick={() => { viewer.value?.view("reset"); setMenu(null); }}><Icon name="reset" /></button>
      {trigger("quality", "Quality", "quality")}
    </div>
    {menu && <section id="tool-menu" class={"tool-menu menu-" + menu} aria-label={title(menu)}>
      {menu === "view" && <><h3>View preset</h3>{VIEWS.map(v => <button key={v} class="menu-option" aria-pressed={viewName.value === v}
        onClick={() => { viewer.value?.view(v); close(); }}>{title(v)}{viewName.value === v && <Icon name="check" size={16} />}</button>)}</>}
      {menu === "quality" && <><h3>Render quality</h3>{(["high", "low"] as const).map(q => <button key={q}
        class="menu-option" aria-pressed={quality.value === q} onClick={() => { quality.value = q; close(); }}>
        {title(q)}{quality.value === q && <Icon name="check" size={16} />}</button>)}</>}
      {menu === "cutaway" && <><h3>Cutaway</h3><label class="field">Plane<select value={cut.value.plane ?? ""}
        onChange={e => { cut.value = { plane: (e.currentTarget.value || null) as CutPlane | null, depth: 0, flip: false }; }}>
        <option value="">Off</option>{PLANES.map(p => <option key={p} value={p}>{title(p)}</option>)}</select></label>
        <label class="field"><span class="spread">Depth<output>{Math.round(cut.value.depth * 100)}%</output></span>
          <input type="range" min="-100" max="100" step="1" value={Math.round(cut.value.depth * 100)} disabled={!cut.value.plane}
            onInput={e => { cut.value = { ...cut.value, depth: Number(e.currentTarget.value) / 100 }; }} /></label>
        <button class="flip" aria-pressed={cut.value.flip} disabled={!cut.value.plane} onClick={() => { cut.value = { ...cut.value, flip: !cut.value.flip }; }}>
          <Icon name="flip" size={16} />Flip plane</button></>}
    </section>}
  </div>;
}
