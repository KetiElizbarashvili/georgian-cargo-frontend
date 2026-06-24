import { useState, useContext } from "react";
import { toast } from "react-toastify";
import { history } from "components/History";
import FacebookLogin from "react-facebook-login";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { clientRegister } from "requests";
import useRequest from "hooks/useRequest";
import loginWithFacebook from "requests/loginWithFacebook";
import { AuthContext } from "context";
import { useGoogleLogin } from "@react-oauth/google";
import loginWithGoogle from "requests/loginWithGoogle";
import { Spinner } from "react-bootstrap";
import queryString from "query-string";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const RegisterPage = () => {
  const [user, setUser] = useState({
    username: "",
    name: "",
    password: "",
    confirm_password: "",
    email: "",
    phone: "",
    national_id: "GE",
    want_notifications: false,
    customer_type: "INDIVIDUAL",
    invite: queryString.parse(window.location.search).invite,
  });
  const { setValue, handleSubmit, register, watch, formState: { errors } } = useForm({ mode: "onChange" });
  const [showPassword, setShowPassword] = useState(false);
  const [registerUser, isRegistering] = useRequest(clientRegister);
  const [loginWithFacebookReq] = useRequest(loginWithFacebook);
  const [loginWithGoogleReq] = useRequest(loginWithGoogle);
  const { setAuth } = useContext(AuthContext);
  const [processingGoogleAuth, setProcessingGoogleAuth] = useState(false);
  const [processingFacebookAuth, setProcessingFacebookAuth] = useState(false);

  const loginPath = history.location.pathname.replace("register", "login");

  const onChangeHandler = (e) => {
    const newUser = { ...user, [e.target.name]: e.target.value };
    setUser(newUser);
    setValue(e.target.name, e.target.value);
  };

  const OnSubmitHandler = () => {
    registerUser(user)
      .then((e) => {
        if (e.data.error === true && e.data.email_exists === true) {
          history.push("/forgot-password");
        }
        if (e.data.error === true) {
          toast.error(e.data.message);
        } else {
          toast.success("Registered successfully, check your email");
          history.push("/home");
        }
      })
      .catch(() => {
        toast.error("An error occurred");
      });
  };

  const setAuthUser = (response) => {
    setAuth({
      accessToken: response.data.access_token,
      isLoggedIn: true,
      accountType: "CLIENT",
      staff: response.data.staff,
      sourceCountry: response.data.staff.sourceCountry,
    });
    history.push("/dashboard/cargos");
  };

  const onGoogleSuccess = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setProcessingGoogleAuth(true);
      loginWithGoogleReq({ token: tokenResponse.access_token, invite: user.invite })
        .then((response) => {
          if (response.data.error === true) {
            toast.error(response.data.message, toastOptions);
          } else {
            toast.success("You are successfully registered.");
            setAuthUser(response);
          }
          setProcessingGoogleAuth(false);
        })
        .catch(() => setProcessingGoogleAuth(false));
    },
  });

  const responseFacebook = (response) => {
    if (response.status !== "unknown") {
      setProcessingFacebookAuth(true);
      loginWithFacebookReq({ token: response.accessToken, id: response.id, invite: user.invite })
        .then((response) => {
          if (response.data.error === true) {
            toast.error(response.data.message, toastOptions);
          } else {
            toast.success("You are successfully registered.");
            setAuthUser(response);
          }
          setProcessingFacebookAuth(false);
        })
        .catch(() => setProcessingFacebookAuth(false));
    }
  };

  return (
    <div className="gc-auth-form">
      <div className="gc-auth-form__brand">
        <img src="/logo2.png" alt="Georgian Cargo" className="gc-auth-form__logo" width="140" height="44" />
        <p className="gc-auth-form__eyebrow">Get started</p>
        <h2 className="gc-auth-form__title">Create account</h2>
        <p className="gc-auth-form__subtitle">
          Register to book couriers, track shipments, and manage your cargo.
        </p>
      </div>

      <div className="gc-auth-form__grid">
        <div className="gc-auth-form__field">
          <label className="gc-auth-form__label" htmlFor="regUsername">Username</label>
          <input
            type="text"
            id="regUsername"
            name="username"
            value={user.username}
            placeholder="e.g. jsmith"
            className={`gc-auth-form__input${errors.username ? " gc-auth-form__input--error" : ""}`}
            {...register("username", {
              required: { value: true, message: "This field is required" },
              maxLength: { value: 7, message: "Too Many Characters. maximum: 7" },
              pattern: {
                value: /^[0-9a-z]*$/i,
                message: "invalid username, please use only characters and numbers",
              },
            })}
            onChange={onChangeHandler}
          />
          {errors.username && <span className="gc-auth-form__error">{errors.username.message}</span>}
        </div>

        <div className="gc-auth-form__field">
          <label className="gc-auth-form__label" htmlFor="regName">Full name</label>
          <input
            type="text"
            id="regName"
            name="name"
            value={user.name}
            placeholder="John Smith"
            className={`gc-auth-form__input${errors.name ? " gc-auth-form__input--error" : ""}`}
            {...register("name", {
              required: { value: true, message: "This field is required" },
              maxLength: { value: 32, message: "Too Many Characters. maximum: 32" },
              pattern: {
                value: /^[ a-z]*$/i,
                message: "invalid name, please use only characters and spaces",
              },
            })}
            onChange={onChangeHandler}
          />
          {errors.name && <span className="gc-auth-form__error">{errors.name.message}</span>}
        </div>
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="regEmail">Email address</label>
        <input
          type="email"
          id="regEmail"
          name="email"
          value={user.email}
          placeholder="you@example.com"
          className={`gc-auth-form__input${errors.email ? " gc-auth-form__input--error" : ""}`}
          {...register("email", {
            required: { value: true, message: "This field is required" },
            maxLength: { value: 255, message: "Too Many Characters. maximum: 255" },
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: "invalid email address",
            },
          })}
          onChange={onChangeHandler}
        />
        {errors.email && <span className="gc-auth-form__error">{errors.email.message}</span>}
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="regPhone">Phone number</label>
        <PhoneInput
          country="gb"
          inputClass={`gc-auth-form__phone${errors.phone ? " gc-auth-form__input--error" : ""}`}
          containerClass="gc-auth-form__phone-wrap"
          value={user.phone}
          inputProps={{ id: "regPhone", name: "phone" }}
          {...register("phone", {
            required: { value: true, message: "This field is required" },
            maxLength: { value: 20, message: "Too Many Characters. maximum: 20" },
            minLength: { value: 5, message: "Too Few Characters. minimum: 5" },
            pattern: { value: /^[0-9]*$/i, message: "invalid phone, please use only numbers" },
          })}
          onChange={(phone) => {
            setValue("phone", phone);
            setUser((prev) => ({ ...prev, phone }));
          }}
        />
        {errors.phone && <span className="gc-auth-form__error">{errors.phone.message}</span>}
      </div>

      <div className="gc-auth-form__grid">
        <div className="gc-auth-form__field">
          <label className="gc-auth-form__label" htmlFor="regPassword">Password</label>
          <div className="gc-auth-form__password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              id="regPassword"
              name="password"
              value={user.password}
              placeholder="Create a password"
              className={`gc-auth-form__input${errors.password ? " gc-auth-form__input--error" : ""}`}
              {...register("password", {
                required: { value: true, message: "This field is required" },
              })}
              onChange={onChangeHandler}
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

        <div className="gc-auth-form__field">
          <label className="gc-auth-form__label" htmlFor="regConfirmPassword">Confirm password</label>
          <div className="gc-auth-form__password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              id="regConfirmPassword"
              name="confirm_password"
              value={user.confirm_password}
              placeholder="Repeat password"
              className={`gc-auth-form__input${errors.confirm_password ? " gc-auth-form__input--error" : ""}`}
              {...register("confirm_password", {
                required: { value: true, message: "This field is required" },
                validate: (val) => watch("password") === val || "Your passwords do no match",
              })}
              onChange={onChangeHandler}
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
          {errors.confirm_password && (
            <span className="gc-auth-form__error">{errors.confirm_password.message}</span>
          )}
        </div>
      </div>

      <button
        type="button"
        className="gc-auth-form__submit"
        onClick={handleSubmit(OnSubmitHandler)}
        disabled={isRegistering}
      >
        {isRegistering ? <Spinner animation="border" size="sm" /> : "Create account"}
      </button>

      <div className="gc-auth-divider"><span>or register with</span></div>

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
          scope="public_profile, email, user_birthday"
          fields="first_name,last_name,name,email"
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
        Already have an account?{" "}
        <Link to={loginPath} className="gc-auth-form__link">Sign in</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
