import { useContext, useRef } from "react";
import RoutedModal from "utils/RoutedModal";
import BookCourier from "components/BookCourier/BookCourier";
import { history } from "components/History";
import { AuthContext } from "context";

const BookCourierModal = () => {
  const { auth } = useContext(AuthContext);
  const booked = useRef(false);

  const closeToBase = () => {
    // After a completed booking a logged-in client lands on "My bookings"
    if (booked.current && auth?.isLoggedIn) {
      history.replace("/dashboard/bookings");
      return;
    }
    const base = history.location.pathname.split("/book-a-courier/")[0];
    history.replace(base || "/home");
  };

  return (
    <RoutedModal className="gc-auth-modal__panel--booking" onClose={closeToBase}>
      <BookCourier onSuccess={() => { booked.current = true; }} />
    </RoutedModal>
  );
};

export default BookCourierModal;
