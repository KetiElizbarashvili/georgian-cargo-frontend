import React from "react";
import { Link } from "react-router-dom";
import ClientFooter from "components/Footer/ClientFooter";

const stats = [
  { value: "15+", label: "Years in business" },
  { value: "220K+", label: "Parcels shipped" },
  { value: "5,000+", label: "Customers served" },
];

const values = [
  {
    color: "blue",
    title: "Competitive pricing",
    text: "Door-to-door rates that stay transparent — no hidden fees on international routes.",
    icon: "bi-currency-pound",
  },
  {
    color: "teal",
    title: "Real human support",
    text: "Talk to our team by phone, email, or chat — not a bot loop.",
    icon: "bi-headset",
  },
  {
    color: "violet",
    title: "Full-service logistics",
    text: "Parcels, air freight, sea freight, and road delivery under one roof.",
    icon: "bi-truck",
  },
  {
    color: "amber",
    title: "Live tracking",
    text: "Follow every shipment from pickup to delivery with status updates.",
    icon: "bi-geo-alt",
  },
];

const countries = [
  { code: "GB", label: "United Kingdom", flag: "🇬🇧" },
  { code: "IE", label: "Ireland", flag: "🇮🇪" },
  { code: "SE", label: "Sweden", flag: "🇸🇪" },
  { code: "GE", label: "Georgia", flag: "🇬🇪" },
  { code: "AM", label: "Armenia", flag: "🇦🇲" },
  { code: "US", label: "United States", flag: "🇺🇸" },
];

const About = () => (
  <>
    <main id="content" role="main" className="bg-light gc-landing gc-about-page" style={{ minWidth: "308px" }}>
      <div className="container py-4 py-lg-5">

        <section className="gc-about-page__hero text-center mb-5">
          <p className="gc-about-page__eyebrow">Our story</p>
          <h1 className="gc-about-page__title">About Georgian Cargo</h1>
          <p className="gc-about-page__subtitle">
            Connecting Georgia with Europe and beyond through reliable, affordable international shipping since 2009.
          </p>
        </section>

        <section className="gc-about-page__story mb-5" aria-labelledby="gc-about-story-title">
          <div className="gc-about-page__story-grid">
            <div className="gc-about-page__story-media">
              <div className="gc-about-page__story-visual" aria-hidden="true">
                <span className="gc-about-page__story-glow" />
              </div>
              <img
                src="/images/about-global-shipping.svg"
                className="gc-about-page__story-image"
                width="480"
                height="326"
                alt="Global parcel delivery illustration"
                loading="lazy"
              />
            </div>
            <div className="gc-about-page__story-copy">
              <h2 id="gc-about-story-title" className="gc-about-page__section-title">Built on trust, delivered with care</h2>
              <p>
                Founded in 2009, Georgian Cargo has provided door-to-door courier services and air and sea freight
                forwarding for over fifteen years. Our mission is high-quality service and value for money across air,
                sea, and road delivery.
              </p>
              <p>
                We have grown steadily since incorporation and are proud to have facilitated more than 220,000 parcels
                for over 5,000 customers across the UK, Georgia, Ireland, Sweden, the USA, and wider Europe.
              </p>
              <p>
                Our door-to-door courier services offer some of the most competitive rates for international parcel
                delivery. We stand out among freight forwarders for excellent customer service and the ease of reaching
                a real person when you need help.
              </p>
              <p className="mb-0">
                We continually expand our services and digital tools so booking, tracking, and managing shipments is
                easier than ever — fully online and through our mobile app.
              </p>
            </div>
          </div>
        </section>

        <section className="gc-about-page__stats mb-5" aria-label="Company highlights">
          <div className="gc-about-page__stats-grid">
            {stats.map(({ value, label }) => (
              <article key={label} className="gc-about-page__stat">
                <span className="gc-about-page__stat-value">{value}</span>
                <span className="gc-about-page__stat-label">{label}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="gc-about-page__values mb-5" aria-labelledby="gc-about-values-title">
          <div className="gc-about-page__section-head text-center mb-4">
            <p className="gc-about-page__eyebrow gc-about-page__eyebrow--inline">Why customers choose us</p>
            <h2 id="gc-about-values-title" className="gc-about-page__section-title gc-about-page__section-title--center">
              What makes us different
            </h2>
          </div>
          <div className="gc-about-page__values-grid">
            {values.map(({ color, title, text, icon }) => (
              <article key={title} className={`gc-about-page__value-card gc-about-page__value-card--${color}`}>
                <i className={`bi ${icon} gc-about-page__value-icon`} aria-hidden="true"></i>
                <h3 className="gc-about-page__value-title">{title}</h3>
                <p className="gc-about-page__value-text">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="gc-about-page__countries mb-5" aria-labelledby="gc-about-countries-title">
          <div className="gc-about-page__section-head text-center mb-4">
            <p className="gc-about-page__eyebrow gc-about-page__eyebrow--inline">Global reach</p>
            <h2 id="gc-about-countries-title" className="gc-about-page__section-title gc-about-page__section-title--center">
              Countries we serve
            </h2>
            <p className="gc-about-page__section-subtitle">
              Regular routes across Europe, the Caucasus, and beyond — with more destinations added over time.
            </p>
          </div>
          <div className="gc-about-page__countries-grid">
            {countries.map(({ code, label, flag }) => (
              <div key={code} className="gc-about-page__country">
                <span className="gc-about-page__country-flag" aria-hidden="true">{flag}</span>
                <span className="gc-about-page__country-label">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="gc-about-page__cta" aria-labelledby="gc-about-cta-title">
          <div className="gc-about-page__cta-card">
            <h2 id="gc-about-cta-title" className="gc-about-page__cta-title">Ready to ship with us?</h2>
            <p className="gc-about-page__cta-text">
              Book a courier, track an existing parcel, or get in touch — we are here to help.
            </p>
            <div className="gc-about-page__cta-actions">
              <Link to="/book" className="gc-about-page__cta-btn gc-about-page__cta-btn--primary">
                Book a shipment
              </Link>
              <Link to="/track" className="gc-about-page__cta-btn gc-about-page__cta-btn--secondary">
                Track a parcel
              </Link>
              <Link to="/contact-us" className="gc-about-page__cta-btn gc-about-page__cta-btn--secondary">
                Contact us
              </Link>
            </div>
          </div>
        </section>

      </div>
    </main>
    <ClientFooter />
  </>
);

export default About;
