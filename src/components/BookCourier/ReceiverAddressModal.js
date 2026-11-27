import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";
import Autosuggest from "react-autosuggest";

const renderSuggestion = (s) => (
  <div className="gc-autosuggest__item">{s.name}</div>
);

const ReceiverAddressModal = ({
  destinationCountry,
  itemObj,
  setItemObj,
  onTodoChange,
  closeEditReceiverAddressModal,
  itemIsSaving,
  showEditReceiverAddressModal,
  filteredCountryList,
  addressReceivers,
  setReceiversCountryCode,
  activeItemId,
  saveItemAddress,
}) => {
  const { setValue, register, control, handleSubmit, formState: { errors } } = useForm();
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    register("name", { required: "Required", maxLength: { value: 255, message: "Max 255" } });
  }, []);

  useEffect(() => {
    if (showEditReceiverAddressModal) {
      setValue("name", "");
      setValue("phone", "");
      setValue("email", "");
      setValue("address_country_code", destinationCountry);
      setValue("address_line_1", "");
      setValue("address_line_2", "");
      setValue("address_postal_code", "");
    }
  }, [showEditReceiverAddressModal]);

  const escapeReg = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const getSuggestions = (val) => {
    const re = new RegExp("^" + escapeReg(val.trim()), "i");
    return addressReceivers.filter((s) => re.test(s.name));
  };

  const getSuggestionValue = (s) => {
    setItemObj((prev) => ({
      ...prev,
      address: {
        id: s.id,
        name: s.name,
        phone: s.phone,
        email: s.email,
        country_code: s.address_country_code,
        line_1: s.address_line_1,
        line_2: s.address_line_2,
        postal_code: s.address_postal_code,
      },
    }));
    setValue("name", s.name);
    setValue("phone", s.phone);
    setValue("email", s.email);
    setValue("address_country_code", s.address_country_code);
    setValue("address_line_1", s.address_line_1);
    setValue("address_line_2", s.address_line_2);
    setValue("address_postal_code", s.address_postal_code);
    return s.name;
  };

  if (!showEditReceiverAddressModal) return null;

  return (
    <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="receiver-modal-title">
      <div className="gc-modal">
        <div className="gc-modal__header">
          <h3 className="gc-modal__title" id="receiver-modal-title">
            Receiver address — item #{activeItemId}
          </h3>
          <button type="button" className="gc-modal__close" onClick={closeEditReceiverAddressModal} aria-label="Close">
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <div className="gc-modal__body">
          <form className="gc-form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="rec-country">Destination country</label>
              <Controller
                name="address_country_code"
                control={control}
                defaultValue={itemObj?.address.country_code}
                render={({ field: { ref } }) => (
                  <Select
                    inputRef={ref}
                    options={filteredCountryList}
                    value={filteredCountryList.find((c) => c.value === itemObj?.address.country_code)}
                    onChange={(e) => {
                      onTodoChange("address.country_code", e.value);
                      setReceiversCountryCode(e.value.toUpperCase());
                      setValue("address_country_code", e.value);
                    }}
                    classNamePrefix="gc-select"
                    inputId="rec-country"
                  />
                )}
              />
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="rec-name">Full name</label>
              <Autosuggest
                suggestions={suggestions}
                onSuggestionsFetchRequested={({ value }) => setSuggestions(getSuggestions(value))}
                onSuggestionsClearRequested={() => setSuggestions([])}
                getSuggestionValue={getSuggestionValue}
                renderSuggestion={renderSuggestion}
                inputProps={{
                  id: "rec-name",
                  placeholder: "Receiver full name",
                  value: itemObj?.address.name || "",
                  autoComplete: "off",
                  onChange: (_, { newValue }) => {
                    setValue("name", newValue);
                    onTodoChange("address.name", newValue);
                  },
                  className: "gc-form__input" + (errors.name ? " gc-form__input--error" : ""),
                }}
              />
              {errors.name && <span className="gc-form__error">{errors.name.message}</span>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="rec-phone">Phone</label>
              <PhoneInput
                country="ge"
                inputClass={"gc-auth-form__phone" + (errors.phone ? " gc-form__input--error" : "")}
                containerClass="gc-auth-form__phone-wrap"
                value={itemObj?.address.phone || ""}
                inputProps={{ id: "rec-phone", name: "phone", autoComplete: "off" }}
                {...register("phone", { required: "Required" })}
                onChange={(v) => { onTodoChange("address.phone", v); setValue("phone", v); }}
              />
              {errors.phone && <span className="gc-form__error">{errors.phone.message}</span>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="rec-email">Email <span className="gc-form__label-optional">(optional)</span></label>
              <input
                type="email"
                id="rec-email"
                className={"gc-form__input" + (errors.email ? " gc-form__input--error" : "")}
                placeholder="receiver@example.com"
                value={itemObj?.address.email || ""}
                autoComplete="off"
                {...register("email", { pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email" } })}
                onChange={(e) => { onTodoChange("address.email", e.target.value); setValue("email", e.target.value); }}
              />
              {errors.email && <span className="gc-form__error">{errors.email.message}</span>}
            </div>

            {[
              { key: "line_1", id: "rec-line1", label: "Address line 1", placeholder: "Street address", required: true },
              { key: "line_2", id: "rec-line2", label: "Address line 2 (optional)", placeholder: "Apartment, suite…", required: false },
              { key: "postal_code", id: "rec-postal", label: "Postal code", placeholder: "e.g. 0105", required: true },
            ].map(({ key, id, label, placeholder, required }) => (
              <div className="gc-form__field" key={key}>
                <label className="gc-form__label" htmlFor={id}>{label}</label>
                <input
                  type="text"
                  id={id}
                  className={"gc-form__input" + (errors[`address_${key}`] ? " gc-form__input--error" : "")}
                  placeholder={placeholder}
                  value={itemObj?.address[key] || ""}
                  autoComplete="off"
                  {...register(`address_${key}`, required ? { required: "Required" } : {})}
                  onChange={(e) => { onTodoChange(`address.${key}`, e.target.value); setValue(`address_${key}`, e.target.value); }}
                />
                {errors[`address_${key}`] && <span className="gc-form__error">{errors[`address_${key}`].message}</span>}
              </div>
            ))}
          </form>
        </div>

        <div className="gc-modal__footer">
          <button type="button" className="gc-btn-outline" onClick={closeEditReceiverAddressModal}>
            Cancel
          </button>
          <button
            type="button"
            className="gc-btn gc-btn--primary"
            onClick={() => handleSubmit(saveItemAddress)()}
            disabled={itemIsSaving}
          >
            {itemIsSaving ? <i className="fas fa-spinner fa-spin"></i> : "Use this address"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiverAddressModal;
