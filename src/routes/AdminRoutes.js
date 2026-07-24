import React, { useContext, lazy, Suspense } from "react";
import { Redirect, Route, Switch } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import { NotFoundPage } from "components/Pages";
import { AuthContext } from "../context";

const AdminLogin = lazy(() => import("../components/Pages/AdminLogin"));
const AdminLogout = lazy(() => import("../components/Pages/AdminLogout"));
const AdminDashboard = lazy(() => import("../components/Pages/AdminDashboard"));

const AdminRoutes = () => {
  const { auth } = useContext(AuthContext);
  const isAdmin = Boolean(auth.isLoggedIn && auth.accountType === "ADMIN");

  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "40px" }}>Loading...</div>}>
      <Switch>
        <Route path="/manage/logout" component={AdminLogout} />
        <Route
          path="/manage/login"
          render={() => (isAdmin ? <Redirect to="/manage" /> : <AdminLogin />)}
        />
        <Route path="/not-found" status={404} component={NotFoundPage} />
        {isAdmin ? (
          <PrivateRoute admin path="/manage" component={AdminDashboard} />
        ) : (
          <Redirect to="/manage/login" />
        )}
      </Switch>
    </Suspense>
  );
};

export default AdminRoutes;
