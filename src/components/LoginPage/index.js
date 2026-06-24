import React, { useState, useContext, useEffect } from "react";
import useRequest from "hooks/useRequest";
import { clientLogin } from "requests";
import { AuthContext } from "context";
import { history } from "components/History";
import { Link } from "react-router-dom";
import FacebookLogin from "react-facebook-login";
import loginWithGoogle from "requests/loginWithGoogle";
import loginWithFacebook from "requests/loginWithFacebook";
import { Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useGoogleLogin } from "@react-oauth/google";
import { useForm } from "react-hook-form";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const LoginPage = () => {
  const [user, setUser] = useState({ username: "", password: "" });
  const [loginWithGoogleReq] = useRequest(loginWithGoogle);
  const [loginWithFacebookReq] = useRequest(loginWithFacebook);
  const [login] = useRequest(clientLogin);
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: "onChange" });
  const { setAuth } = useContext(AuthContext);
  const [processingGoogleAuth, setProcessingGoogleAuth] = useState(false);
  const [processingFacebookAuth, setProcessingFacebookAuth] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isBook, setIsBook] = useState(false);

  const registerPath = history.location.pathname.replace("login", "register");

  const onChangeHandler = ({ target: { name, value } }) => {
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    setIsBook(new URLSearchParams(window.location.search).get("n") === "book");
  }, []);

  const setAuthUser = (response) => {
    setAuth({
      accessToken: response.data.access_token,
      isLoggedIn: true,
      accountType: "CLIENT",
      staff: response.data.staff,
      sourceCountry: response.data.staff.sourceCountry,
    });
    if (isBook) {
      history.push(`/book-a-courier/${response.data.staff.sourceCountry}/GE`);
    } else {
      history.push("/dashboard/cargos");
    }
  };

  const loginUser = () => {
    login(user)
      .then((response) => setAuthUser(response))
      .catch(() => toast.error("Wrong credentials", toastOptions));
  };

  const onGoogleSuccess = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setProcessingGoogleAuth(true);
      loginWithGoogleReq({ token: tokenResponse.access_token })
        .then((response) => {
          if (response.data.error === true) {
            toast.error(response.data.message, toastOptions);
          } else {
            setAuthUser(response);
          }
          setProcessingGoogleAuth(false);
        })
        .catch(() => setProcessingGoogleAuth(false));
    },
  });

  const responseFacebook = (response) => {
    setProcessingFacebookAuth(true);
    loginWithFacebookReq({ token: response.accessToken, id: response.id })
      .then((response) => {
        if (response.data.error === true) {
          toast.error(response.data.message, toastOptions);
        } else {
          setAuthUser(response);
        }
        setProcessingFacebookAuth(false);
      })
      .catch(() => setProcessingFacebookAuth(false));
  };

  return (
    <div className="gc-auth-form">
      <div className="gc-auth-form__brand">
        <img src="/logo2.png" alt="Georgian Cargo" className="gc-auth-form__logo" width="140" height="44" />
        <p className="gc-auth-form__eyebrow">Welcome back</p>
        <h2 className="gc-auth-form__title">Sign in</h2>
        <p className="gc-auth-form__subtitle">
          Access your dashboard, track parcels, and manage bookings.
        </p>
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="loginEmail">Email address</label>
        <input
          type="email"
          id="loginEmail"
          name="username"
          value={user.username}
          placeholder="you@example.com"
          className={`gc-auth-form__input${errors.username ? " gc-auth-form__input--error" : ""}`}
          {...register("username", {
            required: { value: true, message: "This field is required" },
            maxLength: { value: 255, message: "Too Many Characters. maximum: 255" },
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: "invalid email address",
            },
          })}
          onChange={onChangeHandler}
        />
        {errors.username && <span className="gc-auth-form__error">{errors.username.message}</span>}
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="loginPassword">Password</label>
        <div className="gc-auth-form__password-wrap">
          <input
            type={showPassword ? "text" : "password"}
            id="loginPassword"
            name="password"
            value={user.password}
            placeholder="Enter your password"
            className={`gc-auth-form__input${errors.password ? " gc-auth-form__input--error" : ""}`}
            {...register("password", {
              required: { value: true, message: "This field is required" },
            })}
            onChange={onChangeHandler}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit(loginUser)()}
          />
          <button
            type="button"
            className="gc-auth-form__toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <i className={`bi ${showPassword ? "bi-eye" : "bi-eye-slash"}`}></i>
          </button>
        </div>
        {errors.password && <span className="gc-auth-form__error">{errors.password.message}</span>}
      </div>

      <div className="gc-auth-form__meta">
        <Link to="/forgot-password" className="gc-auth-form__link">Forgot password?</Link>
      </div>

      <button type="button" className="gc-auth-form__submit" onClick={handleSubmit(loginUser)}>
        Sign in
      </button>

      <div className="gc-auth-divider"><span>or continue with</span></div>

      <div className="gc-auth-social">
        <button
          type="button"
          className="gc-auth-social__btn gc-auth-social__btn--google"
          onClick={() => onGoogleSuccess()}
          disabled={processingGoogleAuth}
        >
          {processingGoogleAuth ? (
            <Spinner animation="border" size="sm" />
          ) : (
            <>
              <i className="fab fa-google" aria-hidden="true"></i>
              Google
            </>
          )}
        </button>
        <FacebookLogin
          appId={process.env.REACT_APP_FACEBOOK_APP_ID}
          autoLoad={false}
          isMobile={false}
          scope="public_profile,email"
          fields="first_name,last_name,email, name"
          callback={responseFacebook}
          cssClass="gc-auth-social__btn gc-auth-social__btn--facebook"
          textButton={
            processingFacebookAuth ? (
              <Spinner animation="border" size="sm" />
            ) : (
              <>
                <i className="fab fa-facebook-f" aria-hidden="true"></i>
                Facebook
              </>
            )
          }
        />
      </div>

      <p className="gc-auth-form__footer">
        Don&apos;t have an account?{" "}
        <Link to={registerPath} className="gc-auth-form__link">Create account</Link>
      </p>
    </div>
  );
};

export default LoginPage;
