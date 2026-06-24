import DashboardLayout from "components/DashboardLayout";
import PersonalInfoForm from "components/PersonalInfoForm/PersonalInfoForm";

const ClientPersonalInfo = ({ user }) =>
  user ? (
    <DashboardLayout>
      <PersonalInfoForm />
    </DashboardLayout>
  ) : null;

export default ClientPersonalInfo;
