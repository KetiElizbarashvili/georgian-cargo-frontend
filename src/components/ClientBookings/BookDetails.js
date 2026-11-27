import React from "react";
import { flagEmoji } from "../../utils/FlagEmoji";
import moment from "moment";

const Check = ({ val }) =>
  val === 1 ? (
    <i className="bi bi-check-circle-fill gc-check--yes" aria-label="Yes"></i>
  ) : (
    <i className="bi bi-x-circle gc-check--no" aria-label="No"></i>
  );

const bookStatus = (book) => {
  if (book.finished === 1 && book.canceled_at === null) return { label: "Finished", cls: "gc-badge--success" };
  if (book.canceled_at !== null) return { label: "Cancelled", cls: "gc-badge--danger" };
  if (book.finished === 0 && book.courier_phone !== null) return { label: "Handled", cls: "gc-badge--info" };
  return { label: "Pending", cls: "gc-badge--neutral" };
};

const BookDetails = React.memo(function BookDetails({
  activeBookingDetails,
  closeBookingDetailsModal,
  showBookingDetailsModal,
}) {
  if (!showBookingDetailsModal || !activeBookingDetails) return null;

  const status = bookStatus(activeBookingDetails);

  return (
    <div
      className="gc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-details-title"
    >
      <div className="gc-modal gc-modal--lg" style={{ maxWidth: "900px" }}>
        <div className="gc-modal__header">
          <h3 className="gc-modal__title" id="book-details-title">
            Booking #{activeBookingDetails.id} details
          </h3>
          <button
            type="button"
            className="gc-modal__close"
            onClick={closeBookingDetailsModal}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <div className="gc-modal__body" id="activebookingdetailsid">
          {activeBookingDetails.courier_note?.toString().trim().length > 0 && (
            <div className="gc-alert gc-alert--success" style={{ marginBottom: "1rem" }}>
              <i className="bi bi-info-circle me-2" aria-hidden="true"></i>
              Note from courier: {activeBookingDetails.courier_note}
            </div>
          )}

          <div className="gc-table-wrap" style={{ marginBottom: "1.5rem" }}>
            <table className="gc-table">
              <thead>
                <tr>
                  <th>Collection address</th>
                  <th>Visit date</th>
                  <th>Drop off</th>
                  <th>Home collection</th>
                  <th>Courier phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {flagEmoji(activeBookingDetails.ci_address_country_code)}{" "}
                    {activeBookingDetails.ci_address_country_code}
                    <br />{activeBookingDetails.ci_address_line_1}
                    <br />{activeBookingDetails.ci_address_line_2}
                    <br />{activeBookingDetails.ci_address_postal_code}
                  </td>
                  <td>{moment(activeBookingDetails.courier_visit_date).format("D MMMM YYYY")}</td>
                  <td><Check val={activeBookingDetails.drop_off} /></td>
                  <td><Check val={activeBookingDetails.home_collection} /></td>
                  <td>{activeBookingDetails.courier_phone ?? "—"}</td>
                  <td><span className={`gc-badge ${status.cls}`}>{status.label}</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="gc-dashboard-section__sub" style={{ marginBottom: "0.75rem" }}>
            {activeBookingDetails.items.length} item{activeBookingDetails.items.length !== 1 ? "s" : ""}
          </p>

          <div className="gc-table-wrap">
            <table className="gc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Weight</th>
                  <th>Dimensions</th>
                  <th>Value</th>
                  <th>Content</th>
                  <th>Delivery to address</th>
                  <th>Insurance</th>
                  <th>Processed</th>
                  <th>Receiver address</th>
                </tr>
              </thead>
              <tbody>
                {activeBookingDetails.items.map((item, i) => (
                  <tr key={i}>
                    <td className="gc-table__mono">{item.item_id}</td>
                    <td>{item.weight} kg</td>
                    <td>{item.dimensions}</td>
                    <td>{item.value}</td>
                    <td>{item.details}</td>
                    <td><Check val={item.to_be_delivered} /></td>
                    <td><Check val={item.insurance} /></td>
                    <td><Check val={item.finished} /></td>
                    <td>
                      {item.receiver_address ? (
                        <>
                          {flagEmoji(item.receiver_address.country_code)}{" "}
                          {item.receiver_address.country_code}
                          <br />{item.receiver_address.name}
                          <br />{item.receiver_address.phone}
                          <br />{item.receiver_address.email}
                          <br />{item.receiver_address.line_1}
                          {item.receiver_address.line_2 && <><br />{item.receiver_address.line_2}</>}
                          <br />{item.receiver_address.postal_code}
                        </>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="gc-modal__footer">
          <button
            type="button"
            className="gc-btn-outline"
            onClick={closeBookingDetailsModal}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
});

export default BookDetails;
