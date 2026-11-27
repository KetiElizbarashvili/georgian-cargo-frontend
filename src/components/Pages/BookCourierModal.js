import RoutedModal from "utils/RoutedModal";
import BookCourier from "components/BookCourier/BookCourier";
import { history } from "components/History";

const BookCourierModal = () => {
  const closeToBase = () => {
    const base = history.location.pathname.split("/book-a-courier/")[0];
    history.replace(base || "/home");
  };

  return (
    <RoutedModal className="gc-auth-modal__panel--booking" onClose={closeToBase}>
      <BookCourier />
    </RoutedModal>
  );
};

export default BookCourierModal;
