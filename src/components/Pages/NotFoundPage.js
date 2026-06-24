import { ClientFooter } from "components/Footer";
import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <>
    <main className="gc-not-found">
      <div className="gc-not-found__inner">
        <div className="gc-not-found__code">404</div>
        <h1 className="gc-not-found__title">Page not found</h1>
        <p className="gc-not-found__body">
          Oops! Looks like you followed a bad link. If you think this is a
          problem with us, please <Link to="/contact-us" className="gc-not-found__link">let us know</Link>.
        </p>
        <Link to="/home" className="gc-btn gc-btn--primary">
          Back to home
        </Link>
      </div>
    </main>
    <ClientFooter />
  </>
);

export default NotFoundPage;
