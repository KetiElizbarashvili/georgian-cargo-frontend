import React, { useState } from "react";
import { Spinner } from "react-bootstrap";
import { useGoogleLogin } from "@react-oauth/google";

/**
 * Isolated so useGoogleLogin is only mounted when Google OAuth is configured.
 */
const GoogleLoginButton = ({ onToken, disabled }) => {
  const [processing, setProcessing] = useState(false);

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setProcessing(true);
      Promise.resolve(onToken(tokenResponse.access_token)).finally(() =>
        setProcessing(false)
      );
    },
  });

  return (
    <button
      type="button"
      className="gc-auth-social__btn gc-auth-social__btn--google"
      onClick={() => login()}
      disabled={disabled || processing}
    >
      {processing ? (
        <Spinner animation="border" size="sm" />
      ) : (
        <>
          <i className="fab fa-google" aria-hidden="true"></i>
          Google
        </>
      )}
    </button>
  );
};

export default GoogleLoginButton;
