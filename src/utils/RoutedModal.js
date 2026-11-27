import { history } from "components/History";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import backURL from "./backURL";

const ModalPortal = ({ children, onOverlayClick }) =>
  createPortal(
    <div className="gc-auth-modal__overlay" onClick={onOverlayClick}>
      {children}
    </div>,
    document.getElementById("modal_root")
  );

const RoutedModal = ({ header, children, className = "", onClose }) => {
  const ref = useRef(null);
  const [clickedOutside, setClickedOutside] = useState(false);
  const close = onClose || (() => history.replace(backURL()));

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setClickedOutside(true);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onOverlayClick = () => {
    if (clickedOutside) close();
    setClickedOutside(false);
  };

  return (
    <ModalPortal onOverlayClick={onOverlayClick}>
      <div className={`gc-auth-modal__panel ${className}`.trim()} ref={ref} role="dialog" aria-modal="true">
        <button
          type="button"
          className="gc-auth-modal__close"
          onClick={close}
          aria-label="Close"
        >
          <i className="bi bi-x-lg" aria-hidden="true"></i>
        </button>
        {header ? <div className="gc-auth-modal__header">{header}</div> : null}
        <div className="gc-auth-modal__body">{children}</div>
      </div>
    </ModalPortal>
  );
};

export default RoutedModal;
