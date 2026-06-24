import React, { useState, useEffect } from "react";
import { useRequest } from "hooks";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import ReceiverAddressModal from "./ReceiverAddressModal";
import ItemDetailsModal from "./ItemDetailsModal";
import getRoutes from "requests/getRoutes";
import countryListAllIsoData from "utils/CountryList";
import { flagEmoji } from "utils/FlagEmoji";
import invertColor from "utils/invertColor";
import { toast } from "react-toastify";

const toastOptions = { position: toast.POSITION.TOP_RIGHT, autoClose: 5000 };

const Items = ({
  colors,
  book,
  setBook,
  bookItemObj,
  proceedNextFieldSet,
  addressReceivers,
  setReceiversStart,
  receiversStart,
  addressReceiversLoading,
  setReceiversCountryCode,
}) => {
  const { destinationCountry } = useParams();
  const [showReceiverModal, setShowReceiverModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [itemIsSaving] = useState(false);
  const [getRoutesData] = useRequest(getRoutes);
  const [filteredCountryList, setFilteredCountryList] = useState([]);
  const [activeItemId, setActiveItemId] = useState(null);
  const [itemObj, setItemObj] = useState(null);
  const { handleSubmit } = useForm();

  useEffect(() => {
    getRoutesData().then((response) => {
      setFilteredCountryList(
        countryListAllIsoData.filter((obj) =>
          response.data?.routes.map((a) => a.code).includes(obj.value)
        )
      );
    });
  }, []);

  const onTodoChange = (index, value) => {
    const [first, second] = index.split(".");
    setItemObj((prev) => ({ ...prev, [first]: { ...prev[first], [second]: value } }));
  };

  const openReceiver = (id) => {
    const found = book.items.find((x) => x.item.id === id);
    if (found) {
      setItemObj(found);
    } else {
      const obj = JSON.parse(JSON.stringify(bookItemObj));
      obj.item.id = id;
      setItemObj(obj);
    }
    setActiveItemId(id);
    setShowReceiverModal(true);
  };

  const openDetails = (id) => {
    const found = book.items.find((x) => x.item.id === id);
    if (found) {
      setItemObj(found);
    } else {
      const obj = JSON.parse(JSON.stringify(bookItemObj));
      obj.item.id = id;
      setItemObj(obj);
    }
    setActiveItemId(id);
    setShowDetailsModal(true);
  };

  const applyItemObj = () => {
    setBook({
      ...book,
      items: book.items.map((item) =>
        activeItemId === item.item.id ? itemObj : item
      ),
    });
  };

  const setFlag = (id, key) => {
    setBook({
      ...book,
      items: book.items.map((item) =>
        id === item.item.id ? { ...item, [key]: !item[key] } : item
      ),
    });
  };

  const addItem = () => {
    const obj = JSON.parse(JSON.stringify(bookItemObj));
    obj.item.id = book.items.length + 1;
    obj.address.country_code = destinationCountry;
    setBook({ ...book, items: [...book.items, obj] });
  };

  const deleteItem = (id) => {
    const filtered = book.items
      .filter((el) => el.item.id !== id)
      .map((it, i) => ({ ...it, item: { ...it.item, id: i + 1 } }));
    setBook({ ...book, items: filtered });
  };

  const handleNext = () => {
    if (book.items.length === 0) {
      toast.error("Please add at least one item.", toastOptions);
      return;
    }
    const invalid = book.items.find(
      (item) => item.item.weight === 0 || item.address.line_1 === ""
    );
    if (invalid) {
      toast.error("Please fill in all item details (address + weight).", toastOptions);
      return;
    }
    proceedNextFieldSet();
  };

  return (
    <div className="gc-book-step-panel">
      <div className="gc-book-step-panel__header">
        <h3 className="gc-book-step-panel__title">Item details</h3>
        <p className="gc-book-step-panel__hint">
          Fill receiver address and weight/dimensions for each of your {book.items.length} item
          {book.items.length !== 1 ? "s" : ""}.
        </p>
      </div>

      <div className="gc-table-wrap">
        <table className="gc-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Receiver address</th>
              <th>Item details</th>
              <th>
                Insurance
                <span className="gc-book-info-tip" title="Coverage for lost or damaged items">
                  <i className="bi bi-info-circle ms-1" aria-hidden="true"></i>
                </span>
              </th>
              <th>
                Delivery to address
                <span className="gc-book-info-tip" title="Courier delivers directly to receiver's address">
                  <i className="bi bi-info-circle ms-1" aria-hidden="true"></i>
                </span>
              </th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {book.items.map((bk, i) => {
              const color = "#" + (colors[bk.item.id] || "cccccc");
              const hasAddr = book.items.find(
                (it) => it.item?.id === bk.item.id && it.address.line_1 !== ""
              );
              const hasDetails = book.items.find(
                (it) => it.item?.id === bk.item.id && it.item.weight !== 0
              );
              return (
                <tr key={i}>
                  <td>
                    <span className="gc-book-item-dot" style={{ background: color }}>
                      {bk.item.id}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      style={hasAddr ? { background: color, color: invertColor(colors[bk.item.id], true) } : {}}
                      className={"gc-book-cell-btn" + (!hasAddr ? " gc-book-cell-btn--empty" : "")}
                      onClick={() => {
                        if (!hasAddr) openReceiver(bk.item.id);
                      }}
                      title={hasAddr ? `${bk.address?.line_1}, ${bk.address?.postal_code}` : "Click to enter"}
                    >
                      {hasAddr ? (
                        <>
                          {flagEmoji(bk.address?.country_code)} {bk.address?.name || "Entered"}
                        </>
                      ) : (
                        <><i className="bi bi-plus" aria-hidden="true"></i> Enter</>
                      )}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      style={hasDetails ? { background: color, color: invertColor(colors[bk.item.id], true) } : {}}
                      className={"gc-book-cell-btn" + (!hasDetails ? " gc-book-cell-btn--empty" : "")}
                      onClick={() => {
                        if (!hasDetails) openDetails(bk.item.id);
                      }}
                      title={hasDetails ? `${bk.item.weight}kg — ${bk.item.details}` : "Click to enter"}
                    >
                      {hasDetails ? (
                        <>{bk.item.weight} kg</>
                      ) : (
                        <><i className="bi bi-plus" aria-hidden="true"></i> Enter</>
                      )}
                    </button>
                  </td>
                  <td>
                    <label className="gc-book-toggle-cell">
                      <input
                        type="checkbox"
                        className="gc-toggle"
                        checked={!!bk.insurance}
                        onChange={() => setFlag(bk.item.id, "insurance")}
                        id={`ins-${bk.item.id}`}
                      />
                      <span className="gc-toggle__label" htmlFor={`ins-${bk.item.id}`}></span>
                    </label>
                  </td>
                  <td>
                    <label className="gc-book-toggle-cell">
                      <input
                        type="checkbox"
                        className="gc-toggle"
                        checked={!!bk.to_be_delivered}
                        onChange={() => setFlag(bk.item.id, "to_be_delivered")}
                        id={`del-${bk.item.id}`}
                      />
                      <span className="gc-toggle__label" htmlFor={`del-${bk.item.id}`}></span>
                    </label>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="gc-parcel-card__action gc-parcel-card__action--danger"
                      onClick={() => deleteItem(bk.item.id)}
                      aria-label={`Remove item ${bk.item.id}`}
                    >
                      <i className="bi bi-trash" aria-hidden="true"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td colSpan={6}>
                <button type="button" className="gc-btn-outline" onClick={addItem}>
                  <i className="bi bi-plus-lg" aria-hidden="true"></i> Add item
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="gc-book-step-panel__footer">
        <button type="button" className="gc-btn gc-btn--primary" onClick={handleNext}>
          Next <i className="bi bi-arrow-right-short" aria-hidden="true"></i>
        </button>
      </div>

      <ReceiverAddressModal
        book={book}
        activeItemId={activeItemId}
        itemObj={itemObj}
        setItemObj={setItemObj}
        closeEditReceiverAddressModal={() => setShowReceiverModal(false)}
        openEditReceiverAddressModal={() => setShowReceiverModal(true)}
        onTodoChange={onTodoChange}
        itemIsSaving={itemIsSaving}
        showEditReceiverAddressModal={showReceiverModal}
        filteredCountryList={filteredCountryList}
        addressReceivers={addressReceivers}
        setReceiversStart={setReceiversStart}
        receiversStart={receiversStart}
        addressReceiversLoading={addressReceiversLoading}
        saveItemAddress={() => { applyItemObj(); setShowReceiverModal(false); }}
        setReceiversCountryCode={setReceiversCountryCode}
        destinationCountry={destinationCountry}
      />
      <ItemDetailsModal
        saveItemDetails={() => { applyItemObj(); setShowDetailsModal(false); }}
        book={book}
        onTodoChange={onTodoChange}
        activeItemId={activeItemId}
        itemObj={itemObj}
        setItemObj={setItemObj}
        closeItemDetailsModal={() => setShowDetailsModal(false)}
        showItemDetailsModal={showDetailsModal}
      />
    </div>
  );
};

export default Items;
