import DashboardLayout from "components/DashboardLayout";
import ClientAddressTable from "./ClientAddressTable";

const ClientAddress = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientAddressTable />
    </DashboardLayout>
  ) : null;

export default ClientAddress;
