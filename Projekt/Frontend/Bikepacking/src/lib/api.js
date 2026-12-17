import axios from "axios";

import { DEMO } from "./demo.js";
import localAdapter from "./api.local.js";

/** Die einzige Stelle mit der Serveradresse (`VITE_API_URL`), damit sie nicht wieder in zwanzig Dateien steht. */
const serverUrl = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3030"
).replace(/\/+$/, "");

/** Im Demo-Modus beantwortet ein eigener Axios-Adapter die Aufrufe im Browser (siehe `api.local.js`), damit sich an keiner Aufrufstelle etwas aendert. */
const api = axios.create({
  baseURL: DEMO ? "" : `${serverUrl}/bikepacking`,
  withCredentials: !DEMO,
  adapter: DEMO ? localAdapter : undefined,
});

// Was der Express-Server ausliefert. Alles andere gehört dem Frontend.
const SERVER_PATHS = ["/images/", "/files/"];

/** Haengt die Serveradresse nur an Server-Pfade, weil die Demo-Blattbilder unter `/IMG/...` im Frontend liegen. */
export const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  // Ohne Server gibt es keine Adresse, die man davorsetzen koennte.
  if (DEMO) return path;
  return SERVER_PATHS.some((prefix) => path.startsWith(prefix))
    ? `${serverUrl}${path}`
    : path;
};

/** Ersatztext fuer Netzwerkfehler ohne `response`, der den Port nur ausserhalb der Demo nennt, weil es ihn dort nicht gibt. */
const NO_ANSWER = DEMO
  ? "Something in this browser demo did not answer. Reload the page and try again."
  : "The server did not answer. Check that it is running on port 3030.";

export const errorMessage = (err, fallback) =>
  err?.response?.data?.message || (err?.response ? fallback : NO_ANSWER);

export default api;
