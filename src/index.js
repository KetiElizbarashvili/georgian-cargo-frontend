import React from "react";
import ReactDOM from "react-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./index.css";
import { App } from "components/App";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { CookiesProvider } from "react-cookie";
import { googleClientId, isGoogleAuthEnabled } from "utils/oauthConfig";

const root = (
  <CookiesProvider>
    {isGoogleAuthEnabled ? (
      <GoogleOAuthProvider clientId={googleClientId}>
        <App />
      </GoogleOAuthProvider>
    ) : (
      <App />
    )}
  </CookiesProvider>
);

ReactDOM.render(root, document.getElementById("root"));
