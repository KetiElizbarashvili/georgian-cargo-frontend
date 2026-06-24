import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import countryListAllIsoData from "utils/CountryList";
import getRoutes from "requests/getRoutes";
import { useRequest } from "hooks";
import Select from "react-select";
import { AuthContext } from "context";
import { flagEmoji } from "utils/FlagEmoji";

const SourceFieldSet = ({
  book,
  proceedNextFieldSet,
  proceedPrevFieldSet,
  componentName,
  updateBook,
  setBook,
  setCheckedAddress,
  checkedAddress,
  openEditAddressModal,
  steps,
}) => {
  const { register, control, handleSubmit, formState: { errors } } = useForm();
  const [filteredCountryList, setFilteredCountryList] = useState([]);
  const [addressError, setAddressError] = useState(null);
  const [getRoutesData] = useRequest(getRoutes);
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    getRoutesData().then((response) => {
      setFilteredCountryList(
        countryListAllIsoData.filter((obj) =>
          response.data.routes.map((a) => a.code).includes(obj.value)
        )
      );
    });
  }, []);

  useEffect(() => {
    setBook({ ...book, address_type: checkedAddress });
  }, [checkedAddress]);

  const onTodoChange = (index, value) => {
    if (checkedAddress === "default") setCheckedAddress("custom");
    setBook((b) => ({
      ...b,
      address_obj: {
        ...b.address_obj,
        address_country_code: b.source_country,
        [index]: value,
      },
    }));
  };

  const handleAddress = () => {
    setAddressError(null);
    if (checkedAddress === "default") {
      if (book.source_address !== null && book.source_address?.address_line_1 !== "") {
        proceedNextFieldSet();
      } else {
        setAddressError("Please create or enter an address for this country.");
      }
    } else {
      handleSubmit(proceedNextFieldSet)();
    }
  };

  const flagSrc = `https://flagcdn.com/w80/${
    book.source_country.toLowerCase() === "uk" ? "gb" : book.source_country.toLowerCase()
  }.png`;

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <div className="gc-book-step-panel__title-row">
          <img src={flagSrc} alt={book.source_country} width="28" height="20" className="gc-book-step-panel__flag" />
          <h3 className="gc-book-step-panel__title">Collection address</h3>
        </div>
        <p className="gc-book-step-panel__hint">
          We found your address in <strong>{book.source_country}</strong>.
          To use a different address, update it in{" "}
          <Link to="/dashboard/address" className="gc-book-step-panel__link">Address settings</Link> or enter one below.
        </p>
      </div>

      {/* Tabs */}
      <div className="gc-book-tabs">
        {auth?.isLoggedIn && (
          <button
            type="button"
            className={"gc-book-tab" + (checkedAddress === "default" ? " gc-book-tab--active" : "")}
            onClick={() => setCheckedAddress("default")}
          >
            Saved address
          </button>
        )}
        <button
          type="button"
          className={"gc-book-tab" + (checkedAddress === "custom" ? " gc-book-tab--active" : "")}
          onClick={() => setCheckedAddress("custom")}
        >
          Enter address
        </button>
      </div>

      {/* Default address panel */}
      {checkedAddress === "default" && auth?.isLoggedIn && (
        <div className="gc-book-address-card">
          {!book.source_address || book.source_address.address_line_1 === "" ? (
            <div className="gc-book-address-card__empty">
              <p>No address on file for {book.source_country}.</p>
              <button type="button" className="gc-btn gc-btn--primary" onClick={openEditAddressModal}>
                Create address
              </button>
            </div>
          ) : (
            <dl className="gc-book-address-card__dl">
              <div className="gc-book-address-card__row">
                <dt>Country</dt><dd>{book.source_country} {flagEmoji(book.source_country)}</dd>
              </div>
              <div className="gc-book-address-card__row">
                <dt>Line 1</dt><dd>{book.source_address.address_line_1}</dd>
              </div>
              {book.source_address.address_line_2 && (
                <div className="gc-book-address-card__row">
                  <dt>Line 2</dt><dd>{book.source_address.address_line_2}</dd>
                </div>
              )}
              <div className="gc-book-address-card__row">
                <dt>Postcode</dt><dd>{book.source_address.address_postal_code}</dd>
              </div>
            </dl>
          )}
        </div>
      )}

      {/* Custom address form */}
      {checkedAddress === "custom" && (
        <form className="gc-form" onSubmit={(e) => e.preventDefault()}>
          <div className="gc-form__field">
            <label className="gc-form__label">Country</label>
            <Controller
              control={control}
              name="address_country_code"
              defaultValue={book.source_country}
              render={({ field: { ref } }) => (
                <Select
                  isDisabled
                  inputRef={ref}
                  options={filteredCountryList}
                  value={filteredCountryList.find((c) => c.value === book.source_country)}
                  onChange={(e) => onTodoChange("address_country_code", e.value)}
                  classNamePrefix="gc-select"
                />
              )}
            />
          </div>

          {[
            { id: "name", label: "Full name", placeholder: "Your full name", rules: { required: "Required", maxLength: { value: 255, message: "Max 255 chars" } } },
            { id: "email", label: "Email", placeholder: "your@email.com", rules: { required: "Required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email" } } },
            { id: "phone", label: "Phone", placeholder: "e.g. 447700123456", rules: { required: "Required" } },
            { id: "address_line_1", label: "Address line 1", placeholder: "Street address", rules: { required: "Required" } },
            { id: "address_line_2", label: "Address line 2 (optional)", placeholder: "Apartment, suite…", rules: {} },
            { id: "address_postal_code", label: "Postcode", placeholder: "e.g. SW1A 1AA", rules: { required: "Required" } },
          ].map(({ id, label, placeholder, rules }) => (
            <div className="gc-form__field" key={id}>
              <label className="gc-form__label" htmlFor={`src-${id}`}>{label}</label>
              <input
                type="text"
                id={`src-${id}`}
                className={"gc-form__input" + (errors[id] ? " gc-form__input--error" : "")}
                placeholder={placeholder}
                value={book.address_obj[id] || ""}
                {...register(id, rules)}
                onChange={(e) => onTodoChange(id, e.target.value)}
              />
              {errors[id] && <span className="gc-form__error">{errors[id].message}</span>}
            </div>
          ))}
        </form>
      )}

      {addressError && (
        <div className="gc-alert gc-alert--warning" style={{ marginTop: "0.75rem" }}>
          {addressError}
        </div>
      )}

      <div className="gc-book-step-panel__footer">
        <button type="button" className="gc-btn gc-btn--primary" onClick={handleAddress}>
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default SourceFieldSet;
