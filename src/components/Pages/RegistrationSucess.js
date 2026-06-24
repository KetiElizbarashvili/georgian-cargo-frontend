import { ClientFooter } from "components/Footer";
import { Link } from "react-router-dom";

const RegistrationSuccess = () => (
  <>
    <main className="gc-status-page">
      <div className="gc-status-page__inner">
        <div className="gc-status-page__icon gc-status-page__icon--success">
          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
        </div>
        <h1 className="gc-status-page__title">Registration successful!</h1>
        <p className="gc-status-page__body">
          Welcome to Georgian Cargo. Check your email to verify your account,
          then head to your dashboard to get started.
        </p>
        <Link to="/home" className="gc-btn gc-btn--primary">
          Go to homepage
        </Link>
      </div>
    </main>
    <ClientFooter />
  </>
);

export default RegistrationSuccess;
