import { useEffect } from "react";
import { useForm } from "react-hook-form";

const ItemDetailsModal = ({
  saveItemDetails,
  onTodoChange,
  activeItemId,
  itemObj,
  closeItemDetailsModal,
  showItemDetailsModal,
}) => {
  const { register, setValue, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (showItemDetailsModal) {
      setValue("weight", "");
      setValue("value", "");
      setValue("dimensions", "");
      setValue("details", "");
    }
  }, [showItemDetailsModal]);

  if (!showItemDetailsModal) return null;

  return (
    <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="item-details-title">
      <div className="gc-modal">
        <div className="gc-modal__header">
          <h3 className="gc-modal__title" id="item-details-title">
            Item details — item #{activeItemId}
          </h3>
          <button type="button" className="gc-modal__close" onClick={closeItemDetailsModal} aria-label="Close">
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <div className="gc-modal__body">
          <form className="gc-form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="item-weight">Weight (kg)</label>
              <div className="gc-book-counter" style={{ maxWidth: "200px" }}>
                <input
                  type="number"
                  id="item-weight"
                  step="0.1"
                  min="0.1"
                  className={"gc-form__input" + (errors.weight ? " gc-form__input--error" : "")}
                  placeholder="e.g. 4.5"
                  value={itemObj?.item.weight || ""}
                  {...register("weight", {
                    required: "Required",
                    valueAsNumber: true,
                    validate: (v) => v > 0 || "Must be > 0",
                    onChange: (e) => onTodoChange("item.weight", e.target.value),
                  })}
                />
                <span className="gc-book-counter__unit">kg</span>
              </div>
              {errors.weight && <span className="gc-form__error">{errors.weight.message}</span>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="item-dimensions">Dimensions</label>
              <input
                type="text"
                id="item-dimensions"
                className={"gc-form__input" + (errors.dimensions ? " gc-form__input--error" : "")}
                placeholder="e.g. 20cm × 30cm × 50cm"
                value={itemObj?.item.dimensions || ""}
                {...register("dimensions", {
                  required: "Required",
                  maxLength: { value: 255, message: "Max 255" },
                  onChange: (e) => onTodoChange("item.dimensions", e.target.value),
                })}
              />
              <span className="gc-form__hint">Width × Length × Height</span>
              {errors.dimensions && <span className="gc-form__error">{errors.dimensions.message}</span>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="item-value">Value</label>
              <input
                type="text"
                id="item-value"
                className={"gc-form__input" + (errors.value ? " gc-form__input--error" : "")}
                placeholder="e.g. 100 EUR"
                value={itemObj?.item.value || ""}
                {...register("value", {
                  required: "Required",
                  maxLength: { value: 255, message: "Max 255" },
                  onChange: (e) => onTodoChange("item.value", e.target.value),
                })}
              />
              <span className="gc-form__hint">Declared market value of this item</span>
              {errors.value && <span className="gc-form__error">{errors.value.message}</span>}
            </div>

            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="item-details">Contents</label>
              <textarea
                id="item-details"
                className={"gc-form__input gc-form__textarea" + (errors.details ? " gc-form__input--error" : "")}
                rows={3}
                placeholder="What's inside? e.g. clothes, electronics…"
                value={itemObj?.item.details || ""}
                {...register("details", {
                  required: "Required",
                  maxLength: { value: 255, message: "Max 255" },
                  onChange: (e) => onTodoChange("item.details", e.target.value),
                })}
              />
              {errors.details && <span className="gc-form__error">{errors.details.message}</span>}
            </div>
          </form>
        </div>

        <div className="gc-modal__footer">
          <button type="button" className="gc-btn-outline" onClick={closeItemDetailsModal}>
            Cancel
          </button>
          <button
            type="button"
            className="gc-btn gc-btn--primary"
            onClick={() => handleSubmit(saveItemDetails)()}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;
