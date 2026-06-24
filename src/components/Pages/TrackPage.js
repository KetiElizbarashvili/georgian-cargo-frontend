import React from "react";
import { useParams } from "react-router-dom";
import { ClientFooter } from "components/Footer";
import PublicTrackingTable from "components/PublicTrackingTable/PublicTrackingTable";

const TrackPage = () => {
  const { trackingNumber } = useParams();

  return (
    <>
      <main id="content" role="main" className="bg-light gc-landing gc-track-page" style={{ minWidth: "308px" }}>
        <div className="container py-4 py-lg-5">
          <section className="gc-track-page__hero text-center mb-4 mb-lg-5">
            <p className="gc-track-page__eyebrow">Parcel tracking</p>
            <h1 className="gc-track-page__title">Track your shipment</h1>
            <p className="gc-track-page__subtitle">
              Enter your tracking number to see live status updates from pickup to delivery.
            </p>
          </section>

          <section className="gc-track-page__search mb-4 mb-lg-5" aria-label="Track a parcel">
            <PublicTrackingTable asPage initialTracking={trackingNumber || ""} />
          </section>

          <section className="gc-track-page__help" aria-labelledby="gc-track-help-title">
            <h2 id="gc-track-help-title" className="gc-track-page__help-title text-center mb-4">Where is my tracking number?</h2>
            <div className="gc-track-page__help-grid">
              {[
                { icon: "bi-envelope-check", title: "Booking confirmation", text: "Check the email you received after booking your shipment." },
                { icon: "bi-receipt", title: "Shipping label", text: "Your tracking number is printed on the label attached to your parcel." },
                { icon: "bi-person-circle", title: "Your dashboard", text: "Log in to view all your parcels and their tracking numbers in one place." },
              ].map(({ icon, title, text }) => (
                <article key={title} className="gc-track-page__help-card">
                  <i className={`bi ${icon} gc-track-page__help-icon`} aria-hidden="true"></i>
                  <h3 className="gc-track-page__help-card-title">{title}</h3>
                  <p className="gc-track-page__help-card-text">{text}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
      <ClientFooter />
    </>
  );
};

export default TrackPage;
