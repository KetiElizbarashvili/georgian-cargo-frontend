import { AuthContext } from "context";
import { useContext } from "react";
import { Redirect } from "react-router";
import RoutedModal from "utils/RoutedModal";
import ForgotPasswordForm from "components/ForgotPasswordForm/ForgotPasswordForm";

const ForgotPasswordModal = (props) => {
  const {
    auth: { isLoggedIn, accountType },
  } = useContext(AuthContext);

  if (isLoggedIn && accountType === "CLIENT") {
    return <Redirect to={props.match.params[0]} />;
  }

  return (
    <RoutedModal className="gc-auth-modal__panel--login">
      <ForgotPasswordForm />
    </RoutedModal>
  );
};

export default ForgotPasswordModal;
