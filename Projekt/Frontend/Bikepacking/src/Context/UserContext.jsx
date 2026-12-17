import { createContext } from "react";

/** `user` kommt aus `GET /users/me` statt aus dem Browserspeicher, weil der Sitzungs-Token im httpOnly-Cookie liegt, und `requireLogin(grund)` ist die eine Stelle für den Login-Dialog. */
export const UserContext = createContext({
  user: null,
  setUser: () => {},
  requireLogin: () => false,
  logout: async () => {},
  checking: true,
});
