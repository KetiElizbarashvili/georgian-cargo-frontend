import React, { useState, useEffect, useContext } from "react";
import { useRequest } from "hooks";
import clientRequest from "requests/client";
import { Spinner } from "react-bootstrap";
import updateCustomer from "requests/updateCustomer";
import updatePassword from "requests/updatePassword";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import moment from "moment";
import { AuthContext } from "context";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";
import { useCookies } from "react-cookie";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const PersonalInfoForm = () => {
  const [, setCookie] = useCookies(["allRoutes"]);
  const [getCustomer] = useRequest(clientRequest);
  const [customer, setCustomer] = useState(null);
  const [updatePasswordObj, setUpdatePasswordObj] = useState({
    current_password: null,
    password: null,
    confirm_password: null,
    token: null,
  });
  const [loadingCustomer, setLoadingCustomer] = useState(true);
  const [updateCustomerReq] = useRequest(updateCustomer);
  const [updatePasswordReq] = useRequest(updatePassword, false);
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: "onChange" });
  const {
    formState: { errors: errors2 },
  } = useForm();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const { auth, setAuth } = useContext(AuthContext);
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  const onFieldChange = (field, value) =>
    setCustomer((prev) => ({ ...prev, [field]: value }));

  const onPasswordFieldChange = (field, value) =>
    setUpdatePasswordObj((prev) => ({ ...prev, [field]: value }));

  const updatePasswordHandle = () => {
    setPasswordUpdating(true);
    updatePasswordReq(updatePasswordObj)
      .then((response) => {
        if (response.data.error) {
          toast.error(
            response.data.message + ". Make sure your current password is correct.",
            toastOptions
          );
        } else {
          setShowChangePassword(false);
          toast.success("Password updated!", toastOptions);
        }
        setPasswordUpdating(false);
      })
      .catch(() => setPasswordUpdating(false));
  };

  const updateProfile = () => {
    updateCustomerReq(customer)
      .then((response) => {
        if (response.data.error) {
          toast.error(response.data.message, toastOptions);
        } else {
          setAuth({
            ...auth,
            staff: {
              ...auth.staff,
              username: response.data.customer.username,
              name: response.data.customer.name,
              email: response.data.customer.email,
              phone: response.data.customer.phone,
            },
          });
          toast.success("Profile updated!", toastOptions);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    setLoadingCustomer(true);
    getCustomer()
      .then((data) => {
        setCustomer(data.data.customer);
        setValue("phone", data.data.customer.phone);
        setLoadingCustomer(false);
      })
      .catch(() => {
        setLoadingCustomer(false);
        toast.error("Error loading profile.", toastOptions);
      });
    setUpdatePasswordObj((prev) => ({ ...prev, token: auth.accessToken }));
  }, []);

  return (
    <>
      {loadingCustomer && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loadingCustomer && customer && (
        <div className="gc-dashboard-section">
          <div className="gc-dashboard-section__header">
            <h2 className="gc-dashboard-section__title">Personal info</h2>
            <p className="gc-dashboard-section__sub">
              Registered {moment(customer.created_at).format("D MMMM, YYYY")}
            </p>
          </div>

          {customer.phone?.toString().length < 5 && (
            <div className="gc-alert gc-alert--warning">
              Please enter a valid phone number to use the booking feature.
            </div>
          )}

          <form className="gc-form" autoComplete="off" onSubmit={(e) => { e.preventDefault(); handleSubmit(updateProfile)(); }}>
            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="pi-name">Full name</label>
              <input
                type="text"
                id="pi-name"
                className={`gc-form__input${errors.name ? " gc-form__input--error" : ""}`}
                placeholder="Full name"
                value={customer.name || ""}
                {...register("name", {
                  required: "This field is required",
                  maxLength: { value: 255, message: "Maximum 255 characters" },
                  onChange: (e) => onFieldChange("name", e.target.value),
                })}
              />
              {errors.name && <p className="gc-form__error">{errors.name.message}</p>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="pi-email">Email</label>
              <input
                type="email"
                id="pi-email"
                className="gc-form__input gc-form__input--disabled"
                value={customer.email || ""}
                disabled
              />
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="pi-username">Username</label>
              <input
                type="text"
                id="pi-username"
                className={`gc-form__input${errors.username ? " gc-form__input--error" : ""}`}
                placeholder="username"
                value={customer.username || ""}
                {...register("username", {
                  required: "This field is required",
                  minLength: { value: 3, message: "Minimum 3 characters" },
                  maxLength: { value: 7, message: "Maximum 7 characters" },
                  onChange: (e) => onFieldChange("username", e.target.value),
                })}
              />
              {errors.username && <p className="gc-form__error">{errors.username.message}</p>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="pi-phone">Phone</label>
              <PhoneInput
                country="ge"
                inputClass={`gc-form__input${errors.phone ? " gc-form__input--error" : ""}`}
                inputStyle={{ width: "100%" }}
                value={customer.phone || ""}
                id="pi-phone"
                {...register("phone", {
                  required: "This field is required",
                  minLength: { value: 5, message: "Too short" },
                  maxLength: { value: 20, message: "Too long" },
                })}
                onChange={(val) => {
                  setValue("phone", val);
                  onFieldChange("phone", val);
                }}
              />
              {errors.phone && <p className="gc-form__error">{errors.phone.message}</p>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="pi-customer-type">Customer type</label>
              <select
                id="pi-customer-type"
                className="gc-form__select"
                value={customer.customer_type || "INDIVIDUAL"}
                onChange={(e) => {
                  setValue("customer_type", e.target.value);
                  onFieldChange("customer_type", e.target.value);
                }}
              >
                <option value="INDIVIDUAL">Individual</option>
                <option value="CORPORATE">Corporate</option>
              </select>
            </div>

            <div className="gc-form__actions">
              <button
                type="button"
                className="gc-btn-outline"
                onClick={() => setShowChangePassword(true)}
              >
                Change password
              </button>
              <button type="submit" className="gc-btn gc-btn--primary">
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}

      {showChangePassword && (
        <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="change-password-title">
          <div className="gc-modal">
            <div className="gc-modal__header">
              <h3 className="gc-modal__title" id="change-password-title">Change password</h3>
              <button
                type="button"
                className="gc-modal__close"
                onClick={() => setShowChangePassword(false)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>
            <div className="gc-modal__body">
              <div className="gc-form">
                <div className="gc-form__field">
                  <label className="gc-form__label" htmlFor="cp-current">Current password</label>
                  <input
                    type="password"
                    id="cp-current"
                    className="gc-form__input"
                    onChange={(e) => onPasswordFieldChange("current_password", e.target.value)}
                  />
                  {errors2.current_password && (
                    <p className="gc-form__error">Please check your current password</p>
                  )}
                </div>
                <div className="gc-form__field">
                  <label className="gc-form__label" htmlFor="cp-new">New password</label>
                  <input
                    type="password"
                    id="cp-new"
                    className="gc-form__input"
                    onChange={(e) => onPasswordFieldChange("password", e.target.value)}
                  />
                </div>
                <div className="gc-form__field">
                  <label className="gc-form__label" htmlFor="cp-repeat">Repeat new password</label>
                  <input
                    type="password"
                    id="cp-repeat"
                    className="gc-form__input"
                    onChange={(e) => onPasswordFieldChange("confirm_password", e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="gc-modal__footer">
              <button
                type="button"
                className="gc-btn-outline"
                onClick={() => setShowChangePassword(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="gc-btn gc-btn--primary"
                disabled={passwordUpdating}
                onClick={updatePasswordHandle}
              >
                {passwordUpdating ? <Spinner animation="border" size="sm" /> : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PersonalInfoForm;
