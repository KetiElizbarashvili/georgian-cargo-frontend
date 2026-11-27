import React, { useState, useEffect, useContext } from "react";
import cargosRequest from "requests/cargos";
import { Spinner } from "react-bootstrap";
import { useRequest } from "hooks";
import { currency_symbols } from "../../utils/Currency";
import { flagEmoji } from "../../utils/FlagEmoji";
import moment from "moment";
import { getPublicParcelByTrackingNumber } from "requests";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";
import { AuthContext } from "context";
import axios from "axios";
import BookNotesModalClient from "components/BookNotesModalClient";
import clientCoupons from "requests/clientCoupons";
import clientApplyCouponOnParcel from "requests/clientApplyCouponOnParcel";
import { TrackingTimeline } from "components/PublicTrackingTable/PublicTrackingTable";

const initFilter = { start: 0, payment_status: "", query: "", limit: 6 };

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const fmt = (currency, amount) =>
  `${currency_symbols(currency)}${amount
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

const ClientParcels = () => {
  const [filter, setFilter] = useState(initFilter);
  const [getTrackingHistory] = useRequest(getPublicParcelByTrackingNumber);
  const [getClientCouponsReq] = useRequest(clientCoupons);
  const [clientApplyCouponOnParcelReq] = useRequest(clientApplyCouponOnParcel);
  const [trackingData, setTrackingData] = useState({ history: {}, lastEvent: null, isDelayed: false, number: "" });
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [getCargos] = useRequest(cargosRequest);
  const [cookies, setCookie, removeCookie] = useCookies(["parcelsCart"]);
  const [showUploadInvoice, setShowUploadInvoice] = useState(false);
  const [file, setFile] = useState(null);
  const [selectedCargoInvoice, setSelectedCargoInvoice] = useState(null);
  const { auth } = useContext(AuthContext);
  const [activeNotes, setActiveNotes] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [coupons, setCoupons] = useState([]);
  const [applyCouponData, setApplyCouponData] = useState({ tracking: "", coupon: "" });
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    getClientCouponsReq({ start: 0, limit: 20 }).then((r) =>
      setCoupons(r?.data?.coupons ?? [])
    ).catch(() => {});
  }, []);

  useEffect(() => {
    if (filter) fetchParcels();
  }, [filter]);

  const fetchParcels = () => {
    getCargos({ ...filter })
      .then((data) => {
        setParcels(data.data.cargos ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const trackCargo = (trackingNumber) => {
    setTrackingData({ history: {}, lastEvent: null, isDelayed: false, number: trackingNumber });
    getTrackingHistory(trackingNumber).then((r) => {
      const next = {};
      let last = null;
      let delayed = false;
      r.data.history.forEach((event) => {
        next[event.type] = { at: event.time };
        if (event.type === "DELAY") delayed = true;
        else last = event.type;
      });
      setTrackingData({ history: next, lastEvent: last, isDelayed: delayed, number: trackingNumber });
      setShowTrackingModal(true);
    });
  };

  const handleApplyCoupon = () => {
    setApplyingCoupon(true);
    clientApplyCouponOnParcelReq(applyCouponData)
      .then(() => {
        setCoupons((prev) => prev.filter((c) => c.code !== applyCouponData.coupon));
        toast.success("Coupon applied!", toastOptions);
        setShowCouponModal(false);
        setTimeout(() => window.location.reload(), 1500);
      })
      .finally(() => setApplyingCoupon(false));
  };

  const isOnCart = (cargo) =>
    Array.isArray(cookies.parcelsCart) &&
    cookies.parcelsCart.some(
      (x) =>
        x.trackingNumber === cargo.tracking_number &&
        x.total === cargo.invoice.total_amount
    );

  const handleAddCart = (cargo) => {
    if (cargo.invoice.payment_status === "PAID") {
      toast.error("Cargo is already paid!", toastOptions);
      return;
    }
    const obj = {
      trackingNumber: cargo.tracking_number,
      invoiceId: cargo.invoice.invoice_id,
      total: cargo.invoice.total_amount,
      currency: cargo.invoice.currency_code,
    };
    const arr = Array.isArray(cookies.parcelsCart) ? [...cookies.parcelsCart] : [];
    if (arr.some((x) => x.trackingNumber === cargo.tracking_number)) {
      toast.error("Already in cart!", toastOptions);
      return;
    }
    arr.push(obj);
    setCookie("parcelsCart", JSON.stringify(arr), { path: "/" });
    toast.success("Added to cart!", toastOptions);
  };

  const handleRemoveCart = (cargo) => {
    const arr = [...(cookies.parcelsCart ?? [])];
    const idx = arr.findIndex(
      (x) =>
        x.trackingNumber === cargo.tracking_number &&
        x.total === cargo.invoice.total_amount
    );
    if (idx > -1) {
      arr.splice(idx, 1);
      removeCookie("parcelsCart", { path: "/" });
      setCookie("parcelsCart", JSON.stringify(arr), { path: "/" });
      toast.success("Removed from cart!", toastOptions);
    }
  };

  const handleInvoiceChange = (e) => setFile(e.target.files[0]);

  useEffect(() => {
    if (!file || !selectedCargoInvoice) return;
    const formData = new FormData();
    formData.append("invoice", file);
    formData.append("tracking_number", selectedCargoInvoice.tracking_number);
    formData.append("fileName", file.name);
    axios
      .post(`${process.env.REACT_APP_API}/customer/invoice`, formData, {
        headers: {
          "content-type": "multipart/form-data",
          Authorization: `Bearer ${auth.accessToken}`,
        },
      })
      .then((r) => {
        setSelectedCargoInvoice((prev) => ({
          ...prev,
          customer_invoices: [...prev.customer_invoices, r.data.invoice_name],
        }));
        fetchParcels();
        toast.success("File uploaded.", toastOptions);
      })
      .catch((err) => toast.error(err.response?.data?.message ?? "Upload failed", toastOptions));
    setFile(null);
  }, [file]);

  const noteCount = (cargo) =>
    (cargo.book_notes ?? []).concat(cargo?.web_notes ?? []).length;

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">My parcels</h2>
      </div>

      {/* Controls */}
      <div className="gc-parcels-toolbar">
        <div className="gc-parcels-toolbar__search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="search"
            className="gc-parcels-toolbar__search-input"
            placeholder="Search parcels…"
            aria-label="Search parcels"
            onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value, start: 0 }))}
          />
        </div>
        <div className="gc-parcels-toolbar__filters" role="group" aria-label="Filter by payment status">
          {[
            { label: "All", value: "" },
            { label: "Unpaid", value: "PENDING" },
            { label: "Paid", value: "PAID" },
          ].map(({ label, value }) => (
            <button
              key={value}
              type="button"
              className={`gc-parcels-toolbar__filter${filter.payment_status === value ? " active" : ""}`}
              onClick={() => setFilter((f) => ({ ...f, payment_status: value, start: 0 }))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loading && parcels.length === 0 && (
        <div className="gc-dashboard-empty">
          <i className="bi bi-box-seam gc-dashboard-empty__icon" aria-hidden="true"></i>
          <p className="gc-dashboard-empty__title">
            {filter.query ? "No parcels match your search" : filter.payment_status ? "No parcels with this status" : "You have no parcels yet"}
          </p>
          <p className="gc-dashboard-empty__text">
            {filter.payment_status || filter.query
              ? "Try another filter or clear the search."
              : "Parcels appear here once we receive them for you."}
          </p>
        </div>
      )}

      {!loading && parcels.length > 0 && (
        <ul className="gc-parcel-list">
          {parcels.map((cargo, i) => (
            <li key={i} className="gc-parcel-card">
              <div className="gc-parcel-card__top">
                <div className="gc-parcel-card__row">
                  <div>
                    <p className="gc-parcel-card__label">Tracking</p>
                    <button
                      type="button"
                      className="gc-parcel-card__track-btn"
                      onClick={() => trackCargo(cargo.tracking_number)}
                    >
                      <i className="bi bi-truck" aria-hidden="true"></i>
                      {cargo.tracking_number}
                    </button>
                  </div>

                  <div>
                    <p className="gc-parcel-card__label">Payment</p>
                    {cargo.invoice.payment_status === "PAID" ? (
                      <span className="gc-badge gc-badge--success">
                        Paid {fmt(cargo.invoice.currency_code, cargo.invoice.total_amount)}
                      </span>
                    ) : (
                      <span className="gc-badge gc-badge--danger">
                        Unpaid {fmt(cargo.invoice.currency_code, cargo.invoice.total_amount)}
                      </span>
                    )}
                    {(cargo.extra_extra_charges?.length ?? 0) > 0 && (
                      <p className="gc-parcel-card__extra">
                        Extra:{" "}
                        {fmt(
                          cargo.invoice.currency_code,
                          cargo.extra_extra_charges
                            .map((c) => c.total)
                            .reduce((a, b) => a + b, 0)
                        )}
                        {cargo.extra_extra_charges[0]?.paid === 1 && (
                          <span className="gc-badge gc-badge--success ms-1">Paid</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="gc-parcel-card__label">Created</p>
                    <p className="gc-parcel-card__value">
                      {moment(cargo.created_at).format("D MMM YYYY")}
                    </p>
                    <span className="gc-badge gc-badge--info">
                      {cargo.status.charAt(0).toUpperCase() +
                        cargo.status.toLowerCase().slice(1).split("_").join(" ")}
                    </span>
                  </div>

                  <div>
                    <p className="gc-parcel-card__label">Route</p>
                    <p className="gc-parcel-card__value">
                      {flagEmoji(cargo.shipping_specs.route.source_country_code)}{" "}
                      {cargo.shipping_specs.sender_information.name}
                    </p>
                    <i className="bi bi-arrow-down" aria-hidden="true"></i>
                    <p className="gc-parcel-card__value">
                      {flagEmoji(cargo.shipping_specs.route.destination_country_code)}{" "}
                      {cargo.shipping_specs.receiver_information.name}
                    </p>
                  </div>

                  {noteCount(cargo) > 0 && (
                    <div>
                      <button
                        type="button"
                        className="gc-btn-outline"
                        onClick={() => {
                          setActiveNotes({
                            tracking: cargo.tracking_number,
                            staff: cargo.staff,
                            notes: (cargo.web_notes ?? []).concat(cargo?.book_notes ?? []),
                          });
                          setShowNotesModal(true);
                        }}
                      >
                        Notes ({noteCount(cargo)})
                      </button>
                    </div>
                  )}
                </div>

                {/* Extra charge payment */}
                {(cargo.extra_extra_charges?.length ?? 0) > 0 &&
                  cargo.extra_extra_charges[0]?.paid === 0 && (
                    <a
                      href={`${process.env.REACT_APP_API}/billing/payment/extra?invoice_id=${cargo.invoice.invoice_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gc-parcel-card__action gc-parcel-card__action--danger"
                    >
                      <i className="bi bi-cash-stack" aria-hidden="true"></i>
                      Pay extra charges
                    </a>
                  )}

                {/* Payment actions */}
                {cargo.invoice.payment_status === "PENDING" && (
                  <div className="gc-parcel-card__actions">
                    {cargo.invoice.discount_amount === 0 ? (
                      <button
                        type="button"
                        className="gc-parcel-card__action gc-parcel-card__action--coupon"
                        onClick={() => {
                          setApplyCouponData({ ...applyCouponData, tracking: cargo.tracking_number });
                          setShowCouponModal(true);
                        }}
                      >
                        <i className="bi bi-ticket-perforated" aria-hidden="true"></i>
                        Apply coupon
                      </button>
                    ) : (
                      <span className="gc-parcel-card__action gc-parcel-card__action--coupon-applied">
                        <i className="bi bi-ticket-perforated" aria-hidden="true"></i>
                        Coupon applied ({fmt(cargo.invoice.currency_code, cargo.invoice.discount_amount)})
                      </span>
                    )}

                    <a
                      href={`${process.env.REACT_APP_API}/billing/payment/stripe?invoice_ids=${cargo.invoice.invoice_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gc-parcel-card__action gc-parcel-card__action--pay"
                    >
                      <i className="bi bi-cash-stack" aria-hidden="true"></i>
                      Pay with Stripe
                    </a>

                    {cargo.checkout?.length > 1 && (
                      <a
                        href={`${process.env.REACT_APP_API}/billing/payment/stripe?invoice_ids=${cargo.checkout.join(",")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gc-parcel-card__action gc-parcel-card__action--pay"
                      >
                        Pay all {cargo.checkout.length} parcels
                      </a>
                    )}

                    {cargo.status !== "RELEASED" && (
                      <button
                        type="button"
                        className="gc-parcel-card__action gc-parcel-card__action--upload"
                        onClick={() => {
                          setSelectedCargoInvoice(cargo);
                          setShowUploadInvoice(true);
                        }}
                      >
                        <i className="bi bi-receipt" aria-hidden="true"></i>
                        Invoice ({cargo.customer_invoices?.length ?? 0})
                      </button>
                    )}

                    {!isOnCart(cargo) ? (
                      <button
                        type="button"
                        className="gc-parcel-card__action gc-parcel-card__action--cart"
                        onClick={() => handleAddCart(cargo)}
                      >
                        <i className="bi bi-cart-check" aria-hidden="true"></i>
                        Add to cart
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="gc-parcel-card__action gc-parcel-card__action--cart-remove"
                        onClick={() => handleRemoveCart(cargo)}
                      >
                        <i className="bi bi-check-lg" aria-hidden="true"></i>
                        In cart
                      </button>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="gc-table__pagination">
        <button
          type="button"
          className="gc-btn-outline"
          disabled={filter.start === 0}
          onClick={() => setFilter((f) => ({ ...f, start: Math.max(0, f.start - f.limit) }))}
        >
          Previous
        </button>
        <button
          type="button"
          className="gc-btn-outline"
          disabled={parcels.length < filter.limit}
          onClick={() => setFilter((f) => ({ ...f, start: f.start + f.limit }))}
        >
          Next
        </button>
      </div>

      {/* Tracking modal */}
      {showTrackingModal && (
        <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-label="Tracking details">
          <div className="gc-modal gc-modal--lg">
            <div className="gc-modal__header">
              <h3 className="gc-modal__title">
                Tracking: <span className="gc-table__mono">{trackingData.number}</span>
              </h3>
              <button
                type="button"
                className="gc-modal__close"
                onClick={() => setShowTrackingModal(false)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>
            <div className="gc-modal__body">
              <TrackingTimeline
                itemHistory={trackingData.history}
                lastEvent={trackingData.lastEvent}
                isDelayed={trackingData.isDelayed}
              />
            </div>
          </div>
        </div>
      )}

      {/* Upload invoice modal */}
      {showUploadInvoice && selectedCargoInvoice && (
        <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-label="Upload invoice">
          <div className="gc-modal">
            <div className="gc-modal__header">
              <h3 className="gc-modal__title">Upload invoice</h3>
              <button
                type="button"
                className="gc-modal__close"
                onClick={() => setShowUploadInvoice(false)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>
            <div className="gc-modal__body">
              {(selectedCargoInvoice.customer_invoices?.length ?? 0) > 0 && (
                <ol className="gc-invoice-list">
                  {selectedCargoInvoice.customer_invoices.map((name, idx) => (
                    <li key={idx}>
                      <a
                        href={`${process.env.REACT_APP_API}/customer/invoice?file=${name}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gc-auth-form__link"
                      >
                        {name}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
              <p className="gc-dashboard-section__sub">Invoice must be image or PDF (max 5 files).</p>
              <label className="gc-btn gc-btn--primary" htmlFor="invoice-file-input">
                <input
                  id="invoice-file-input"
                  type="file"
                  className="gc-sr-only"
                  onChange={handleInvoiceChange}
                  disabled={( selectedCargoInvoice.customer_invoices?.length ?? 0) >= 5}
                />
                {(selectedCargoInvoice.customer_invoices?.length ?? 0) >= 5
                  ? "Maximum 5 files reached"
                  : "Choose file"}
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Coupon modal */}
      {showCouponModal && (
        <div className="gc-modal-backdrop" role="dialog" aria-modal="true" aria-label="Apply coupon">
          <div className="gc-modal">
            <div className="gc-modal__header">
              <h3 className="gc-modal__title">Apply coupon</h3>
              <button
                type="button"
                className="gc-modal__close"
                onClick={() => setShowCouponModal(false)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>
            <div className="gc-modal__body">
              {coupons.length > 0 && (
                <div className="gc-coupon-chips">
                  {coupons.map((cp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`gc-coupon-chip${applyCouponData.coupon === cp.code ? " active" : ""}`}
                      onClick={() => setApplyCouponData((d) => ({ ...d, coupon: cp.code }))}
                    >
                      {cp.code} ({JSON.parse(cp.metadata)?.percent ?? "—"} off)
                    </button>
                  ))}
                </div>
              )}
              <div className="gc-form__field" style={{ marginTop: "1rem" }}>
                <label className="gc-form__label" htmlFor="coupon-code-input">Or enter code manually</label>
                <input
                  id="coupon-code-input"
                  type="text"
                  className="gc-form__input"
                  placeholder="Coupon code"
                  value={applyCouponData.coupon}
                  onChange={(e) =>
                    setApplyCouponData((d) => ({ ...d, coupon: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="gc-modal__footer">
              <button
                type="button"
                className="gc-btn-outline"
                onClick={() => setShowCouponModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="gc-btn gc-btn--primary"
                onClick={handleApplyCoupon}
                disabled={applyingCoupon || !applyCouponData.coupon}
              >
                {applyingCoupon ? <Spinner animation="border" size="sm" /> : "Apply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeNotes?.notes?.length > 0 && (
        <BookNotesModalClient
          activeNotes={activeNotes}
          closeNotesModalModal={() => setShowNotesModal(false)}
          showNotesModal={showNotesModal}
          openNotesModalModal={() => setShowNotesModal(true)}
          auth={auth}
          setActiveNotes={setActiveNotes}
          books={parcels}
          setBooks={setParcels}
          canAddNote={false}
        />
      )}
    </div>
  );
};

export default ClientParcels;
