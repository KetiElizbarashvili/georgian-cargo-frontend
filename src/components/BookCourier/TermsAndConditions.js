import { useState } from "react";
import { Link } from "react-router-dom";
import { Spinner } from "react-bootstrap";

const TermsAndConditions = ({ book, proceedNextFieldSet, bookingNextStepping }) => {
  const [agreed, setAgreed] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleSubmit = () => {
    if (!agreed) {
      setShowError(true);
      return;
    }
    proceedNextFieldSet();
  };

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Terms & conditions</h3>
        <p className="gc-book-step-panel__hint">
          Please read and accept before submitting your booking.
        </p>
      </div>

      <form className="gc-form" onSubmit={(e) => e.preventDefault()}>
        <label className="gc-book-checkbox">
          <input
            type="checkbox"
            className="gc-book-checkbox__input"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              if (e.target.checked) setShowError(false);
            }}
          />
          <span className="gc-book-checkbox__box"></span>
          <span className="gc-book-checkbox__label">
            I agree to the{" "}
            <a
              href="https://drive.google.com/file/d/11QGFmVGK__noTfeE9N61cSATQIydt7hR/view"
              target="_blank"
              rel="noopener noreferrer"
              className="gc-book-step-panel__link"
            >
              Terms & Conditions
            </a>
          </span>
        </label>
        {showError && (
          <span className="gc-form__error">You must accept the terms to continue</span>
        )}
      </form>

      <div className="gc-book-step-panel__footer">
        <Link to="/dashboard/bookings" className="gc-btn-outline">
          Cancel
        </Link>
        <button
          type="button"
          className="gc-btn gc-btn--primary"
          onClick={handleSubmit}
          disabled={bookingNextStepping}
        >
          {bookingNextStepping ? <Spinner animation="border" size="sm" /> : "Submit booking"}
        </button>
      </div>
    </div>
  );
};

export default TermsAndConditions;
