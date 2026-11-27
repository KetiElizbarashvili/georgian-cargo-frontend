import React, { useState, useEffect, useContext, useRef } from "react";
import clientAddress from "requests/clientAddress";
import { useRequest } from "hooks";
import { Spinner } from "react-bootstrap";
import { Link, useParams, useLocation } from "react-router-dom";
import saveBooking from "requests/saveBooking";
import { toast } from "react-toastify";
import { history } from "components/History";
import { useForm, FormProvider } from "react-hook-form";
import SourceFieldSet from "./SourceFieldSet";
import CourierVisitDate from "./CourierVisitDate";
import TermsAndConditions from "./TermsAndConditions";
import EditAddressModal from "components/ClientAddress/EditAddressModal";
import countryListAllIsoData from "utils/CountryList";
import getRoutes from "requests/getRoutes";
import newAddress from "requests/newAddress";
import { AuthContext } from "context";
import Steps from "components/BookCourier/Steps";
import Items from "./Items";
import clientReceivers from "requests/clientReceivers";
import parsePhoneNumber from "libphonenumber-js";
import savePublicBooking from "requests/savePublicBooking";
import getRoutePairs from "requests/getRoutePairs";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const colors = [];

const bookItemObj = {
  item: { id: "", dimensions: "", weight: 0.0, value: "", details: "" },
  address: {
    id: "",
    name: "",
    email: "",
    phone: "",
    country_code: "GE",
    line_1: "",
    line_2: "",
    postal_code: "",
  },
  to_be_delivered: 0,
  insurance: 0,
};

const countryName = (code) =>
  countryListAllIsoData.find((c) => c.value === code?.toUpperCase())?.label || code;

