import React from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import ReactDOMServer from "react-dom/server";
import Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";
import ClientFooter from "components/Footer/ClientFooter";
import { flagEmoji } from "utils/FlagEmoji";
import ContactForm from "./ContactForm";

const position = [41.73723910967565, 44.78430118463527];

const iconHTML = ReactDOMServer.renderToString(
  <i className="bi bi-geo-alt-fill" style={{ fontSize: "28px", color: "#1CA3DD" }}></i>
);
const customMarkerIcon = new Leaflet.DivIcon({ html: iconHTML, className: "gc-contact-map__marker" });

const phones = [
  { country: "UK", href: "tel:+442036427952", label: "+44 203 6427 952" },
  { country: "UK", href: "tel:+447398295045", label: "+44 739 8295 045" },
  { country: "GE", href: "tel:+995322050884", label: "+995 3 22 050 884" },
  { country: "GE", href: "tel:+995579885826", label: "+995 579 885 826" },
  { country: "IE", href: "tel:+353818000166", label: "+353 81 800 0166" },
  { country: "SE", href: "tel:+46844687232", label: "+46 8 4468 7232" },
];

const offices = [
  {
    title: "Georgia office",
    address: "Nadira Khosharauli #3",
    href: "https://goo.gl/maps/Pzdwn7sdzSNy4zAW7",
    flag: "GE",
  },
  {
    title: "UK office",
    address: "Georgian Cargo, (Safe Store), 105 Mayes Rd, London N22 6UP",
    href: "https://g.page/GergianCargo?share",
    flag: "UK",
  },
];

const ContactUs = () => (
  <>
    <main id="content" role="main" className="bg-light gc-landing gc-contact-page" style={{ minWidth: "308px" }}>
      <div className="container py-4 py-lg-5">
        <section className="gc-contact-page__hero text-center mb-4 mb-lg-5">
          <p className="gc-contact-page__eyebrow">Contact us</p>
          <h1 className="gc-contact-page__title">We&apos;re here to help</h1>
          <p className="gc-contact-page__subtitle">
            Questions about booking, tracking, or partnerships? Reach our team by phone, email, or the form below.
          </p>
        </section>

        <div className="gc-contact-page__grid">
          <section className="gc-contact-page__info" aria-label="Contact information">
            <div className="gc-contact-page__map-card">
              <MapContainer
                attributionControl={false}
                center={position}
                zoom={14}
                scrollWheelZoom={false}
                className="gc-contact-page__map"
              >
                <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={position} icon={customMarkerIcon} />
              </MapContainer>
            </div>

            <div className="gc-contact-page__cards">
              <article className="gc-contact-page__card">
                <div className="gc-contact-page__card-head">
                  <i className="bi bi-telephone-fill gc-contact-page__card-icon" aria-hidden="true"></i>
                  <h2 className="gc-contact-page__card-title">Call us</h2>
                </div>
                <ul className="gc-contact-page__list">
                  {phones.map(({ country, href, label }) => (
                    <li key={label}>
                      <span className="gc-contact-page__flag">{flagEmoji(country)}</span>
                      <a href={href}>{label}</a>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="gc-contact-page__card">
                <div className="gc-contact-page__card-head">
                  <i className="bi bi-envelope-fill gc-contact-page__card-icon" aria-hidden="true"></i>
                  <h2 className="gc-contact-page__card-title">Email us</h2>
                </div>
                <a className="gc-contact-page__email" href="mailto:admin@georgiancargo.co.uk">
                  admin@georgiancargo.co.uk
                </a>
              </article>

              <article className="gc-contact-page__card">
                <div className="gc-contact-page__card-head">
                  <i className="bi bi-geo-alt-fill gc-contact-page__card-icon" aria-hidden="true"></i>
                  <h2 className="gc-contact-page__card-title">Our offices</h2>
                </div>
                <ul className="gc-contact-page__offices">
                  {offices.map(({ title, address, href, flag }) => (
                    <li key={title}>
                      <span className="gc-contact-page__office-flag">{flagEmoji(flag)}</span>
                      <div>
                        <p className="gc-contact-page__office-title">{title}</p>
                        <a href={href} target="_blank" rel="noreferrer">{address}</a>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </section>

          <section className="gc-contact-page__form-wrap" aria-label="Contact form">
            <ContactForm selectedEnquery="General" layout="page" />
          </section>
        </div>
      </div>
    </main>
    <ClientFooter />
  </>
);

export default ContactUs;
