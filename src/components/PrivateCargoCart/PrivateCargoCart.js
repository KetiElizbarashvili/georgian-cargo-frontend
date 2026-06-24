import DashboardLayout from "components/DashboardLayout";
import ClientCart from "components/ClientCart/ClientCart";

const PrivateCargoCart = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientCart />
    </DashboardLayout>
  ) : null;

export default PrivateCargoCart;
