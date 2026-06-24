import DashboardLayout from "components/DashboardLayout";
import ClientParcels from "components/ClientParcels/ClientParcels";

const PrivateCargoTable = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientParcels />
    </DashboardLayout>
  ) : null;

export { PrivateCargoTable };
export default PrivateCargoTable;
