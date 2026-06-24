import React, { useState, useEffect, useContext, Fragment, useRef } from "react";
import clientAddress from "requests/clientAddress";
import { useRequest } from "hooks";
import { Spinner } from "react-bootstrap";
import ClientFooter from "components/Footer/ClientFooter";
import { Link, useHistory, useParams } from "react-router-dom";
import saveBooking from "requests/saveBooking";
import { toast } from "react-toastify";
import { history } from "components/History";
import SourceFieldSet from "./SourceFieldSet";
import CourierVisitDate from "./CourierVisitDate";
import ParcelsCount from "./ParcelsCount";
import TermsAndConditions from "./TermsAndConditions";
import CollectionType from "./CollectionType";
import ParcelDeminsions from "./ParcelDeminsions";
import ReceiverDetails from "./ReceiverDetails";
import ClientNav from "components/ClientNav/ClientNav";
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

const BookCourier = ({ user }) => {
  const { sourcecountry, destinationCountry } = useParams();
  const [getClientAddress] = useRequest(clientAddress);
  const [activePanel, setActivePanel] = useState(null);
  const [finishedFieldSets, setFinishedFieldSets] = useState([]);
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
  const [scrollStepsVal, setScrollStepsVal] = useState(0);
  const [book, setBook] = useState({
    source_country: sourcecountry,
    source_address: "",
    visit_date: new Date().toISOString().slice(0, 19).replace("T", " "),
    parcels_count: "1",
    drop_off: 0,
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
    items: [],
  });

  const [bookError, setBookError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);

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

  const scrollStepsList = (by) => {
    document.getElementsByClassName("gc-book-steps")[0]?.scrollTo({
      left: by === "-" ? scrollStepsVal - 100 : scrollStepsVal + 100,
      behavior: "smooth",
    });
  };

  const proceedPrevFieldSet = () => {
    const scrlVal = scrollStepsVal;
    setScrollStepsVal(scrlVal - 100);
    scrollStepsList("-");
    const prev =
      parseInt(
        Steps[book.source_country.toLowerCase()].map((e) => e.item).indexOf(activePanel)
      ) - 1;
    if (Steps[book.source_country.toLowerCase()][prev] !== undefined) {
      setActivePanel(Steps[book.source_country.toLowerCase()][prev].item);
    }
    window.scrollTo(0, 0);
  };

  const proceedNextFieldSet = () => {
    const scrlVal = scrollStepsVal;
    setScrollStepsVal(scrlVal + 100);
    scrollStepsList("+");
    const next =
      1 +
      parseInt(
        Steps[book.source_country.toLowerCase()].map((e) => e.item).indexOf(activePanel)
      );
    const missing = Steps[book.source_country.toLowerCase()].filter(
      (v) => !finishedFieldSets.includes(v.item)
    )[0];

    if (Steps[book.source_country.toLowerCase()][next] !== undefined) {
      setActivePanel(Steps[book.source_country.toLowerCase()][next].item);
      setFinishedFieldSets((prev) => [...prev, activePanel]);
    } else if (
      finishedFieldSets.length === Steps[book.source_country.toLowerCase()].length - 1 ||
      missing.item === "TermsAndConditions"
    ) {
      SaveBooking();
    } else {
      const btn = document.getElementById(missing.item);
      btn?.classList.add("gc-book-step--error");
    }
    window.scrollTo(0, 0);
  };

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
    req(book)
      .then((response) => {
        if (response.data.error === true) {
          toast.error(response.data.message, toastOptions);
          setBookingNextStepping(false);
        } else {
          setBookingSuccess(true);
          setBookingNextStepping(false);
        }
      })
      .catch(() => {
        toast.error("An error occurred");
        setBookingNextStepping(false);
      });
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

          if (Object.keys(Steps).length === 0) {
            setBookError("Currently we do not have courier booking available.");
          }
          setActivePanel(Steps[sourcecountry.toLowerCase()][0].item);
          setLoading(false);
        })
        .catch(() => {
          setBookError("Could not load booking data. Please refresh and try again.");
          setLoading(false);
        });
    } else {
      setCheckedAddress("custom");
      setActivePanel(Steps[sourcecountry.toLowerCase()][0].item);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!Object.keys(Steps).includes(sourcecountry.toLowerCase())) {
      window.location.href = "/404";
    }
    StartBookingProcess();
  }, [gotAddress, sourcecountry]);

  const steps = Steps[book.source_country.toLowerCase()] || [];
  const currentStepIndex = steps.map((e) => e.item).indexOf(activePanel);

  return (
    <>
      <main className="gc-book-page">
        <div className="gc-book-page__layout">
          {auth?.isLoggedIn && (
            <aside className="gc-book-page__sidebar">
              <ClientNav user={user} />
            </aside>
          )}

          <div className="gc-book-page__content">
            {loading && (
              <div className="gc-book-page__loading">
                <Spinner animation="border" size="sm" />
                <span>Preparing your booking…</span>
              </div>
            )}

            {!loading && bookError && (
              <div className="gc-alert gc-alert--warning" style={{ marginTop: "1.5rem" }}>
                <i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>
                {bookError}
              </div>
            )}

            {bookingSuccess && (
              <div className="text-center py-5">
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    background: "#198754",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1.5rem",
                  }}
                >
                  <i className="bi bi-check-lg text-white" style={{ fontSize: "2.5rem" }}></i>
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

            {!loading && !bookError && !bookingSuccess && (
              <>
                {/* Step pills */}
                <nav className="gc-book-steps" aria-label="Booking steps">
                  {steps.map((stepItem, i) => {
                    const done = finishedFieldSets.includes(stepItem.item);
                    const active = activePanel === stepItem.item && !done;
                    return (
                      <button
                        key={i}
                        id={stepItem.item}
                        type="button"
                        className={
                          "gc-book-step" +
                          (active ? " gc-book-step--active" : "") +
                          (done ? " gc-book-step--done" : "")
                        }
                        onClick={() => setActivePanel(stepItem.item)}
                      >
                        {done ? (
                          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                        ) : (
                          <span className="gc-book-step__num">{i + 1}</span>
                        )}
                        <span className="gc-book-step__label">{stepItem.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Step panel */}
                <div className="gc-book-panel">
                  {/* Back button (not on first step) */}
                  {currentStepIndex > 0 && activePanel !== "SourceFieldSet" && (
                    <button
                      type="button"
                      className="gc-book-panel__back"
                      onClick={proceedPrevFieldSet}
                    >
                      <i className="bi bi-arrow-left-short" aria-hidden="true"></i> Back
                    </button>
                  )}

                  {activePanel === "SourceFieldSet" && (
                    <SourceFieldSet
                      book={book}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      setBook={setBook}
                      setCheckedAddress={setCheckedAddress}
                      checkedAddress={checkedAddress}
                      openEditAddressModal={() => setShowEditAddressModal(true)}
                      steps={Steps}
                      componentName={activePanel}
                    />
                  )}
                  {activePanel === "CourierVisitDate" && (
                    <CourierVisitDate
                      book={book}
                      proceedNextFieldSet={proceedNextFieldSet}
                      updateBook={updateBook}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      componentName={activePanel}
                      setBook={setBook}
                      bookItemObj={bookItemObj}
                    />
                  )}
                  {activePanel === "ParcelsCount" && (
                    <ParcelsCount
                      book={book}
                      setBook={setBook}
                      bookItemObj={bookItemObj}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      componentName={activePanel}
                    />
                  )}
                  {activePanel === "ParcelDeminsions" && (
                    <ParcelDeminsions
                      book={book}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      componentName={activePanel}
                    />
                  )}
                  {activePanel === "ReceiverDetails" && (
                    <ReceiverDetails
                      book={book}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      componentName={activePanel}
                    />
                  )}
                  {activePanel === "CollectionType" && (
                    <CollectionType
                      book={book}
                      setBook={setBook}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      componentName={activePanel}
                    />
                  )}
                  {activePanel === "Items" && (
                    <Items
                      colors={colors}
                      book={book}
                      setBook={setBook}
                      bookItemObj={bookItemObj}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      componentName={activePanel}
                      addressReceivers={addressReceivers}
                      setReceiversStart={setReceiversStart}
                      receiversStart={receiversStart}
                      addressReceiversLoading={addressReceiversLoading}
                      setReceiversCountryCode={setReceiversCountryCode}
                    />
                  )}
                  {activePanel === "TermsAndConditions" && (
                    <TermsAndConditions
                      book={book}
                      proceedNextFieldSet={proceedNextFieldSet}
                      proceedPrevFieldSet={proceedPrevFieldSet}
                      updateBook={updateBook}
                      bookingNextStepping={bookingNextStepping}
                      componentName={activePanel}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <ClientFooter />
      </main>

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
    </>
  );
};

export default BookCourier;
