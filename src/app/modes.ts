import type { ComponentType } from "preact";
import { heartbeat } from "../features/heartbeat";
import { conditions } from "../features/conditions";
import { Browser } from "./Browser";
import { InfoPanel } from "./InfoPanel";
import type { IconName } from "./Icons";
import { validExplore, type RouteDefinition } from "./router";
import { select } from "./state";

export interface AtlasMode extends RouteDefinition {
  label: string;
  icon: IconName;
  leftPanel: ComponentType;
  infoPanel: ComponentType;
  browserLabel?: string;
  scene?: ComponentType;
  strip?: ComponentType;
  onPick?: (id: string | null) => void;
}
/** Register a mode's panels, optional route validator, and enter/leave hooks here. */
export const MODES: AtlasMode[] = [
  { id: "explore", label: "Explore", icon: "explore", leftPanel: Browser, infoPanel: InfoPanel, validate: validExplore, onPick: select },
  conditions, heartbeat,
];
