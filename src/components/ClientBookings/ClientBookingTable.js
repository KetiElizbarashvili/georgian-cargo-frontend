import React, { useState, useEffect, useContext } from "react";
import { useRequest } from "hooks";
import { Spinner } from "react-bootstrap";
import getBookings from "requests/getBookings";
import cancelBooking from "requests/cancelBooking";
import { toast } from "react-toastify";
import moment from "moment";
import { AuthContext } from "context";
import BookDetails from "./BookDetails";
import BookNotesModalClient from "components/BookNotesModalClient";
import { history } from "components/History";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const courierStatus = (book) => {
  if (book.finished === 1 && book.courier_phone !== null) return "Handled";
  if (book.finished === 0 && book.courier_phone !== null)
    return `On the way · ${book.courier_phone}`;
  if (book.finished === 0 && book.courier_phone === null) return "Pending";
  return "Cancelled";
};

const ClientBookingTable = () => {
  const [getClientBookings] = useRequest(getBookings);
  const [cancelBookingReq] = useRequest(cancelBooking);
  const [loading, setLoading] = useState(true);
  const { auth } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [activeDetails, setActiveDetails] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [start, setStart] = useState(0);
  const [cancelling, setCancelling] = useState(false);
  const [activeNotes, setActiveNotes] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(false);

  const fetchBookings = () => {
    setLoading(true);
    getClientBookings({ start })
      .then((response) => {
        setBookings(response?.data?.bookings ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [start]);

  const handleCancelBooking = (book) => {
    setCancelling(true);
    cancelBookingReq(book)
      .then((response) => {
        if (response.data.error) {
          toast.error(response.data.message, toastOptions);
        } else {
          toast.success("Booking cancelled.", toastOptions);
          setBookings((prev) =>
            prev.map((b) =>
              b.id === response.data.book.id ? { ...b, finished: 1 } : b
            )
          );
        }
        setCancelling(false);
      })
      .catch(() => setCancelling(false));
  };

  const allNotes = (book) =>
    (book.book_notes ?? []).concat(book?.web_notes ?? []);

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Bookings</h2>
      </div>

      {loading && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="gc-dashboard-empty">
          <i className="bi bi-mailbox gc-dashboard-empty__icon" aria-hidden="true"></i>
          <p className="gc-dashboard-empty__title">You have no bookings yet</p>
          <p className="gc-dashboard-empty__text">Book a courier and your bookings will appear here.</p>
          <button
            type="button"
            className="gc-btn gc-btn--primary"
            onClick={() =>
              auth?.sourceCountry && auth.sourceCountry !== "null"
                ? history.push(`/dashboard/bookings/book-a-courier/${auth.sourceCountry.toUpperCase()}/GE`)
                : history.push("/dashboard/address")
            }
          >
            <i className="bi bi-file-earmark-plus me-1" aria-hidden="true"></i>Book a courier
          </button>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <ul className="gc-booking-list">
          {bookings.map((book, i) => (
            <li
              key={i}
              className={`gc-booking-card${!book.finished ? " gc-booking-card--active" : ""}`}
            >
              <div className="gc-booking-card__meta">
                <div className="gc-booking-card__meta-item">
                  <span className="gc-booking-card__meta-label">Status</span>
                  {!book.finished ? (
                    <span className="gc-badge gc-badge--success">Active</span>
                  ) : (
                    <span className="gc-badge gc-badge--neutral">Finished</span>
                  )}
                </div>
                <div className="gc-booking-card__meta-item">
                  <span className="gc-booking-card__meta-label">Booking ID</span>
                  <span className="gc-booking-card__meta-value gc-table__mono">#{book.id}</span>
                </div>
                <div className="gc-booking-card__meta-item">
                  <span className="gc-booking-card__meta-label">Courier</span>
                  <span className="gc-booking-card__meta-value">{courierStatus(book)}</span>
                </div>
                <div className="gc-booking-card__meta-item">
                  <span className="gc-booking-card__meta-label">Visit date</span>
                  <span className="gc-booking-card__meta-value">
                    {moment(book.courier_visit_date).format("D MMMM YYYY")}
                  </span>
                </div>
              </div>

              {book.courier_note?.toString().trim().length > 0 && (
                <div className="gc-alert gc-alert--success" style={{ marginBottom: "0.75rem" }}>
                  <i className="bi bi-info-circle me-2" aria-hidden="true"></i>
                  Note from courier: {book.courier_note}
                </div>
              )}

              {!book.finished && auth?.staff?.email && (
                <div className="gc-booking-card__qr">
                  <img
                    src={`https://chart.googleapis.com/chart?chs=120x120&cht=qr&chl=${encodeURIComponent(auth.staff.email)}&choe=UTF-8`}
                    alt="QR code for courier"
                    width="80"
                    height="80"
                    className="gc-booking-card__qr-img"
                  />
                  <p className="gc-booking-card__qr-hint">
                    Show this QR to the courier or tell them your email:{" "}
                    <strong>{auth.staff.email}</strong>
                  </p>
                </div>
              )}

              <div className="gc-booking-card__actions">
                <button
                  type="button"
                  className="gc-btn-outline"
                  onClick={() => {
                    setActiveDetails(book);
                    setShowDetailsModal(true);
                  }}
                >
                  View details
                </button>
                {allNotes(book).length > 0 && (
                  <button
                    type="button"
                    className="gc-btn-outline"
                    onClick={() => {
                      setActiveNotes(book);
                      setShowNotesModal(true);
                    }}
                  >
                    Notes ({allNotes(book).length})
                  </button>
                )}
                {!book.finished && (
                  <button
                    type="button"
                    className="gc-btn-danger"
                    onClick={() => handleCancelBooking(book)}
                    disabled={cancelling}
                  >
                    {cancelling ? <Spinner animation="border" size="sm" /> : "Cancel booking"}
                  </button>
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
          disabled={start === 0}
          onClick={() => setStart(Math.max(0, start - 6))}
        >
          Previous
        </button>
        <button
          type="button"
          className="gc-btn-outline"
          disabled={bookings.length < 6}
          onClick={() => setStart(start + 6)}
        >
          Next
        </button>
      </div>

      {activeDetails && (
        <BookDetails
          activeBookingDetails={activeDetails}
          closeBookingDetailsModal={() => setShowDetailsModal(false)}
          showBookingDetailsModal={showDetailsModal}
          openBookingDetailsModal={() => setShowDetailsModal(true)}
        />
      )}

      {activeNotes && allNotes(activeNotes).length > 0 && (
        <BookNotesModalClient
          activeNotes={{ ...activeNotes, notes: allNotes(activeNotes) }}
          closeNotesModalModal={() => setShowNotesModal(false)}
          showNotesModal={showNotesModal}
          openNotesModalModal={() => setShowNotesModal(true)}
          auth={auth}
          setActiveNotes={setActiveNotes}
          books={bookings}
          setBooks={setBookings}
          canAddNote={false}
        />
      )}
    </div>
  );
};

export default ClientBookingTable;
