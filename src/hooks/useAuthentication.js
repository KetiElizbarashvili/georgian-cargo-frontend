import { useState, useCallback, useRef } from "react";
import Cookies from "universal-cookie";
import moment from "moment";

const PERSISTENT = ["refreshToken"];
const ALL_KEYS = ["accessToken", "refreshToken", "isLoggedIn", "accountType", "routes", "accountId", "staff", "sourceCountry"];

// Use the universal-cookie instance directly — no react-cookie subscription,
// so cookie writes never trigger re-renders of AuthContextProvider.
const cookieJar = new Cookies();

const track = (name) => {
  if (typeof window !== "undefined") {
    window.__rc = window.__rc || {};
    window.__rc[name] = (window.__rc[name] || 0) + 1;
    if (window.__rc[name] > 15) {
      console.error(`LOOP: ${name} rendered ${window.__rc[name]} times`, new Error().stack);
    }
  }
};

const useAuthentication = (defaultAuth) => {
    track("useAuthentication");
    const [auth, setAuth] = useState(defaultAuth);
    // Keep a stable ref to the cookie jar so useCallback has no deps.
    const jarRef = useRef(cookieJar);

    const setAuthCookies = useCallback((data) => {
        const jar = jarRef.current;
        const config = { path: "/" };
        if (!data || Object.keys(data).length === 0) {
            // Logout — remove all auth cookies
            for (const key of ALL_KEYS) {
                jar.remove(key, config);
            }
            setAuth({
                accessToken: null, refreshToken: null, isLoggedIn: false,
                accountType: false, routes: [], accountId: null, staff: null, sourceCountry: null,
            });
        } else {
            for (const key in data) {
                const cfg = PERSISTENT.includes(key)
                    ? { ...config, expires: moment().add(30, "days").toDate() }
                    : config;
                jar.set(key, data[key], cfg);
            }
            setAuth(data);
        }
    }, []);

    return { auth, setAuth: setAuthCookies };
};

export default useAuthentication;
