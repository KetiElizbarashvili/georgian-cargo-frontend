import React, { useMemo, useRef } from "react";
import AuthContext from "./AuthContext";
import { useAuthentication } from "hooks";
import Cookies from "universal-cookie";

// Read cookies once synchronously at module level (before any render).
// This avoids subscribing to useCookies, which would cause re-render loops.
function readInitialAuth() {
  const c = new Cookies().getAll();
  return {
    accessToken:  c.accessToken  || null,
    refreshToken: c.refreshToken || null,
    isLoggedIn:   c.isLoggedIn === true || c.isLoggedIn === "true" || false,
    accountType:  c.accountType  || false,
    routes:       c.routes       || [],
    accountId:    c.accountId    || null,
    staff:        c.staff        || null,
    sourceCountry:c.sourceCountry|| null,
  };
}

const track = (name) => {
  if (typeof window !== "undefined") {
    window.__rc = window.__rc || {};
    window.__rc[name] = (window.__rc[name] || 0) + 1;
    if (window.__rc[name] > 15) {
      console.error(`LOOP: ${name} rendered ${window.__rc[name]} times`, new Error().stack);
    }
  }
};

const AuthContextProvider = ({ children }) => {
  track("AuthContextProvider");
  // Stable initial state — never re-read from cookies after mount.
  const initialAuthRef = useRef(null);
  if (initialAuthRef.current === null) {
    initialAuthRef.current = readInitialAuth();
  }

  const authObj = useAuthentication(initialAuthRef.current);
  const { auth } = authObj;

  // Memoize so context consumers only re-render when auth reference changes.
  const contextValue = useMemo(
    () => ({ auth, setAuth: authObj.setAuth }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auth]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export default AuthContextProvider;
