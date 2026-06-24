import DashboardLayout from "components/DashboardLayout";
import CustomerPaymentsTable from "components/CustomerPaymentsTable/CustomerPaymentsTable";

const PrivateCustomerPayments = ({ user }) =>
  user ? (
    <DashboardLayout>
      <CustomerPaymentsTable />
    </DashboardLayout>
  ) : null;

export default PrivateCustomerPayments;
