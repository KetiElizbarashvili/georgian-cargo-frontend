import React, { useContext } from "react";
import ClientNavMenu from "components/clientNavMenu/ClientNavMenu";
import { AuthContext } from "context";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 4000,
  closeOnClick: true,
};

const ClientNav = ({ user }) => {
  const history = useHistory();
  const { auth } = useContext(AuthContext);

  const openBooking = () => {
    if (auth?.accountType === "ADMIN") {
      toast.error("To book please log out from staff account.", toastOptions);
      return;
    }
    if (!auth?.sourceCountry || auth.sourceCountry === "null") {
      history.push("/dashboard/address");
    } else if (!auth?.staff?.phone || auth.staff.phone.toString().length < 5) {
      history.push("/dashboard/personal-info");
    } else {
      // Booking opens as a modal on top of the current page (route "(.+)/book-a-courier/...")
      const base = history.location.pathname.split("/book-a-courier/")[0].replace(/\/$/, "");
      history.push(`${base}/book-a-courier/${auth.sourceCountry.toUpperCase()}/GE`);
    }
  };

  const initial = (auth.staff?.username?.[0] || auth.staff?.email?.[0] || "?").toUpperCase();

  return (
    <nav className="gc-dashboard-nav">
      <div className="gc-dashboard-nav__profile">
        <div className="gc-dashboard-nav__avatar" aria-hidden="true">{initial}</div>
        <div className="gc-dashboard-nav__profile-info">
          <span className="gc-dashboard-nav__name">{auth.staff?.username || ""}</span>
          <span className="gc-dashboard-nav__email">{auth.staff?.email}</span>
        </div>
      </div>

      <button className="gc-dashboard-nav__book-btn" type="button" onClick={openBooking}>
        <i className="bi bi-file-earmark-plus" aria-hidden="true"></i>
        Book a courier
      </button>

      <ClientNavMenu />
    </nav>
  );
};

export default ClientNav;
