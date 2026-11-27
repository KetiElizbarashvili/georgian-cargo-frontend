import React from "react";
import moment from "moment";
import { flagEmoji } from "../../utils/FlagEmoji";

const getBookBorderStyle = (book, staffId) => {
  if (book.finished === 0 && book.courier_phone !== null && book.handled_staff_id?.toString() === staffId) {
    return { border: "3px solid #1ea5de", backgroundColor: "#dbf4ff" };
  }
  if (book.finished === 0 && book.courier_phone === null) {
    return { border: "3px solid #a2cc3a", backgroundColor: "#f8ffe7" };
  }
  return { border: "3px solid #E2E2E2", backgroundColor: "#fff" };
};

const AgentBookingCard = React.memo(function AgentBookingCard({
  book, checked, staffId, staffUsername, onToggleCheck, onOpenDetails, onOpenNotes,
}) {
  const allNotes = (book.web_notes ?? []).concat(book.book_notes ?? []);
  const hasUnreadMention =
    allNotes.some((mp) => mp.body.includes("@[" + staffUsername + "]")) &&
    book.book_notes?.[0]?.seen === 0;
  const notesCount = allNotes.length > 9 ? "9+" : allNotes.length;

  return (
    <div className="col-sm-12 col-md-6 col-lg-4 col-xl-2 rounded mb-3" style={getBookBorderStyle(book, staffId)}>
      <div className="tab-content">
        <div className="tab-pane fade show active">
          <div className="p-1 shadow-none">
            <div className="row">
              <div className="my-auto p-0">
                <div className="row m-0" style={{ width: "100%" }}>
                  <div className="col-2">
                    <span className="badge bg-success" title={book.id}>{book.id}</span>
                  </div>
                  <div className="col-2">
                    <input className="form-check-input" type="checkbox" style={{ zoom: "1.4" }}
                      checked={checked}
                      onChange={() => onToggleCheck(book)} />
                  </div>
                  <div className="col-4">
                    <button className="btn btn-outline-info p-1 btn-sm " onClick={() => onOpenDetails(book)}>
                      Details
                    </button>
                  </div>
                  <div className="col-4">
                    <button
                      className={"btn btn-sm p-1 " + (hasUnreadMention ? "shake btn-warning" : "btn-outline-danger")}
                      onClick={() => onOpenNotes({ ...book, booking: book.id, notes: allNotes })}
                    >
                      <i className="me-1 bi bi-card-list"></i>({notesCount})
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <hr className="mt-1 mb-1" />
            <div className="d-flex justify-content-between">
              <div className="d-flex flex-row align-items-center">
                <div className="ms-2 c-details">
                  <h6 className="mb-0">{book.ci_name}</h6> <span>
                    {moment(book.courier_visit_date).format("D MMMM, YYYY")}
                  </span>
                </div>
              </div>
              <div className="badge"> <span style={{ fontSize: "20px" }}>{flagEmoji(book.source_country)}</span> </div>
            </div>
            <div className="mt-3">
              <span>
                {book.finished === 1 && book.canceled_at === null && (
                  <span style={{ fontSize: "14px" }} className="text-success">Finished at:&nbsp;
                    {moment(book.finished_at).format("D MMMM, YYYY, h:mm:ss a")}
                  </span>
                )}
                {book.canceled_at !== null && (
                  <span style={{ fontSize: "14px" }} className="text-danger">Canceled at: &nbsp;
                    {moment(book.canceled_at).format("D MMMM, YYYY, h:mm:ss a")}
                  </span>
                )}
                {book.finished === 0 && book.courier_phone !== null && (
                  <span style={{ fontSize: "14px" }} className="text-info">Handled at: &nbsp;
                    {moment(book.handled_at).format("D MMMM, YYYY, h:mm:ss a")}
                  </span>
                )}
                {book.finished === 0 && book.courier_phone === null && (
                  <span style={{ fontSize: "14px" }} className="text-dark">Pending</span>
                )}
              </span>
              <hr className="mt-1 mb-1" />
              <span style={{ fontSize: "13px" }}>
                {book.ci_name}
                <br />
                Address phone: <a href={"tel:" + book.ci_phone}>{book.ci_phone}</a>
                <br />
                User phone:<a href={"tel:" + book.phone}> {book.phone}</a>
                <br />
                {book.email}
                <br />
                {book.ci_address_line_1}
                <br />
                {book.ci_address_line_2}
                <br />
                {book.ci_address_postal_code}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default AgentBookingCard;
