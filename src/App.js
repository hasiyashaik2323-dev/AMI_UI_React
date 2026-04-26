import React from "react";
import { Routes, Route } from "react-router-dom";
import LoginPage from "./Components/AUTH/Login";
import PrivateRoute from "./Components/AUTH/PrivateRoute";
// import SlaDashboard from "./Components/ModuleDashboards/slaDashboard";
import MdmsDashboard from "./Components/MDMS/MdmsDashBoards/MdmsDashboard"
import RbacDashboard from "./Components/RBAC/RbacDashboard";
import CmdsDashboard from "./Components/CMDS/CmdsModuleDashboard/CmdsDashboard";
import Hello from "./Components/UHES/Layout";
import Modules from "./Modules";
const App = () => {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/modules"
        element={
          <PrivateRoute>
            <Modules />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Hello />
          </PrivateRoute>
        }
      />
      <Route
        path="/cmdsDashboard"
        element={
          <PrivateRoute>
            <CmdsDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/mdmsDashboard"
        element={
          <PrivateRoute>
            <MdmsDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/rbacDashboard"
        element={
          <PrivateRoute>
            <RbacDashboard />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

export default App;
