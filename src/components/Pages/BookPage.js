import React from "react";
import { ClientFooter } from "components/Footer";
import { PublicPriceCalculator } from "components/PublicPriceCalculator";
import { useBookingRoutes, BookingRouteBarView } from "components/BookingRoutePicker";

const BookPage = () => {
  const booking = useBookingRoutes();
  const { allRoutesData, routePairs, redirectToBooking } = booking;

  return (
    <>
      <main id="content" role="main" className="bg-light gc-landing gc-book-page" style={{ minWidth: "308px" }}>
        <div className="container py-4 py-lg-5">
          <section className="gc-book-page__hero text-center mb-4 mb-lg-5">
            <p className="gc-book-page__eyebrow">Book a shipment</p>
            <h1 className="gc-book-page__title">Send your parcel with Georgian Cargo</h1>
            <p className="gc-book-page__subtitle">
              Choose your route, get an instant price estimate, and complete your booking online in minutes.
            </p>
          </section>

          <section className="gc-book-page__picker mb-4 mb-lg-5" aria-label="Choose shipping route">
            <BookingRouteBarView booking={booking} />
          </section>

          {allRoutesData && (
            <PublicPriceCalculator
              allRoutesData={allRoutesData}
              routePairs={routePairs}
              redirectToBooking={redirectToBooking}
            />
          )}

          <section className="gc-book-page__steps mt-5" aria-labelledby="gc-book-steps-title">
            <h2 id="gc-book-steps-title" className="gc-book-page__steps-title text-center mb-4">How booking works</h2>
            <div className="gc-book-page__steps-grid">
              {[
                { step: "01", title: "Choose route", text: "Select where your parcel is going from and to." },
                { step: "02", title: "Add parcel details", text: "Enter weight, dimensions, and collection preferences." },
                { step: "03", title: "Pay securely", text: "Confirm your booking and pay online with Stripe." },
              ].map(({ step, title, text }) => (
                <article key={step} className="gc-book-page__step-card">
                  <span className="gc-book-page__step-num">{step}</span>
                  <h3 className="gc-book-page__step-title">{title}</h3>
                  <p className="gc-book-page__step-text">{text}</p>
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

export default BookPage;
