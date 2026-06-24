import React, { useState, useContext } from "react";
import { ValidatedInput } from "utils";
import useRequest from "hooks/useRequest";
import useValidation from "hooks/useValidation";
import { AuthContext } from "context";
import { ResetPasswordFormValidations } from "./ResetPasswordFormValidations.js";
import { history } from "components/History";
import { changePassword } from "../../requests/changePassword.js";
import { toast } from "react-toastify";
import { Spinner } from "react-bootstrap";

const ResetPasswordForm = (props) => {
  const [reseting, setReseting] = useState(false);
  const token = props.token;
  const [user, setUser] = useState({ newPassword: "", confirmPassword: "" });
  const [reset] = useRequest(changePassword);
  const { errors, validate } = useValidation(ResetPasswordFormValidations);
  const { setAuth } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);

  const onChangeHandler = ({ target: { name, value } }) => {
    const newUser = { ...user, [name]: value };
    setUser(newUser);
    validate(newUser, name).catch(() => {});
  };

  const OnSubmitHandler = (e) => {
    e.preventDefault();

    const newUser = {};
    newUser.password = user.newPassword;
    newUser.confirm_password = user.confirmPassword;
    newUser.token = token;

    validate(user)
      .then(() => {
        setReseting(true);
        reset(newUser)
          .then((response) => {
            if (response.data.error === false) {
              setAuth({
                accessToken: response.data.access_token,
                isLoggedIn: true,
                accountType: "CLIENT",
                staff: response.data.staff,
                sourceCountry: response.data.staff.sourceCountry ?? "",
              });
              toast.success("your password has succesfully changed!");
            } else {
              toast.error("Error has occured!");
            }
            setReseting(false);
          })
          .then(() => {
            history.push("/dashboard/cargos");
          })
          .catch(() => {
            setReseting(false);
          });
      })
      .catch(() => {});
  };

  const inputClass = (field) =>
    `gc-auth-form__input${errors[field] ? " gc-auth-form__input--error" : ""}`;

  return (
    <form className="gc-auth-form" onSubmit={OnSubmitHandler}>
      <div className="gc-auth-form__brand">
        <img src="/logo2.png" alt="Georgian Cargo" className="gc-auth-form__logo" width="140" height="44" />
        <p className="gc-auth-form__eyebrow">Account recovery</p>
        <h2 className="gc-auth-form__title">Reset password</h2>
        <p className="gc-auth-form__subtitle">Choose a new password for your account.</p>
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="newPassword">New password</label>
        <div className="gc-auth-form__password-wrap">
          <ValidatedInput
            type={showPassword ? "text" : "password"}
            name="newPassword"
            id="newPassword"
            className={inputClass("newPassword")}
            value={user.newPassword}
            placeholder="Enter new password"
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
        {errors.newPassword && <span className="gc-auth-form__error">{errors.newPassword}</span>}
      </div>

      <div className="gc-auth-form__field">
        <label className="gc-auth-form__label" htmlFor="confirmPassword">Confirm password</label>
        <div className="gc-auth-form__password-wrap">
          <ValidatedInput
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            id="confirmPassword"
            className={inputClass("confirmPassword")}
            value={user.confirmPassword}
            placeholder="Repeat new password"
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
        {errors.confirmPassword && (
          <span className="gc-auth-form__error">{errors.confirmPassword}</span>
        )}
      </div>

      <button type="submit" className="gc-auth-form__submit" disabled={reseting}>
        {reseting ? <Spinner animation="border" size="sm" /> : "Reset password"}
      </button>
    </form>
  );
};

export default ResetPasswordForm;
