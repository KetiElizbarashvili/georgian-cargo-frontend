import React, { useContext } from "react";
import ClientNav from "components/ClientNav/ClientNav";
import ClientFooter from "components/Footer/ClientFooter";
import { AuthContext } from "context";

const DashboardLayout = ({ children }) => {
  const { auth } = useContext(AuthContext);
  const user = auth?.staff;

  return (
    <>
      <main className="gc-dashboard">
        <div className="gc-dashboard__layout">
          <aside className="gc-dashboard__sidebar">
            <ClientNav user={user} />
          </aside>
          <div className="gc-dashboard__content">
            {children}
          </div>
        </div>
      </main>
      <ClientFooter />
    </>
  );
};

export default DashboardLayout;
