import { useForm } from "react-hook-form";

const ReceiverDetails = ({ book, proceedNextFieldSet, updateBook }) => {
  const { register, handleSubmit, formState: { errors } } = useForm();

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Receiver details</h3>
        <p className="gc-book-step-panel__hint">
          Enter the name, phone, and address for each recipient — one per parcel.
        </p>
      </div>

      <form className="gc-form" onSubmit={(e) => e.preventDefault()}>
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="receiver_details">Recipient info</label>
          <textarea
            id="receiver_details"
            className={"gc-form__input gc-form__textarea" + (errors.receiver_details ? " gc-form__input--error" : "")}
            rows={6}
            placeholder={"Recipient 1: John Smith, +995555123456, Tbilisi, Rustaveli Ave 1\nRecipient 2: …"}
            value={book.receiver_details || ""}
            {...register("receiver_details", {
              required: "Required",
              maxLength: { value: 10000, message: "Max 10000 chars" },
            })}
            onChange={({ target: { value } }) => updateBook("receiver_details", value)}
          />
          {errors.receiver_details && (
            <span className="gc-form__error">{errors.receiver_details.message}</span>
          )}
        </div>
      </form>

      <div className="gc-book-step-panel__footer">
        <button type="button" className="gc-btn gc-btn--primary" onClick={handleSubmit(proceedNextFieldSet)}>
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default ReceiverDetails;
