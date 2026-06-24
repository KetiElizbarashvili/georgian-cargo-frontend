import React, { useState, useEffect } from "react";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { currency_symbols } from "../../utils/Currency";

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

const ClientCart = () => {
  const [cookies, setCookie, removeCookie] = useCookies(["parcelsCart"]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    setCart(Array.isArray(cookies.parcelsCart) ? cookies.parcelsCart : []);
  }, []);

  const handleRemove = (trackingNumber) => {
    const arr = [...cart];
    const idx = arr.findIndex((x) => x.trackingNumber === trackingNumber);
    if (idx > -1) {
      arr.splice(idx, 1);
      removeCookie("parcelsCart", { path: "/" });
      setCookie("parcelsCart", JSON.stringify(arr), { path: "/" });
      setCart(arr);
      toast.success("Removed from cart!", toastOptions);
    }
  };

  const total =
    cart.length > 0
      ? cart.map((i) => i.total).reduce((a, b) => a + b, 0)
      : 0;

  const payUrl =
    cart.length > 0
      ? `${process.env.REACT_APP_API}/billing/payment/stripe?invoice_ids=${cart
          .map((i) => i.invoiceId)
          .join(",")}`
      : "#";

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Cart</h2>
        <p className="gc-dashboard-section__sub">
          {cart.length === 0 ? "Your cart is empty." : `${cart.length} item${cart.length !== 1 ? "s" : ""} ready to pay.`}
        </p>
      </div>

      {cart.length === 0 && (
        <Link to="/dashboard/cargos" className="gc-btn gc-btn--primary">
          Browse parcels
        </Link>
      )}

      {cart.length > 0 && (
        <>
          <ul className="gc-cart-list">
            {cart.map((item, i) => (
              <li key={i} className="gc-cart-item">
                <span className="gc-cart-item__index">{i + 1}</span>
                <div className="gc-cart-item__info">
                  <p className="gc-cart-item__label">Tracking number</p>
                  <p className="gc-cart-item__value gc-table__mono">{item.trackingNumber}</p>
                </div>
                <div className="gc-cart-item__amount">
                  <p className="gc-cart-item__label">Amount</p>
                  <p className="gc-cart-item__value">
                    {fmt(item.currency, item.total)}
                  </p>
                </div>
                <button
                  type="button"
                  className="gc-cart-item__remove"
                  onClick={() => handleRemove(item.trackingNumber)}
                  aria-label={`Remove ${item.trackingNumber}`}
                >
                  <i className="bi bi-x-lg" aria-hidden="true"></i>
                </button>
              </li>
            ))}
          </ul>

          <div className="gc-cart-summary">
            <div className="gc-cart-summary__total">
              <span className="gc-cart-summary__label">Total</span>
              <span className="gc-cart-summary__amount">
                {fmt(cart[0].currency, total)}
              </span>
            </div>
            <a
              href={payUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gc-btn gc-btn--primary"
            >
              <i className="bi bi-cash-stack" aria-hidden="true"></i>
              Pay with Stripe
            </a>
          </div>

          <div className="gc-form__actions" style={{ marginTop: "0.5rem" }}>
            <Link to="/dashboard/cargos" className="gc-btn-outline">
              Back to parcels
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default ClientCart;
