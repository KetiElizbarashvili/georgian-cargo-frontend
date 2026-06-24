import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import countryListAllIsoData from "utils/CountryList";
import Steps from "components/BookCourier/Steps";

export function BookingRouteBarView({ booking, showAddressWarning = true }) {
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
  const {
    auth,
    sourceCountry,
    setSourceCountry,
    destinationCountry,
    setDestinationCountry,
    allRoutesData,
    validDestinations,
    redirectToBooking,
  } = booking;

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize, false);
    return () => window.removeEventListener("resize", handleResize, false);
  }, []);

  return (
    <>
      {showAddressWarning && auth?.isLoggedIn === true && (auth?.sourceCountry === "" || auth?.sourceCountry === "null") && (
        <small className="text-danger d-block w-100 text-start mb-2">
          Please <Link to="/dashboard/address" className="text-danger fw-bold">enter</Link> your address in dashboard.
        </small>
      )}
      <div className="gc-booking-bar">
        <div className="gc-booking-bar__field">
          <span className="gc-booking-bar__icon"><i className="bi bi-geo-alt-fill"></i></span>
          <div className="gc-booking-bar__label">From</div>
          <select
            disabled={auth.isLoggedIn === true && auth?.accountType === "CLIENT"}
            value={sourceCountry}
            onChange={(e) => setSourceCountry(e.target.value)}
            className="gc-booking-bar__select"
            aria-label="Source country"
          >
            {Object.getOwnPropertyNames(Steps).map((st) => (
              <option key={st} value={st.toUpperCase()}>
                {windowWidth < 400
                  ? countryListAllIsoData.find((x) => x.value === st.toUpperCase()).value
                  : countryListAllIsoData.find((x) => x.value === st.toUpperCase()).label}
              </option>
            ))}
          </select>
        </div>

        <div className="gc-booking-bar__divider"><i className="bi bi-arrow-right"></i></div>

        <div className="gc-booking-bar__field">
          <span className="gc-booking-bar__icon gc-booking-bar__icon--dest"><i className="bi bi-geo-fill"></i></span>
          <div className="gc-booking-bar__label">To</div>
          <select
            disabled={allRoutesData === ""}
            value={destinationCountry}
            onChange={(e) => setDestinationCountry(e.target.value)}
            className="gc-booking-bar__select"
            aria-label="Destination country"
          >
            {allRoutesData === "" && <option>Loading...</option>}
            {validDestinations && validDestinations.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {windowWidth < 400 ? rt.value : rt.label}
              </option>
            ))}
          </select>
        </div>

        <button className="gc-booking-bar__btn" type="button" onClick={redirectToBooking}>
          <i className="bi bi-box-seam me-2"></i>Book Now
        </button>
      </div>
    </>
  );
}
