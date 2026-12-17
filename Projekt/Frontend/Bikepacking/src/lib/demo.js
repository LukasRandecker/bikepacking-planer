/** Die einzige Stelle, an der gefragt wird, ob es einen Server gibt (`VITE_DEMO=true` heisst nein), damit keine Komponente eine eigene Pruefung schreibt. */
export const DEMO = import.meta.env.VITE_DEMO === "true";

/** Die Links im Demo-Streifen, damit das Backend auch ohne laufenden Server pruefbar ist. */
export const REPO_URL = "https://github.com/LukasRandecker/bikepacking-planer";
export const API_SPEC_URL = "/openapi.json";
