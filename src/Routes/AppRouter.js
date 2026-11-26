import React, { useContext, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PrivateRouter } from "./PrivateRouter";
import AuthContext from "../Context/Auth/AuthContext";
import LoadingComponent from "../Components/Loading/LoadingComponent";
import SuperAdminRoutes from "./SuperAdminRoutes";
import AdminRoutes from "./AdminRoutes";
import ConsultorRoutes from "./ConsultorRoutes";
import LimitadoRoutes from "./LimitadoRoutes";

const AppRouter = () => {
  const { authenticated, AuthenticatedUser, loading, loginExterno, errorAuth } =
    useContext(AuthContext);

  const location = window.location;
  const params = new URLSearchParams(location.search);
  const collaborator_number = params.get("collaborator_number");
  const [showLoader, setShowLoader] = React.useState(true);

  // useEffect(() => {
  //   if (collaborator_number) {
  //     loginExterno(collaborator_number);
  //   } else {
  //     AuthenticatedUser();
  //   }
  // }, []);

  useEffect(() => {
    loginExterno();
  }, []);

  useEffect(() => {
    if (loading) {
      setShowLoader(true);
      return undefined;
    }

    const hideTimer = setTimeout(() => setShowLoader(false), 950);
    return () => clearTimeout(hideTimer);
  }, [loading]);

  // if (!authenticated && errorAuth) {
  //   window.location.href = "https://ldrhsys.ldrhumanresources.com/";
  //   return null;
  // }

  const role_id = localStorage.getItem("role_id");
  let PrivateComponent = null;
  if (role_id === "1" || role_id === "1") PrivateComponent = SuperAdminRoutes;
  if (role_id === "2" || role_id === "2") PrivateComponent = AdminRoutes;
  if (role_id === "3" || role_id === "3") PrivateComponent = LimitadoRoutes;
  if (role_id === "4" || role_id === "4") PrivateComponent = ConsultorRoutes;

  return (
    <>
      {!showLoader && (
        <Router>
          <Routes>
            {authenticated && PrivateComponent && (
              <Route path="/" element={<Navigate to="/Inicio" replace />} />
            )}

            {PrivateComponent && (
              <Route
                path="/*"
                element={
                  <PrivateRouter
                    component={PrivateComponent}
                    isAuthenticated={authenticated}
                  />
                }
              />
            )}
          </Routes>
        </Router>
      )}

      <AnimatePresence>
        {showLoader && <LoadingComponent key="app-loader" loading={loading} />}
      </AnimatePresence>
    </>
  );
};

export default AppRouter;
