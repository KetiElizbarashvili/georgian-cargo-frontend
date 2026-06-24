import DashboardLayout from "components/DashboardLayout";
import ClientLoyaltyTable from "./ClientLoyaltyTable";

const Loyalty = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientLoyaltyTable user={user} />
    </DashboardLayout>
  ) : null;

export default Loyalty;
