import DashboardLayout from "components/DashboardLayout";
import ClientCouponsTable from "./ClientCouponsTable";

const ClientCoupons = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientCouponsTable />
    </DashboardLayout>
  ) : null;

export default ClientCoupons;
