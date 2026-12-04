import { render } from "preact";
import { App } from "./app/App";
import { MODES } from "./app/modes";
import { startRouter } from "./app/router";
import "./app/tokens.css";
import "./app/styles.css";

const stopRouter = startRouter(MODES);
const root = document.getElementById("app")!;
render(<App />, root);
if (import.meta.hot) import.meta.hot.dispose(() => { stopRouter(); render(null, root); });
