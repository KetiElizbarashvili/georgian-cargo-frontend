import { useFormContext } from "react-hook-form";

const TermsAndConditions = () => {
  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Terms & conditions</h3>
      </div>

      <label className="gc-book-checkbox">
        <input
          type="checkbox"
          className="gc-book-checkbox__input"
          {...register("agreed_terms", { required: "You must accept the terms to continue" })}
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
      {errors.agreed_terms && (
        <span className="gc-form__error">{errors.agreed_terms.message}</span>
      )}
    </div>
  );
};

export default TermsAndConditions;
