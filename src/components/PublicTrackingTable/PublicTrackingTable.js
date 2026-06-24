import { useRequest } from "hooks";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getPublicParcelByTrackingNumber } from "requests";
import moment from "moment";

const STEPS = [
  { label: "Picked up", value: "PICKUP" },
  { label: "Processing", value: "PROCESS" },
  { label: "In transit", value: "TRANSIT" },
  { label: "Arrived", value: "ARRIVE" },
  { label: "Received", value: "RECEIVE" },
];

export function TrackingTimeline({ itemHistory, lastEvent, isDelayed }) {
  return (
    <ol className="gc-track-timeline" aria-label="Shipment progress">
      {STEPS.map((step, i) => {
        const passed = step.value in itemHistory;
        const isCurrent = lastEvent === step.value;
        const date = passed
          ? moment(itemHistory[step.value].at).format("Do of MMM YYYY, h:mm a")
          : null;
        return (
          <li
            key={step.value}
            className={`gc-track-timeline__item${passed ? " gc-track-timeline__item--done" : ""}${isCurrent ? (isDelayed ? " gc-track-timeline__item--delayed" : " gc-track-timeline__item--current") : ""}`}
          >
            <span className="gc-track-timeline__dot" aria-hidden="true">{i + 1}</span>
            <div className="gc-track-timeline__body">
              <p className="gc-track-timeline__label">{step.label}</p>
              {isCurrent && isDelayed && (
                <p className="gc-track-timeline__delay">Item is delayed</p>
              )}
              {date && (
                <time className="gc-track-timeline__date" dateTime={itemHistory[step.value].at}>
                  {date}
                </time>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const PublicTrackingTable = ({ asPage = false, initialTracking = "" }) => {
  const [getParcel, getting] = useRequest(getPublicParcelByTrackingNumber);
  const [parcelID, setID] = useState(initialTracking || "");
  const [itemHistory, setItemHistory] = useState({});
  const [lastEvent, setLastEvent] = useState(null);
  const [isDelayed, setIsDelayed] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const hasResults = Object.keys(itemHistory).length > 0;

  const doSearch = (id) => {
    setItemHistory({});
    setLastEvent(null);
    setIsDelayed(false);
    setShowResults(false);
    if (!id || !id.trim()) return;

    getParcel(id.trim())
      .then((r) => {
        const next = {};
        r.data.history.forEach((event) => {
          next[event.type] = { at: event.time };
          if (event.type === "DELAY") setIsDelayed(true);
          else setLastEvent(event.type);
        });
        setItemHistory(next);
        setShowResults(true);
      })
      .catch(() => toast.error("No parcels found"));
  };

  const onSubmit = (e) => {
    if (e) e.preventDefault();
    doSearch(parcelID);
  };

  useEffect(() => {
    const id = (initialTracking || "").trim();
    if (!id || id.match(/^[a-z]+$/i)) return;
    setID(id);
    doSearch(id);
  }, [initialTracking]);

  return (
    <>
      <form className="gc-track-search" onSubmit={onSubmit} id="gc-track-form">
        <div className="gc-track-search__icon" aria-hidden="true">
          <i className="bi bi-upc-scan"></i>
        </div>
        <input
          type="search"
          className="gc-track-search__input"
          placeholder="Enter your tracking number"
          value={parcelID}
          onChange={(e) => setID(e.target.value)}
          aria-label="Tracking number"
        />
        <button type="submit" className="gc-track-search__btn" disabled={getting}>
          {getting ? "Searching…" : "Track"}
        </button>
      </form>

      {showResults && hasResults && (
        <section className="gc-track-results" aria-label="Tracking results">
          <p className="gc-track-results__label">
            Tracking number: <strong>{parcelID}</strong>
          </p>
          <div className="gc-track-results__card">
            <TrackingTimeline
              itemHistory={itemHistory}
              lastEvent={lastEvent}
              isDelayed={isDelayed}
            />
          </div>
        </section>
      )}
    </>
  );
};

export default PublicTrackingTable;
