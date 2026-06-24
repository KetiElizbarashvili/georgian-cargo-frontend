import DashboardLayout from "components/DashboardLayout";
import ClientNotificationsTable from "./ClientNotificationTable";

const ClientNotifications = ({ user }) =>
  user ? (
    <DashboardLayout>
      <ClientNotificationsTable />
    </DashboardLayout>
  ) : null;

export default ClientNotifications;
