import React, { useContext } from "react";
import ClientNavMenu from "components/clientNavMenu/ClientNavMenu";
import { AuthContext } from "context";
import { useHistory } from "react-router-dom";
import md5 from "md5";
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
      window.location.href = `/book-a-courier/${auth.sourceCountry.toUpperCase()}/GE`;
    }
  };

  const avatarUrl = auth?.staff?.email
    ? `https://www.gravatar.com/avatar/${md5(auth.staff.email)}?d=mp`
    : null;

  return (
    <nav className="gc-dashboard-nav">
      <div className="gc-dashboard-nav__profile">
        {avatarUrl && (
          <img
            className="gc-dashboard-nav__avatar"
            src={avatarUrl}
            alt={auth.staff?.username || "User"}
            width="48"
            height="48"
          />
        )}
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
