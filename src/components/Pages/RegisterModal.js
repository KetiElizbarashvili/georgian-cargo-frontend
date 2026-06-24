import RegisterPage from "components/RegisterPage";
import { AuthContext } from "context";
import { useContext } from "react";
import { Redirect } from "react-router";
import RoutedModal from "utils/RoutedModal";

const RegisterModal = (props) => {
  const {
    auth: { isLoggedIn, accountType },
  } = useContext(AuthContext);

  if (isLoggedIn && accountType === "CLIENT") {
    return <Redirect to={props.match.params[0]} />;
  }

  return (
    <RoutedModal className="gc-auth-modal__panel--register">
      <RegisterPage />
    </RoutedModal>
  );
};

export default RegisterModal;
