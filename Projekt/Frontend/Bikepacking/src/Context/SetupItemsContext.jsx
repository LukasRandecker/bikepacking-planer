import { createContext } from "react";

/** Allein in dieser Datei, weil Fast Refresh sonst beim Speichern den Zustand verliert (`react-refresh/only-export-components`). */
export const SetupItemsContext = createContext(null);
