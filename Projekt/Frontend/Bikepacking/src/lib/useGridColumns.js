import { useSyncExternalStore } from "react";

/** Die Breakpoints stehen doppelt (Tailwind `sm` und `xl` am Raster und als Media Query hier), damit die Kachelzahl an die Spaltenzahl gekoppelt ist, also beide zusammen ändern. */
const QUERIES = [
  { columns: 3, query: "(min-width: 1280px)" },
  { columns: 2, query: "(min-width: 640px)" },
];

const read = () => {
  if (typeof window === "undefined" || !window.matchMedia) return 3;
  const hit = QUERIES.find(({ query }) => window.matchMedia(query).matches);
  return hit ? hit.columns : 1;
};

const subscribe = (onChange) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};

  const lists = QUERIES.map(({ query }) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));

  // `resize` als zweites Signal, weil ältere Safari-Versionen `change` auf MediaQueryList nicht kennen.
  window.addEventListener("resize", onChange);

  return () => {
    lists.forEach((list) => list.removeEventListener("change", onChange));
    window.removeEventListener("resize", onChange);
  };
};

export default function useGridColumns() {
  return useSyncExternalStore(subscribe, read, () => 3);
}

/** Die größte Kachelzahl bis `max`, bei der die letzte Zeile voll ist. */
export function fullRows(columns, max = 10) {
  return Math.max(columns, Math.floor(max / columns) * columns);
}
