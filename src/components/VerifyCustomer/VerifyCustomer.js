import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { ClientFooter } from "components/Footer";
import { useRequest } from "hooks";
import verifyCustomerEmail from "requests/verifyCustomerEmail";
import { AuthContext } from "context";
import { toast } from "react-toastify";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const STATUS = { pending: "pending", success: "success", error: "error" };

const VerifyCustomer = () => {
  const { token } = useParams();
  const [status, setStatus] = useState(STATUS.pending);
  const [verifyCustomerEmailReq] = useRequest(verifyCustomerEmail);
  const { setAuth } = useContext(AuthContext);

  useEffect(() => {
    verifyCustomerEmailReq({ token }).then((response) => {
      if (response.data.error === false) {
        setAuth({
          accessToken: response.data.access_token,
          isLoggedIn: true,
          accountType: "CLIENT",
          staff: response.data.staff,
          sourceCountry: response.data.staff.sourceCountry ?? "",
        });
        setStatus(STATUS.success);
        window.setTimeout(() => {
          window.location.href = "/dashboard/cargos";
        }, 4000);
      } else {
        setStatus(STATUS.error);
        toast.error(response.data.message, toastOptions);
      }
    });
  }, []);

  const config = {
    [STATUS.pending]: {
      icon: "bi-hourglass-split",
      mod: "gc-verify__badge--pending",
      title: "Verifying your email…",
      body: "Please wait, this only takes a moment.",
    },
    [STATUS.success]: {
      icon: "bi-check-circle-fill",
      mod: "gc-verify__badge--success",
      title: "Email verified!",
      body: "You will be redirected to your dashboard in a few seconds.",
    },
    [STATUS.error]: {
      icon: "bi-x-circle-fill",
      mod: "gc-verify__badge--error",
      title: "Verification failed",
      body: "The link may have expired or already been used. Please request a new one.",
    },
  }[status];

  return (
    <>
      <main className="gc-status-page">
        <div className="gc-status-page__inner">
          <div className={`gc-verify__badge ${config.mod}`}>
            <i className={`bi ${config.icon}`} aria-hidden="true"></i>
          </div>
          <h1 className="gc-status-page__title">{config.title}</h1>
          <p className="gc-status-page__body">{config.body}</p>
          {status === STATUS.error && (
            <a href="/home/login" className="gc-btn gc-btn--primary">
              Back to sign in
            </a>
          )}
        </div>
      </main>
      <ClientFooter />
    </>
  );
};

export default VerifyCustomer;
