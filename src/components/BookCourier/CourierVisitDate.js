import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";

const CourierVisitDate = ({ book, setBook, bookItemObj, proceedNextFieldSet, updateBook }) => {
  const { register, setValue, handleSubmit, formState: { errors } } = useForm();
  const [showInfo, setShowInfo] = useState(true);
  const [atLeastOneSelected, setAtLeastOneSelected] = useState(true);

  useEffect(() => {
    setValue("parcels_count", book.items.length);
  }, [book.items]);

  const validDate = (d) => new Date(d).setHours(24, 0, 0, 0) > new Date().setHours(0, 0, 0, 0);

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
        <h3 className="gc-book-step-panel__title">Visit date, parcel count & service</h3>
        <p className="gc-book-step-panel__hint">
          It's best to book the day before. Choose home collection or drop-off.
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
        {/* Date */}
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="visit_date">Courier visit date</label>
          <input
            type="date"
            id="visit_date"
            className={"gc-form__input" + (errors.visit_date ? " gc-form__input--error" : "")}
            value={book.visit_date?.slice(0, 10) || ""}
            {...register("visit_date", {
              required: "Required",
              validate: (v) => validDate(v) || "Date must be in the future",
            })}
            onChange={({ target: { value } }) => updateBook("visit_date", value)}
          />
          {errors.visit_date && <span className="gc-form__error">{errors.visit_date.message}</span>}
        </div>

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
          {!atLeastOneSelected && (
            <span className="gc-form__error">Please select a service type</span>
          )}
        </div>
      </div>

      <div className="gc-book-step-panel__footer">
        <button
          type="button"
          className="gc-btn gc-btn--primary"
          onClick={handleSubmit(
            (book.home_collection || book.drop_off) ? proceedNextFieldSet : () => setAtLeastOneSelected(false)
          )}
        >
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default CourierVisitDate;
