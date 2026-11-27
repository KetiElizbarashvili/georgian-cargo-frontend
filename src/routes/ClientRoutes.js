import { HomePage, LoginModal, NotFoundPage, RegisterModal, ForgotPasswordModal, BookCourierModal } from "components/Pages";
import { ClientNavbar } from "components/Navbar";
import React, { useEffect, useContext, lazy, Suspense } from "react";
import { AuthContext } from "../context";
import { Redirect, Route, Switch, useLocation } from "react-router-dom";
import { ClientFooter } from "../components/Footer";
import { useCookies } from "react-cookie";
import { ClientProtectedRoute } from "components/ClientProtectedRoute.js";

// Lazy-loaded route chunks — only downloaded when the user navigates to them
const PrivateCargoTable   = lazy(() => import("components/PrivateCargoTable").then(m => ({ default: m.PrivateCargoTable })));
const PrivateCargoCart    = lazy(() => import("components/PrivateCargoCart/PrivateCargoCart"));
const ClientPersonalInfo  = lazy(() => import("components/ClientPersonalInfo/ClientPersonalInfo"));
const RegistrationSucess  = lazy(() => import("../components/Pages/RegistrationSucess.js"));
const ResetPasswordModal  = lazy(() => import("components/Pages/ResetPasswordModal"));
const ClientPayments      = lazy(() => import("components/PrivateCustomerPayments/PrivateCustomerPayments"));
const ClientAddress       = lazy(() => import("components/ClientAddress/ClientAddress"));
const ContactUs           = lazy(() => import("components/ContactUs/ContactUs"));
const About               = lazy(() => import("components/About/About"));
const BookPage            = lazy(() => import("components/Pages/BookPage"));
const TrackPage           = lazy(() => import("components/Pages/TrackPage"));
const ClientBookings      = lazy(() => import("components/ClientBookings/ClientBookings"));
const VerifyCustomer      = lazy(() => import("components/VerifyCustomer/VerifyCustomer"));
const PrivacyPolicy       = lazy(() => import("components/PrivacyPolicy/PrivacyPolicy"));
const ClientNotifications = lazy(() => import("components/ClientNotifications"));
const ClientCoupons       = lazy(() => import("components/ClientCoupons"));
const Loyalty             = lazy(() => import("components/Loyalty"));

const ClientRoutes = () => {
  const [,, removeCookie] = useCookies(['parcelsCart']);
  const location = useLocation();
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    if (location.pathname === '/payment-success') {
      removeCookie('parcelsCart', { path: '/' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ClientNavbar />

      <Route path="(.+)/login" component={LoginModal} />
      <Route path="(.+)/register" component={RegisterModal} />
      <Route path="(.+)/forgot-password" component={ForgotPasswordModal} />
      <Route path="(.+)/book-a-courier/:sourcecountry/:destinationCountry" component={BookCourierModal} />

      <Suspense fallback={<div className="gc-page-loading"><span className="gc-page-loading__spinner"></span></div>}>
      <Switch>
        {/* <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} /> */}
        <Route path="/contact-us" component={ContactUs} />
        <Route path="/about" component={About} />
        <Route path="/book" component={BookPage} />
        <Route path="/track/:trackingNumber" component={TrackPage} />
        <Route path="/track" component={TrackPage} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/dashboard/cargos" children={<ClientProtectedRoute component={PrivateCargoTable} />} />
        <Route path="/dashboard/cart" children={<ClientProtectedRoute component={PrivateCargoCart} />} />
        <Route path="/dashboard/personal-info" children={<ClientProtectedRoute component={ClientPersonalInfo} />} />
        <Route path="/dashboard/coupons" children={<ClientProtectedRoute component={ClientCoupons} />} />
        <Route path="/dashboard/notifications" children={<ClientProtectedRoute component={ClientNotifications} />} />
        <Route path="/dashboard/payments" children={<ClientProtectedRoute component={ClientPayments} />} />
        <Route path="/dashboard/address" children={<ClientProtectedRoute component={ClientAddress} />} />
        <Route path="/dashboard/loyalty" children={<ClientProtectedRoute component={Loyalty} />} />
        <Route path="/dashboard/bookings" children={<ClientProtectedRoute component={ClientBookings} />} />
        <Route path="/verify/customer/:token" component={VerifyCustomer} />
        {/* Old bare booking links (emails, bookmarks) → open the booking modal over the cabinet (logged in) or home page */}
        <Route
          exact
          path="/book-a-courier/:sourcecountry/:destinationCountry"
          render={({ match }) => (
            <Redirect
              replace
              to={`${auth?.isLoggedIn ? "/dashboard/cargos" : "/home"}/book-a-courier/${match.params.sourcecountry}/${match.params.destinationCountry}`}
            />
          )}
        />
        {/* <Route exact path="(.+)/index.html">
          <Redirect to="/reports/index.html" />
        </Route> */}

        {/* <Route path="/auth/customer/verification/:token">
          <Redirect replace to="/registration-sucess/" />
        </Route> */}
        {/* <Route
          //path="/home?emailVerified=true"
          path="/auth/customer/verification/:token"
          component={RegistrationSucess}
        /> */}

        <Route
          //path="/home?emailVerified=true"
          path="/registration-success"
          component={RegistrationSucess}
        />

        {/* <Route exact path="/reset-password/:token">
          <Redirect to="/reset-password" />
        </Route> */}
        <Route
          //path="/home?emailVerified=true"
          path="/reset-password/:token"
          component={ResetPasswordModal}
        />
        <Route path="/home/:tracking" component={HomePage} />
        <Route path="/home" component={HomePage} />

        <Route
          path="/payment-success"
          render={() => (
            <>
              <main className="gc-status-page">
                <div className="gc-status-page__inner">
                  <div className="gc-status-page__icon gc-status-page__icon--success">
                    <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                  </div>
                  <h1 className="gc-status-page__title">Payment successful!</h1>
                  <p className="gc-status-page__body">Please check your email for confirmation.</p>
                  <a href="/dashboard/cargos" className="gc-btn gc-btn--primary">View my parcels</a>
                </div>
              </main>
              <ClientFooter />
            </>
          )}
        />
        <Route
          path="/payment-error"
          render={() => (
            <>
              <main className="gc-status-page">
                <div className="gc-status-page__inner">
                  <div className="gc-status-page__icon gc-status-page__icon--error">
                    <i className="bi bi-x-circle-fill" aria-hidden="true"></i>
                  </div>
                  <h1 className="gc-status-page__title">Payment cancelled</h1>
                  <p className="gc-status-page__body">
                    If you think this is an error, please{" "}
                    <a href="/contact-us" className="gc-auth-form__link">contact us</a>.
                  </p>
                  <a href="/dashboard/cart" className="gc-btn gc-btn--primary">Back to cart</a>
                </div>
              </main>
              <ClientFooter />
            </>
          )}
        />
        <Route path="/404" status={404} component={NotFoundPage} />
        <Route exact path="/">
          <Redirect to="/home" />
        </Route>
        <Route>
          <Redirect replace to="/" />
        </Route>
      </Switch>
      </Suspense>
    </>
  );
};

export default ClientRoutes;
