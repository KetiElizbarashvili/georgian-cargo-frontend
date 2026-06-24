import DashboardLayout from "components/DashboardLayout";
import ClientBookingTable from "./ClientBookingTable";

const ClientBookings = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientBookingTable />
    </DashboardLayout>
  ) : null;

export default ClientBookings;
