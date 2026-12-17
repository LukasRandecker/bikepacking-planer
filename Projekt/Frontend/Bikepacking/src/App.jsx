import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";

import NavBar from "./components/NavBar/NavBar.jsx";
import Footer from "./components/Footer/Footer.jsx";
import DemoNotice from "./components/DemoNotice/DemoNotice.jsx";
import Login_Popup from "./components/Popups/Login.jsx";

import { UserContext } from "./Context/UserContext.jsx";
import { TourFormProvider } from "./Context/TourFormProvider.jsx";
import { DEMO } from "./lib/demo.js";
import api from "./lib/api.js";

function App() {
  /** Der Client fragt den Server einmal beim Start, weil der Token im httpOnly-Cookie für JavaScript unlesbar ist und eine Id im sessionStorage nur eine Behauptung wäre. */
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const [loginReason, setLoginReason] = useState(null);

  useEffect(() => {
    let cancelled = false;

    // Ohne Server gibt es keine Sitzung, nach der man fragen koennte.
    if (DEMO) {
      setChecking(false);
      return;
    }

    // Ohne das sichtbare `signed_in` ist sicher niemand angemeldet, und die Frage an den Server, die nur ein 401 erzeugt hätte, entfällt.
    if (!document.cookie.split("; ").some((c) => c.startsWith("signed_in="))) {
      setUser(null);
      setChecking(false);
      return;
    }

    api
      .get("/users/me")
      .then(({ data }) => {
        if (!cancelled) setUser(data);
      })
      .catch(() => {
        // Der Hinweis war da, der Token aber abgelaufen oder ungültig.
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /** Die eine Türsteher-Funktion, die Nicht-Eingeloggten den Dialog samt Grund zeigt statt eines Formulars, das nichts speichern könnte. */
  const requireLogin = useCallback(
    (reason) => {
      // Im Demo-Modus geht alles ohne Konto, und was eines bräuchte, ist gar nicht erst in der Oberfläche.
      if (DEMO || user) return true;
      setLoginReason(reason || "Log in to use this part of the sheet.");
      return false;
    },
    [user]
  );

  const logout = useCallback(async () => {
    if (DEMO) return;
    try {
      await api.post("/users/logout");
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, setUser, requireLogin, logout, checking }),
    [user, requireLogin, logout, checking]
  );

  return (
    <UserContext.Provider value={value}>
      <TourFormProvider>
        {/* Ein Klick auf eine Tour landet oben, Zurück stellt die alte Position wieder her, und ein `#anker` gewinnt gegen beides. */}
        <ScrollRestoration />

        <div className="sheet-shell">
          <a
            href="#main"
            className="c-btn c-btn--clay c-skip"
          >
            Skip to content
          </a>
          <NavBar />
          {DEMO ? <DemoNotice /> : null}
          <main id="main" className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>

        {loginReason !== null && !DEMO ? (
          <Login_Popup
            loginMessage={loginReason}
            onClose={() => setLoginReason(null)}
            onLoginSuccess={(userData) => {
              setUser(userData);
              setLoginReason(null);
            }}
          />
        ) : null}
      </TourFormProvider>
    </UserContext.Provider>
  );
}

export default App;
