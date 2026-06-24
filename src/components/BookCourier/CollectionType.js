import { useState } from "react";

const CollectionType = ({ book, setBook, proceedNextFieldSet }) => {
  const [error, setError] = useState(false);

  const handleNext = () => {
    if (!book.home_collection && !book.drop_off) {
      setError(true);
      return;
    }
    setError(false);
    proceedNextFieldSet();
  };

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Service type</h3>
        <p className="gc-book-step-panel__hint">
          Choose how you'll get your parcels to us.
        </p>
      </div>

      <div className="gc-book-service-opts">
        <label className={"gc-book-service-opt" + (book.drop_off === 1 ? " gc-book-service-opt--active" : "")}>
          <input
            type="radio"
            name="service_type"
            checked={book.drop_off === 1}
            onChange={() => { setBook({ ...book, drop_off: 1, home_collection: 0 }); setError(false); }}
            className="gc-sr-only"
          />
          <i className="bi bi-building" aria-hidden="true"></i>
          <span>Drop Off</span>
          <small>You deliver your parcels to our office</small>
        </label>

        <label className={"gc-book-service-opt" + (book.home_collection === 1 ? " gc-book-service-opt--active" : "")}>
          <input
            type="radio"
            name="service_type"
            checked={book.home_collection === 1}
            onChange={() => { setBook({ ...book, home_collection: 1, drop_off: 0 }); setError(false); }}
            className="gc-sr-only"
          />
          <i className="bi bi-house-door" aria-hidden="true"></i>
          <span>Home Collection</span>
          <small>Courier visits your address to pick up</small>
        </label>
      </div>

      {error && <span className="gc-form__error" style={{ marginTop: "0.5rem", display: "block" }}>Please select a service type</span>}

      <div className="gc-book-step-panel__footer">
        <button type="button" className="gc-btn gc-btn--primary" onClick={handleNext}>
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default CollectionType;
