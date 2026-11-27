import React, { useState } from "react";
import useRequest from "hooks/useRequest";
import forgotPassword from "requests/forgotPassword.js";
import { history } from "components/History";
import { toast } from "react-toastify";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import backURL from "utils/backURL";

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [submit, isSubmitting] = useRequest(forgotPassword);
  const loginPath = history.location.pathname.replace("forgot-password", "login");

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    submit({ email, remember_token: true })
      .then(() => {
        toast.success("If we have this email on file, you will receive a reset link shortly.");
        history.replace(backURL());
      })
      .catch(() => {});
  };

  return (
    <div className="gc-auth-form">
      <div className="gc-auth-form__brand">
        <img src="/logo2.png" alt="Georgian Cargo" className="gc-auth-form__logo" width="140" height="44" />
        <p className="gc-auth-form__eyebrow">Password recovery</p>
        <h2 className="gc-auth-form__title">Forgot password?</h2>
        <p className="gc-auth-form__subtitle">
          Enter your email address and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={onSubmit}>
        <div className="gc-auth-form__field">
          <label className="gc-auth-form__label" htmlFor="forgotEmail">Email address</label>
          <input
            type="email"
            id="forgotEmail"
            name="email"
            value={email}
            placeholder="you@example.com"
            className="gc-auth-form__input"
            required
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button type="submit" className="gc-auth-form__submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner animation="border" size="sm" /> : "Send reset link"}
        </button>
      </form>

      <p className="gc-auth-form__footer">
        Remembered it?{" "}
        <Link to={loginPath} className="gc-auth-form__link">Sign in</Link>
      </p>
    </div>
  );
};

export default ForgotPasswordForm;
