import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { Spinner } from "react-bootstrap";

const EditAddressModal = ({
  addresses,
  showEditAddressModal,
  closeEditAddressModal,
  filteredCountryList,
  onTodoChange,
  updateAddress,
  addressIsSaving,
}) => {
  const { control, formState: { errors } } = useForm();

  if (!showEditAddressModal) return null;

  return (
    <div
      className="gc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
    >
      <div className="gc-modal gc-modal--lg">
        <div className="gc-modal__header">
          <h3 className="gc-modal__title" id="address-modal-title">
            {addresses.address_line_1 ? "Edit address" : "Add address"}
          </h3>
          <button
            type="button"
            className="gc-modal__close"
            onClick={closeEditAddressModal}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>
        <div className="gc-modal__body">
          <div className="gc-form">
            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="addr-country">Country</label>
              <Controller
                control={control}
                name="address_country_code"
                defaultValue={addresses.address_country_code}
                render={({ field: { ref } }) => (
                  <Select
                    inputRef={ref}
                    options={filteredCountryList}
                    value={filteredCountryList.find(
                      (c) => c.value === addresses.address_country_code
                    )}
                    onChange={(e) => onTodoChange("address_country_code", e.value)}
                    inputId="addr-country"
                    classNamePrefix="gc-select"
                  />
                )}
              />
              {errors.address_country_code && (
                <p className="gc-form__error">Please select a country</p>
              )}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="addr-line1">Address line 1</label>
              <input
                type="text"
                id="addr-line1"
                className="gc-form__input"
                value={addresses.address_line_1 || ""}
                placeholder="e.g. 12 High Street"
                autoComplete="off"
                onChange={(e) => onTodoChange("address_line_1", e.target.value)}
              />
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="addr-line2">
                Address line 2 <span className="gc-form__label-optional">(optional)</span>
              </label>
              <input
                type="text"
                id="addr-line2"
                className="gc-form__input"
                value={addresses.address_line_2 || ""}
                placeholder="Apartment, suite, etc."
                autoComplete="off"
                onChange={(e) => onTodoChange("address_line_2", e.target.value)}
              />
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="addr-postal">Postal code</label>
              <input
                type="text"
                id="addr-postal"
                className="gc-form__input"
                value={addresses.address_postal_code || ""}
                placeholder="e.g. SW1A 1AA"
                autoComplete="off"
                onChange={(e) => onTodoChange("address_postal_code", e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="gc-modal__footer">
          <button type="button" className="gc-btn-outline" onClick={closeEditAddressModal}>
            Cancel
          </button>
          <button
            type="button"
            className="gc-btn gc-btn--primary"
            onClick={updateAddress}
            disabled={addressIsSaving}
          >
            {addressIsSaving ? <Spinner animation="border" size="sm" /> : "Save address"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditAddressModal;