const BookCourier = ({ onSuccess }) => {
  const { sourcecountry, destinationCountry } = useParams();
  const location = useLocation();
  // Weight entered in the price calculator ("Book Now" passes ?weight=)
  const calcWeight = parseFloat(new URLSearchParams(location.search).get("weight")) || 0;
  const [getRoutePairsData] = useRequest(getRoutePairs);
  // "checking" | "ok" | "invalid" — the from/to pair must exist in /routes/pairs (e.g. no GE → GE)
  const [routeStatus, setRouteStatus] = useState("checking");
  const [validDestinations, setValidDestinations] = useState([]);
  // UK → GE is a simplified route: no per-shipment date/count/service or item
  // entry — those get collected later, so we submit with sensible defaults.
  const isSimplifiedRoute =
    sourcecountry?.toUpperCase() === "UK" && destinationCountry?.toUpperCase() === "GE";
  const [getClientAddress] = useRequest(clientAddress);
  const [saveBookingReq] = useRequest(saveBooking);
  const [savePublicBookingReq] = useRequest(savePublicBooking);
  const [clientReceiversReq] = useRequest(clientReceivers);
  const [getRoutesData] = useRequest(getRoutes);
  const [filteredCountryList, setFilteredCountryList] = useState([]);
  const [showEditAddressModal, setShowEditAddressModal] = useState(false);
  const [newAddressReq] = useRequest(newAddress);
  const [addresses, setAddresses] = useState(null);
  const { auth } = useContext(AuthContext);
  const [gotAddress, setGotAddress] = useState(false);
  const [checkedAddress, setCheckedAddress] = useState("default");
  const [addressIsSaving, setAddressIsSaving] = useState(false);
  const [receiversStart, setReceiversStart] = useState(0);
  const [receiversCountryCode, setReceiversCountryCode] = useState("GE");
  const [addressReceivers, setAddressReceivers] = useState([]);
  const [addressReceiversLoading, setAddressReceiversLoading] = useState(false);
  const [bookingNextStepping, setBookingNextStepping] = useState(false);
  const itemsRef = useRef(null);
  const [book, setBook] = useState({
    source_country: sourcecountry,
    source_address: "",
    visit_date: new Date().toISOString().slice(0, 19).replace("T", " "),
    parcels_count: "1",
    drop_off: isSimplifiedRoute ? 1 : 0,
    home_collection: 0,
    address_type: "default",
    address_obj: {
      name: "",
      email: "",
      phone: "",
      address_postal_code: "",
      address_line_1: "",
      address_line_2: "",
      address_country_code: "",
    },
    items: isSimplifiedRoute
      ? [
          {
            _key: "initial-item",
            item: { id: 1, dimensions: "", weight: 1, value: "", details: "To be confirmed" },
            address: {
              id: "",
              name: "To be confirmed",
              email: "",
              phone: "",
              country_code: destinationCountry,
              line_1: "To be confirmed",
              line_2: "",
              postal_code: "",
            },
            to_be_delivered: 0,
            insurance: 0,
          },
        ]
      : calcWeight > 0
        ? [{ ...JSON.parse(JSON.stringify(bookItemObj)), item: { ...bookItemObj.item, id: 1, weight: calcWeight } }]
        : [],
  });

  const [bookError, setBookError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const formMethods = useForm();

  useEffect(() => {
    for (let i = 0; i < 100; i++) {
      colors.push(Math.floor(Math.random() * 16777215).toString(16));
    }
    setReceiversCountryCode(destinationCountry);
  }, []);

  useEffect(() => {
    clientReceiversReq({ country_code: receiversCountryCode }).then((response) => {
      setAddressReceivers(response?.data?.receivers || []);
      setAddressReceiversLoading(false);
    });
  }, [receiversStart]);

  useEffect(() => {
    setBook({ ...book, source_country: sourcecountry, source_address: addresses });
  }, [addresses]);

  const handleNewAddress = () => {
    setAddressIsSaving(true);
    newAddressReq(addresses)
      .then((response) => {
        if (response.data.error === true) {
          toast.error(response.data.message, toastOptions);
        } else {
          setAddresses(response.data.address);
          setShowEditAddressModal(false);
          toast.success("Address saved!", toastOptions);
          setGotAddress(true);
        }
        setAddressIsSaving(false);
      })
      .catch(() => {
        toast.error("An error occurred");
        setAddressIsSaving(false);
      });
  };

  const onTodoChange = (index, value) => {
    setAddresses({ ...addresses, [index]: value });
  };

  const SaveBooking = () => {
    setBookingNextStepping(true);
    const req = auth?.isLoggedIn ? saveBookingReq : savePublicBookingReq;
    const payload = { ...book, items: book.items.map(({ _key, ...item }) => item) };
    req(payload)
      .then((response) => {
        if (response.data.error === true) {
          toast.error(response.data.message, toastOptions);
          setBookingNextStepping(false);
        } else {
          setBookingSuccess(true);
          setBookingNextStepping(false);
          if (onSuccess) onSuccess();
        }
      })
      .catch(() => {
        toast.error("An error occurred");
        setBookingNextStepping(false);
      });
  };

  const onSubmit = () => {
    if (!isSimplifiedRoute && !itemsRef.current?.validate()) return;
    SaveBooking();
  };

  const updateBook = (key, val) => {
    setBook({ ...book, [key]: val });
  };

  const StartBookingProcess = () => {
    setLoading(true);
    setBookError(null);
    if (auth?.isLoggedIn) {
      getClientAddress()
        .then((response) => {
          getRoutesData().then((r) => {
            setFilteredCountryList(
              countryListAllIsoData.filter((obj) =>
                r.data.routes.map((a) => a.code).includes(obj.value)
              )
            );
          });

          const addrs = response.data.addresses;
          const base = {
            name: auth.staff?.name ?? "",
            email: auth.staff?.email ?? "",
            phone: auth.staff?.phone ?? "",
            address_country_code: sourcecountry,
            address_line_1: "",
            address_line_2: "",
            address_postal_code: "",
          };

          if (addrs?.length === 0) {
            setAddresses(base);
            setCheckedAddress("custom");
          } else if (addrs[0]?.address_country_code === sourcecountry) {
            setAddresses({
              ...base,
              address_line_1: addrs[0].address_line_1,
              address_line_2: addrs[0].address_line_2,
              address_postal_code: addrs[0].address_postal_code,
            });
          } else {
            setAddresses(base);
          }

          const parsed = parsePhoneNumber("+" + auth.staff.phone);
          if (parsed?.country !== undefined) {
            const country = parsed.country.replace("GB", "UK");
            if (country !== sourcecountry) {
              history.push("/dashboard/personal-info");
              toast.error(
                `You are booking from ${sourcecountry} but your phone is set to ${country}. Please update it in Personal Info.`,
                { ...toastOptions, autoClose: 15000 }
              );
            }
          } else if (parsed?.country === undefined) {
            toast.error(
              "Your phone number seems invalid. Please include the country code in Personal Info.",
              { ...toastOptions, autoClose: 20000 }
            );
          }

          setLoading(false);
        })
        .catch(() => {
          setBookError("Could not load booking data. Please refresh and try again.");
          setLoading(false);
        });
    } else {
      setCheckedAddress("custom");
      setLoading(false);
    }
  };

  // Route validation: source and destination must be a real route pair.
  useEffect(() => {
    let cancelled = false;
    const from = sourcecountry?.toUpperCase();
    const to = destinationCountry?.toUpperCase();
    setRouteStatus("checking");
    getRoutePairsData()
      .then((r) => {
        if (cancelled) return;
        const pairs = Array.isArray(r?.data?.pairs) ? r.data.pairs : [];
        if (pairs.length === 0) return setRouteStatus("ok"); // can't verify, don't block
        if (from !== to && pairs.some((p) => p.source_country_code === from && p.destination_country_code === to)) {
          return setRouteStatus("ok");
        }
        const dests = pairs.filter((p) => p.source_country_code === from).map((p) => p.destination_country_code);
        if (dests.length === 1) {
          // Only one possible destination → correct the URL silently
          const base = location.pathname.split("/book-a-courier/")[0];
          history.replace(`${base}/book-a-courier/${from}/${dests[0]}${location.search}`);
          return;
        }
        setValidDestinations(dests);
        setRouteStatus("invalid");
      })
      .catch(() => !cancelled && setRouteStatus("ok"));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourcecountry, destinationCountry]);

  const chooseDestination = (dest) => {
    const base = location.pathname.split("/book-a-courier/")[0];
    history.replace(`${base}/book-a-courier/${sourcecountry.toUpperCase()}/${dest}${location.search}`);
  };

  useEffect(() => {
    if (!Steps.includes(sourcecountry.toLowerCase())) {
      window.location.href = "/404";
      return;
    }
    StartBookingProcess();
  }, [gotAddress, sourcecountry]);

  return (
    <div className="gc-book-modal">
      <div className="gc-book-modal__brand">
        <p className="gc-book-modal__eyebrow">Book a shipment</p>
        <h2 className="gc-book-modal__title">
          {sourcecountry} <i className="bi bi-arrow-right" aria-hidden="true"></i> {destinationCountry}
        </h2>
      </div>

      {routeStatus === "invalid" && (
        <div className="gc-book-step-panel" style={{ marginTop: "1rem" }}>
          <div className="gc-book-step-panel__header">
            <h3 className="gc-book-step-panel__title">Choose destination</h3>
            <p className="gc-book-step-panel__hint">
              {validDestinations.length > 0
                ? <>Shipping from <strong>{countryName(sourcecountry)}</strong> to <strong>{countryName(destinationCountry)}</strong> is not available. Where are you sending to?</>
                : <>We don't ship from <strong>{countryName(sourcecountry)}</strong> yet.</>}
            </p>
          </div>
          {validDestinations.length > 0 && (
            <div className="gc-book-service-opts">
              {validDestinations.map((d) => (
                <button key={d} type="button" className="gc-book-service-opt" onClick={() => chooseDestination(d)}>
                  <i className="bi bi-geo-alt" aria-hidden="true"></i>
                  <span>{countryName(sourcecountry)} → {countryName(d)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {routeStatus === "ok" && loading && (
        <div className="gc-book-modal__loading">
          <Spinner animation="border" size="sm" />
          <span>Preparing your booking…</span>
        </div>
      )}

      {routeStatus === "ok" && !loading && bookError && (
        <div className="gc-alert gc-alert--warning" style={{ marginTop: "1rem" }}>
          <i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>
          {bookError}
        </div>
      )}

      {bookingSuccess && (
        <div className="text-center py-4">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#198754",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1.25rem",
            }}
          >
            <i className="bi bi-check-lg text-white" style={{ fontSize: "2rem" }}></i>
          </div>
          <h2 className="fw-bold mb-2">Booking Confirmed!</h2>
          <p className="text-muted mb-1">Your booking has been created successfully.</p>
          {!auth?.isLoggedIn && (
            <p className="text-muted mb-4">
              A confirmation email has been sent to <strong>{book?.address_obj?.email}</strong>.
              <br />
              We've also created an account for you — check your email to verify it.
            </p>
          )}
          {auth?.isLoggedIn && (
            <p className="text-muted mb-4">A confirmation email has been sent to your registered address.</p>
          )}
          <Link
            to={auth?.isLoggedIn ? "/dashboard/bookings" : "/"}
            className="btn btn-success px-4"
          >
            {auth?.isLoggedIn ? "Go to My Bookings" : "Go to Homepage"}
          </Link>
        </div>
      )}

      {routeStatus === "ok" && !loading && !bookError && !bookingSuccess && (
        <FormProvider {...formMethods}>
          <form className="gc-book-modal__form" autoComplete="off" onSubmit={formMethods.handleSubmit(onSubmit)}>
            <SourceFieldSet
              book={book}
              updateBook={updateBook}
              setBook={setBook}
              setCheckedAddress={setCheckedAddress}
              checkedAddress={checkedAddress}
              openEditAddressModal={() => setShowEditAddressModal(true)}
            />
            {!isSimplifiedRoute && (
              <CourierVisitDate
                book={book}
                updateBook={updateBook}
                setBook={setBook}
                bookItemObj={bookItemObj}
              />
            )}
            {!isSimplifiedRoute && (
              <Items
                ref={itemsRef}
                colors={colors}
                book={book}
                setBook={setBook}
                bookItemObj={bookItemObj}
                updateBook={updateBook}
                addressReceivers={addressReceivers}
                setReceiversStart={setReceiversStart}
                receiversStart={receiversStart}
                addressReceiversLoading={addressReceiversLoading}
                setReceiversCountryCode={setReceiversCountryCode}
              />
            )}
            <TermsAndConditions />

            <div className="gc-book-modal__footer">
              <button
                type="submit"
                className="gc-btn gc-btn--primary gc-book-modal__submit"
                disabled={bookingNextStepping}
              >
                {bookingNextStepping ? <Spinner animation="border" size="sm" /> : "Submit booking"}
              </button>
            </div>
          </form>
        </FormProvider>
      )}

      {addresses && (
        <EditAddressModal
          addresses={addresses}
          showEditAddressModal={showEditAddressModal}
          closeEditAddressModal={() => setShowEditAddressModal(false)}
          filteredCountryList={filteredCountryList}
          onTodoChange={onTodoChange}
          updateAddress={handleNewAddress}
          openEditAddressModal={() => setShowEditAddressModal(true)}
          addressIsSaving={addressIsSaving}
        />
      )}
    </div>
  );
};

export default BookCourier;
