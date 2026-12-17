import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "./pages/home.jsx";
import { DEMO } from "./lib/demo.js";

/** Nur die Startseite im ersten Bundle, weil Leaflet sonst mitgeladen wird, obwohl sie keine Karte zeigt. */
const page = (load) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "overview", lazy: page(() => import("./pages/overview.jsx")) },
      { path: "tour/:id", lazy: page(() => import("./pages/tour.jsx")) },
      // Im Demo-Modus gibt es die Kontoseite nicht, weil sie ohne Server nichts zu zeigen haette und so auch nicht gebaut wird.
      ...(DEMO
        ? []
        : [{ path: "user", lazy: page(() => import("./pages/user.jsx")) }]),
      { path: "*", lazy: page(() => import("./pages/Error.jsx")) },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
