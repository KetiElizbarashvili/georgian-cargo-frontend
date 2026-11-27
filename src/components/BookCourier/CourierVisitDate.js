import { useFormContext } from "react-hook-form";
import { useEffect, useState } from "react";

const CourierVisitDate = ({ book, setBook, bookItemObj, updateBook }) => {
  const { register, setValue, trigger, formState: { errors } } = useFormContext();
  const [showInfo, setShowInfo] = useState(true);

  useEffect(() => {
    setValue("parcels_count", book.items.length);
  }, [book.items]);

  // Re-validate the service-type gate once `book` has actually settled to the new
  // value — validating synchronously inside the radio's onChange would race against
  // the still-pending setBook() update and see the stale value.
  useEffect(() => {
    if (errors.service_type_ok) trigger("service_type_ok");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.drop_off, book.home_collection]);

  const updateCount = (delta) => {
    if (delta === "-") {
      setBook({ ...book, items: book.items.slice(0, -1) });
    } else {
      const obj = JSON.parse(JSON.stringify(bookItemObj));
      obj.item.id = book.items.length + 1;
      setBook({ ...book, items: [...book.items, obj] });
    }
  };

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Parcel count & service</h3>
        <p className="gc-book-step-panel__hint">
          Choose home collection or drop-off — our agent will contact you to arrange a visit date and time.
        </p>
      </div>

      {showInfo && (
        <div className="gc-alert gc-alert--info" style={{ marginBottom: "1.25rem" }}>
          <i className="bi bi-info-circle me-2" aria-hidden="true"></i>
          Our agent will contact you to confirm the exact visit time.
          <button type="button" className="gc-alert__dismiss" onClick={() => setShowInfo(false)} aria-label="Dismiss">
            <i className="bi bi-x" aria-hidden="true"></i>
          </button>
        </div>
      )}

      <div className="gc-book-step-panel__grid">
        {/* Parcel count */}
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="parcels_count">Number of parcels</label>
          <div className="gc-book-counter">
            <button type="button" className="gc-book-counter__btn" onClick={() => updateCount("-")}>−</button>
            <input
              type="text"
              id="parcels_count"
              className="gc-book-counter__input"
              value={book.items.length}
              readOnly
              {...register("parcels_count", {
                required: true,
                validate: (v) => v > 0 || "At least 1 parcel required",
              })}
              onChange={() => setValue("parcels_count", book.items.length)}
            />
            <button type="button" className="gc-book-counter__btn" onClick={() => updateCount("+")}>+</button>
          </div>
          {errors.parcels_count && <span className="gc-form__error">At least 1 parcel required</span>}
        </div>

        {/* Service type */}
        <div className="gc-form__field">
          <label className="gc-form__label">Service type</label>
          <div className="gc-book-service-opts">
            <label className={"gc-book-service-opt" + (book.drop_off === 1 ? " gc-book-service-opt--active" : "")}>
              <input
                type="radio"
                name="service_type"
                checked={book.drop_off === 1}
                onChange={() => setBook({ ...book, drop_off: 1, home_collection: 0 })}
                className="gc-sr-only"
              />
              <i className="bi bi-building" aria-hidden="true"></i>
              <span>Drop Off</span>
              <small>You bring parcels to our office</small>
            </label>
            <label className={"gc-book-service-opt" + (book.home_collection === 1 ? " gc-book-service-opt--active" : "")}>
              <input
                type="radio"
                name="service_type"
                checked={book.home_collection === 1}
                onChange={() => setBook({ ...book, home_collection: 1, drop_off: 0 })}
                className="gc-sr-only"
              />
              <i className="bi bi-house-door" aria-hidden="true"></i>
              <span>Home Collection</span>
              <small>Courier visits your address</small>
            </label>
          </div>
          <input
            type="hidden"
            {...register("service_type_ok", {
              validate: () => (book.home_collection || book.drop_off) ? true : "Please select a service type",
            })}
          />
          {errors.service_type_ok && (
            <span className="gc-form__error">{errors.service_type_ok.message}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourierVisitDate;
