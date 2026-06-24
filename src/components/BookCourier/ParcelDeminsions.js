import { useForm } from "react-hook-form";

const fields = [
  { id: "parcels_weight", label: "Weight", placeholder: "e.g. 15 kg", hint: "Approximate total weight" },
  { id: "parcels_deminsions", label: "Dimensions", placeholder: "e.g. 40×30×20 cm", hint: "Width × Length × Height" },
  { id: "parcels_content", label: "Content & value", placeholder: "e.g. clothes, 300 GBP", hint: "What's inside and its market value" },
];

const ParcelDeminsions = ({ book, proceedNextFieldSet, updateBook }) => {
  const { register, handleSubmit, formState: { errors } } = useForm();

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Parcel details</h3>
        <p className="gc-book-step-panel__hint">Enter the approximate weight, dimensions and contents.</p>
      </div>

      <form className="gc-form" onSubmit={(e) => e.preventDefault()}>
        {fields.map(({ id, label, placeholder, hint }) => (
          <div className="gc-form__field" key={id}>
            <label className="gc-form__label" htmlFor={id}>{label}</label>
            <input
              type="text"
              id={id}
              className={"gc-form__input" + (errors[id] ? " gc-form__input--error" : "")}
              placeholder={placeholder}
              value={book[id] || ""}
              {...register(id, { required: "Required", maxLength: { value: 255, message: "Max 255 chars" } })}
              onChange={({ target: { value } }) => updateBook(id, value)}
            />
            {hint && <span className="gc-form__hint">{hint}</span>}
            {errors[id] && <span className="gc-form__error">{errors[id].message}</span>}
          </div>
        ))}
      </form>

      <div className="gc-book-step-panel__footer">
        <button type="button" className="gc-btn gc-btn--primary" onClick={handleSubmit(proceedNextFieldSet)}>
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default ParcelDeminsions;
