import React, { useState, useEffect } from "react";
import { Spinner } from "react-bootstrap";
import { useRequest } from "hooks";
import { currency_symbols } from "../../utils/Currency";
import moment from "moment";
import paymentsRequest from "requests/clientPayments";

const CustomerPaymentsTable = () => {
  const [loading, setLoading] = useState(true);
  const [getPayments] = useRequest(paymentsRequest);
  const [payments, setPayments] = useState(null);
  const [page, setPage] = useState(0);

  const fetchPayments = (start) => {
    setLoading(true);
    getPayments({ start }).then((response) => {
      setPayments(response.data.payments);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchPayments(0);
  }, []);

  useEffect(() => {
    fetchPayments(page);
  }, [page]);

  const formatAmount = (currency, amount) =>
    `${currency_symbols(currency)}${amount
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Payment history</h2>
      </div>

      {loading && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loading && payments?.length === 0 && (
        <p className="gc-dashboard-section__empty">No payments found.</p>
      )}

      {!loading && payments?.length > 0 && (
        <>
          <div className="gc-table-wrap">
            <table className="gc-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, i) => (
                  <tr key={i}>
                    <td className="gc-table__mono">{payment.tracking_number}</td>
                    <td>
                      {payment.payment_status === "PAID" ? (
                        <span className="gc-badge gc-badge--success">Paid</span>
                      ) : (
                        <span className="gc-badge gc-badge--warning">Pending</span>
                      )}
                    </td>
                    <td className="gc-table__mono">
                      {formatAmount(payment.currency, payment.amount)}
                    </td>
                    <td>{payment.method}</td>
                    <td>{moment(payment.created_at).format("D MMM YYYY")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gc-table__pagination">
            <button
              type="button"
              className="gc-btn-outline"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 10))}
            >
              Previous
            </button>
            <button
              type="button"
              className="gc-btn-outline"
              disabled={payments.length < 10}
              onClick={() => setPage((p) => p + 10)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerPaymentsTable;
