import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useCookies } from "react-cookie";
import { useLogout } from "hooks";
import "bootstrap-icons/font/bootstrap-icons.css";

const isActive = (location, path) =>
  location.pathname.startsWith("/" + path);

const NavItem = ({ to, icon, label }) => {
  const location = useLocation();
  return (
    <li>
      <Link
        to={to}
        className={`gc-dashboard-nav__link${isActive(location, to.slice(1)) ? " gc-dashboard-nav__link--active" : ""}`}
      >
        <i className={`bi ${icon} gc-dashboard-nav__icon`} aria-hidden="true"></i>
        <span>{label}</span>
      </Link>
    </li>
  );
};

const ClientNavMenu = () => {
  const [cookies] = useCookies(["parcelsCart"]);
  const { logout } = useLogout();
  const cartCount = Array.isArray(cookies.parcelsCart) ? cookies.parcelsCart.length : 0;

  return (
    <div className="gc-dashboard-nav__menu">
      <p className="gc-dashboard-nav__section">Account</p>
      <ul className="gc-dashboard-nav__list">
        <NavItem to="/dashboard/personal-info" icon="bi-person-badge" label="Personal info" />
        <NavItem to="/dashboard/notifications" icon="bi-bell" label="Notifications" />
        <NavItem to="/dashboard/address" icon="bi-geo-alt" label="Address" />
        <NavItem to="/dashboard/loyalty" icon="bi-gift" label="Referral" />
      </ul>

      <p className="gc-dashboard-nav__section">History</p>
      <ul className="gc-dashboard-nav__list">
        <NavItem to="/dashboard/cargos" icon="bi-card-list" label="Parcels" />
        <NavItem to="/dashboard/bookings" icon="bi-mailbox" label="Bookings" />
        <NavItem to="/dashboard/coupons" icon="bi-ticket-perforated" label="Coupons" />
        <NavItem
          to="/dashboard/cart"
          icon="bi-basket"
          label={cartCount > 0 ? `Cart (${cartCount})` : "Cart"}
        />
      </ul>

      <p className="gc-dashboard-nav__section">Billing</p>
      <ul className="gc-dashboard-nav__list">
        <NavItem to="/dashboard/payments" icon="bi-credit-card" label="Payments" />
      </ul>

      <ul className="gc-dashboard-nav__list gc-dashboard-nav__list--bottom">
        <li>
          <button
            type="button"
            className="gc-dashboard-nav__link gc-dashboard-nav__link--logout"
            onClick={logout}
          >
            <i className="bi bi-box-arrow-right gc-dashboard-nav__icon" aria-hidden="true"></i>
            <span>Log out</span>
          </button>
        </li>
      </ul>
    </div>
  );
};

export default ClientNavMenu;
