import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRequest } from "hooks";
import contactUs from "requests/contactUs";
import { toast } from "react-toastify";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const ContactFormFields = ({
  contactObj,
  setContactObj,
  errors,
  register,
  setValue,
  messageIsSending,
  onSubmit,
}) => (
  <>
    <div className="gc-contact-form__field gc-contact-form__field--full">
      <label className="gc-contact-form__label" htmlFor="contactEnquiry">Enquiry type</label>
      <select
        id="contactEnquiry"
        onChange={(e) => setContactObj({ ...contactObj, enquery: e.target.value })}
        value={contactObj.enquery}
        className="gc-contact-form__input"
      >
        <option value="General">General</option>
        <option value="Booking">Booking</option>
        <option value="Franchise">Franchise</option>
        <option value="Agent">Agent</option>
      </select>
    </div>

    <div className="gc-contact-form__row">
      <div className="gc-contact-form__field">
        <label className="gc-contact-form__label" htmlFor="hireUsFormFirstName">First name</label>
        <input
          type="text"
          className={`gc-contact-form__input${errors.firstName ? " gc-contact-form__input--error" : ""}`}
          id="hireUsFormFirstName"
          placeholder="First name"
          value={contactObj.firstName}
          {...register("firstName", {
            required: { value: true, message: "This field is required" },
            maxLength: { value: 25, message: "Too Many Characters. maximum: 25" },
            onChange: (e) => setContactObj({ ...contactObj, firstName: e.target.value }),
          })}
        />
        {errors.firstName && <span className="gc-contact-form__error">{errors.firstName.message}</span>}
      </div>

      <div className="gc-contact-form__field">
        <label className="gc-contact-form__label" htmlFor="hireUsFormLasttName">Last name</label>
        <input
          type="text"
          className={`gc-contact-form__input${errors.lastName ? " gc-contact-form__input--error" : ""}`}
          id="hireUsFormLasttName"
          placeholder="Last name"
          value={contactObj.lastName}
          {...register("lastName", {
            required: { value: false, message: "This field is required" },
            maxLength: { value: 25, message: "Too Many Characters. maximum: 25" },
            onChange: (e) => setContactObj({ ...contactObj, lastName: e.target.value }),
          })}
        />
        {errors.lastName && <span className="gc-contact-form__error">{errors.lastName.message}</span>}
      </div>
    </div>

    <div className="gc-contact-form__row">
      <div className="gc-contact-form__field">
        <label className="gc-contact-form__label" htmlFor="hireUsFormWorkEmail">Email address</label>
        <input
          type="email"
          className={`gc-contact-form__input${errors.email ? " gc-contact-form__input--error" : ""}`}
          id="hireUsFormWorkEmail"
          placeholder="email@site.com"
          value={contactObj.email}
          {...register("email", {
            required: { value: true },
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: "invalid email address",
            },
            maxLength: { value: 255, message: "Too Many Characters. maximum: 255" },
            onChange: (e) => setContactObj({ ...contactObj, email: e.target.value }),
          })}
        />
        {errors.email && <span className="gc-contact-form__error">{errors.email.message}</span>}
      </div>

      <div className="gc-contact-form__field">
        <label className="gc-contact-form__label" htmlFor="hireUsFormPhone">
          Phone <span className="gc-contact-form__optional">(optional)</span>
        </label>
        <PhoneInput
          country="ge"
          inputClass={`gc-contact-form__phone${errors.phone ? " gc-contact-form__input--error" : ""}`}
          inputStyle={{
            width: "100%",
            border: "1px solid #dbeafe",
            borderRadius: "10px",
            padding: "0.75rem 0.875rem 0.75rem 3.25rem",
            fontSize: "0.95rem",
          }}
          value={contactObj.phone}
          {...register("phone", {
            required: { value: false, message: "This field is required" },
            maxLength: { value: 64, message: "Too Many Characters. maximum: 64" },
          })}
          onChange={(phone) => { setContactObj({ ...contactObj, phone }); setValue("phone", phone); }}
        />
        {errors.phone && <span className="gc-contact-form__error">{errors.phone.message}</span>}
      </div>
    </div>

    <div className="gc-contact-form__field gc-contact-form__field--full">
      <label className="gc-contact-form__label" htmlFor="hireUsFormDetails">Message</label>
      <textarea
        className={`gc-contact-form__input gc-contact-form__textarea${errors.body ? " gc-contact-form__input--error" : ""}`}
        id="hireUsFormDetails"
        placeholder="Tell us how we can help..."
        rows="5"
        value={contactObj.body}
        {...register("body", {
          required: { value: true, message: "This field is required" },
          maxLength: { value: 999, message: "Too Many Characters. maximum: 999" },
          onChange: (e) => setContactObj({ ...contactObj, body: e.target.value }),
        })}
      />
      {errors.body && <span className="gc-contact-form__error">{errors.body.message}</span>}
    </div>

    <button
      type="button"
      className="gc-contact-form__submit"
      onClick={onSubmit}
      disabled={messageIsSending}
    >
      {messageIsSending ? "Sending…" : "Send message"}
    </button>
    <p className="gc-contact-form__note">We&apos;ll get back to you as soon as possible.</p>
  </>
);

const ContactForm = ({ selectedEnquery, layout = "default" }) => {
  const [contactUsReq] = useRequest(contactUs);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const [messageIsSending, setMessageIsSending] = useState(false);
  const [contactObj, setContactObj] = useState({
    enquery: selectedEnquery ?? "General",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    body: "",
  });

  const sendContactFormMessage = () => {
    setMessageIsSending(true);
    contactUsReq(contactObj)
      .then(() => {
        toast.success("We received your message and will reply soon.", toastOptions);
        setMessageIsSending(false);
        setContactObj({
          enquery: selectedEnquery ?? "General",
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          body: "",
        });
      })
      .catch(() => {
        toast.error("Message was not sent.", toastOptions);
        setMessageIsSending(false);
      });
  };

  const fields = (
    <ContactFormFields
      contactObj={contactObj}
      setContactObj={setContactObj}
      errors={errors}
      register={register}
      setValue={setValue}
      messageIsSending={messageIsSending}
      onSubmit={() => handleSubmit(sendContactFormMessage)()}
    />
  );

  if (layout === "page") {
    return (
      <div className="gc-contact-form gc-contact-form--page">
        <h2 className="gc-contact-form__title">Send us a message</h2>
        <p className="gc-contact-form__intro">Fill in the form and our team will respond shortly.</p>
        {fields}
      </div>
    );
  }

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Contact Us</h2>
      </div>
      {fields}
    </div>
  );
};

export default ContactForm;
