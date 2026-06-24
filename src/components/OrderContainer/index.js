import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import countryListAllIsoData from "utils/CountryList";
import Select from "react-select";
import { flagEmoji } from "utils/FlagEmoji";
import { useRequest } from "hooks";
import contactUs from "requests/contactUs";
import { toast } from "react-toastify";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";
import { Spinner } from "react-bootstrap";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const countryOptions = countryListAllIsoData.map((item) => ({
  label: flagEmoji(item.value) + " " + item.label,
  value: item.value,
}));

const OrderContainer = ({ setShowOrderContainerForm, showOrderContainerForm }) => {
  const [contactUsReq] = useRequest(contactUs);
  const { setValue, register, control, handleSubmit, reset, formState: { errors } } = useForm();
  const [messageIsSending, setMessageIsSending] = useState(false);
  const [contactObj, setContactObj] = useState({
    enquery: "Container",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    body: "",
    ContainerFrom: "",
    ContainerTo: "",
  });

  const sendMessage = () => {
    setMessageIsSending(true);
    const co = { ...contactObj };
    const fromLabel = countryListAllIsoData.find((it) => it.value === co.ContainerFrom)?.label || co.ContainerFrom;
    const toLabel = countryListAllIsoData.find((it) => it.value === co.ContainerTo)?.label || co.ContainerTo;
    co.body = `From: ${fromLabel}\nTo: ${toLabel}\n\n${co.body}`;
    contactUsReq(co)
      .then(() => {
        toast.success("We received your message and will reply soon.", toastOptions);
        setMessageIsSending(false);
        setContactObj({ enquery: "Container", firstName: "", lastName: "", email: "", phone: "", body: "", ContainerFrom: "", ContainerTo: "" });
        reset();
      })
      .catch(() => {
        toast.error("Message was not sent.", toastOptions);
        setMessageIsSending(false);
      });
  };

  if (!showOrderContainerForm) return null;

  return (
    <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="order-container-title">
      <div className="gc-modal gc-modal--lg" style={{ maxWidth: "640px" }}>
        <div className="gc-modal__header">
          <h3 className="gc-modal__title" id="order-container-title">Order Container</h3>
          <button type="button" className="gc-modal__close" onClick={() => setShowOrderContainerForm(false)} aria-label="Close">
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <div className="gc-modal__body">
          <form className="gc-form" onSubmit={(e) => e.preventDefault()}>
            <div className="gc-auth-form__grid">
              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-from">Country From</label>
                <Controller
                  control={control}
                  name="ContainerFrom"
                  defaultValue={contactObj.ContainerFrom}
                  render={({ field: { ref } }) => (
                    <Select
                      inputRef={ref}
                      {...register("ContainerFrom", { required: "Required" })}
                      options={countryOptions}
                      value={countryOptions.find((c) => c.value === contactObj.ContainerFrom) || null}
                      onChange={(val) => { setContactObj((p) => ({ ...p, ContainerFrom: val.value })); setValue("ContainerFrom", val.value); }}
                      classNamePrefix="gc-select"
                      inputId="oc-from"
                      placeholder="Select country…"
                    />
                  )}
                />
                {errors.ContainerFrom && <span className="gc-form__error">Required</span>}
              </div>

              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-to">Country To</label>
                <Controller
                  control={control}
                  name="ContainerTo"
                  defaultValue={contactObj.ContainerTo}
                  render={({ field: { ref } }) => (
                    <Select
                      inputRef={ref}
                      {...register("ContainerTo", { required: "Required" })}
                      options={countryOptions}
                      value={countryOptions.find((c) => c.value === contactObj.ContainerTo) || null}
                      onChange={(val) => { setContactObj((p) => ({ ...p, ContainerTo: val.value })); setValue("ContainerTo", val.value); }}
                      classNamePrefix="gc-select"
                      inputId="oc-to"
                      placeholder="Select country…"
                    />
                  )}
                />
                {errors.ContainerTo && <span className="gc-form__error">Required</span>}
              </div>
            </div>

            <hr style={{ margin: "0.75rem 0", borderColor: "#f1f5f9" }} />

            <div className="gc-auth-form__grid">
              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-fname">First name</label>
                <input type="text" id="oc-fname"
                  className={"gc-form__input" + (errors.firstName ? " gc-form__input--error" : "")}
                  placeholder="First name" value={contactObj.firstName}
                  {...register("firstName", { required: "Required", maxLength: { value: 25, message: "Max 25" } })}
                  onChange={(e) => setContactObj((p) => ({ ...p, firstName: e.target.value }))}
                />
                {errors.firstName && <span className="gc-form__error">{errors.firstName.message}</span>}
              </div>

              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-lname">Last name <span className="gc-form__label-optional">(optional)</span></label>
                <input type="text" id="oc-lname"
                  className="gc-form__input"
                  placeholder="Last name" value={contactObj.lastName}
                  {...register("lastName", { maxLength: { value: 25, message: "Max 25" } })}
                  onChange={(e) => setContactObj((p) => ({ ...p, lastName: e.target.value }))}
                />
              </div>
            </div>

            <div className="gc-auth-form__grid">
              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-email">Email address</label>
                <input type="email" id="oc-email"
                  className={"gc-form__input" + (errors.email ? " gc-form__input--error" : "")}
                  placeholder="email@site.com" value={contactObj.email}
                  {...register("email", {
                    required: "Required",
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email" },
                  })}
                  onChange={(e) => setContactObj((p) => ({ ...p, email: e.target.value }))}
                />
                {errors.email && <span className="gc-form__error">{errors.email.message}</span>}
              </div>

              <div className="gc-form__field">
                <label className="gc-form__label" htmlFor="oc-phone">Phone <span className="gc-form__label-optional">(optional)</span></label>
                <PhoneInput
                  country="ge"
                  inputClass="gc-auth-form__phone"
                  containerClass="gc-auth-form__phone-wrap"
                  value={contactObj.phone}
                  inputProps={{ id: "oc-phone", name: "phone" }}
                  onChange={(v) => setContactObj((p) => ({ ...p, phone: v }))}
                />
              </div>
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="oc-details">Details</label>
              <textarea id="oc-details" rows={4}
                className={"gc-form__input gc-form__textarea" + (errors.body ? " gc-form__input--error" : "")}
                placeholder="Tell us about your container order…" value={contactObj.body}
                {...register("body", { required: "Required", maxLength: { value: 999, message: "Max 999 chars" } })}
                onChange={(e) => setContactObj((p) => ({ ...p, body: e.target.value }))}
              />
              {errors.body && <span className="gc-form__error">{errors.body.message}</span>}
            </div>
          </form>
        </div>

        <div className="gc-modal__footer">
          <button type="button" className="gc-btn-outline" onClick={() => setShowOrderContainerForm(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="gc-btn gc-btn--primary"
            onClick={() => handleSubmit(sendMessage)()}
            disabled={messageIsSending}
          >
            {messageIsSending ? <Spinner animation="border" size="sm" /> : "Send inquiry"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderContainer;
