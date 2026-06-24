import { useForm } from "react-hook-form";
import { useEffect } from "react";

const ParcelsCount = ({ book, setBook, bookItemObj, proceedNextFieldSet }) => {
  const { register, setValue, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    setValue("parcels_count", book.items.length);
  }, [book.items]);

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
        <h3 className="gc-book-step-panel__title">Parcels count</h3>
        <p className="gc-book-step-panel__hint">How many parcels are you sending?</p>
      </div>

      <div className="gc-form__field" style={{ maxWidth: "220px" }}>
        <label className="gc-form__label" htmlFor="pc_count">Number of parcels</label>
        <div className="gc-book-counter">
          <button type="button" className="gc-book-counter__btn" onClick={() => updateCount("-")}>−</button>
          <input
            type="text"
            id="pc_count"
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

      <div className="gc-book-step-panel__footer">
        <button
          type="button"
          className="gc-btn gc-btn--primary"
          onClick={handleSubmit(proceedNextFieldSet)}
        >
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
};

export default ParcelsCount;
