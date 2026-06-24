import { useRequest } from "hooks";
import { useEffect, useState } from "react";
import clientCoupons from "requests/clientCoupons";
import moment from "moment";
import { Link } from "react-router-dom";
import copy from "copy-to-clipboard";
import { toast } from "react-toastify";

const ClientCouponsTable = () => {
  const [getClientCouponsReq] = useRequest(clientCoupons);
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState({ start: 0, limit: 5 });

  useEffect(() => {
    getClientCouponsReq({ start: filter.start, limit: filter.limit }).then(
      (response) => setData(response?.data?.coupons ?? [])
    );
  }, [filter.start]);

  const handleNext = () =>
    setFilter((f) => ({ ...f, start: f.start + f.limit }));

  const handlePrev = () =>
    setFilter((f) => ({ ...f, start: Math.max(0, f.start - f.limit) }));

  const handleCopy = (code) => {
    copy(code);
    toast.success("Coupon code copied!");
  };

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Your coupons</h2>
        <p className="gc-dashboard-section__sub">
          Copy a code and apply it on the{" "}
          <Link to="/dashboard/cargos" className="gc-dashboard-section__link">
            parcels page
          </Link>
          .
        </p>
      </div>

      {data && data.length === 0 && (
        <p className="gc-dashboard-section__empty">No coupons available.</p>
      )}

      {data && data.length > 0 && (
        <div className="gc-coupon-list">
          {data.map((c, i) => {
            const percent = (() => {
              try {
                return JSON.parse(c.metadata).percent;
              } catch {
                return "—";
              }
            })();
            return (
              <div key={i} className="gc-coupon">
                <div className="gc-coupon__left">
                  <p className="gc-coupon__code">{c.code}</p>
                  <p className="gc-coupon__discount">{percent} off</p>
                  <p className="gc-coupon__date">
                    Issued {moment(c.created_at).format("D MMMM YYYY")}
                  </p>
                </div>
                <div className="gc-coupon__right">
                  <button
                    type="button"
                    className="gc-btn-outline"
                    onClick={() => handleCopy(c.code)}
                    title="Copy code"
                  >
                    <i className="bi bi-clipboard" aria-hidden="true"></i>
                    Copy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data && (
        <div className="gc-table__pagination">
          <button
            type="button"
            className="gc-btn-outline"
            disabled={filter.start === 0}
            onClick={handlePrev}
          >
            Previous
          </button>
          <button
            type="button"
            className="gc-btn-outline"
            disabled={data.length < filter.limit}
            onClick={handleNext}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ClientCouponsTable;
