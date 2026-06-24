import React from "react";
import ReactDOM from "react-dom";
import "./index.css";
import { App } from "components/App";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { CookiesProvider } from 'react-cookie';

ReactDOM.render(
  <CookiesProvider>
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </CookiesProvider>,
  document.getElementById("root")
);
