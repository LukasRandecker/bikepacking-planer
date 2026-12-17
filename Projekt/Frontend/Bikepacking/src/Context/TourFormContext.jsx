import { createContext } from "react";

import { EMPTY } from "./tourFormEmpty.js";

/** Nur das Context-Objekt, weil eine Datei, die Komponenten und anderes zugleich exportiert, Fast Refresh bricht. */
export const TourFormContext = createContext({
  ...EMPTY,
  setTourData: () => {},
  resetTourForm: () => {},
});
