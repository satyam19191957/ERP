import Recovery from "../features/auth/pages/Recovery";
import Accountspage from "../features/accounts/accountspage";
import JournalEntries from "../features/journals/JournalEntries";
import ProductsPage from "../features/products/ProductsPage";
import Trialbalance from "../features/trial-balance/trialbalance";
import PeriodsPage from "../features/periods/PeriodsPage";
import Records from "../features/records/Records";

import { Routes, Route, Navigate } from "react-router";

import Login from "../features/auth/pages/Login";
import Dashboard from "../features/workspace/pages/Dashboard";
import DashboardLayout from "../layouts/DashboardLayout";
import ModulePlaceholder from "../shared/components/ModulePlaceholder";
import { useAuth } from "../features/auth/hooks/useAuth";
import RequirePermission from "../features/auth/components/RequirePermission";

function App() {
  const { isAuthenticated, login, logout } = useAuth();

  return (
    <Routes>
      {/* Default route */}
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route path="/forgot-password" element={<Recovery key="forgot" />} />
      <Route path="/reset-password" element={<Recovery key="reset" reset />} />

      {/* Login route */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={login} />
          )
        }
      />

      {/* Protected routes */}
      <Route
        element={
          isAuthenticated ? (
            <DashboardLayout onLogout={logout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
  path="/permission-test"
  element={
    <RequirePermission permission="settings:manage">
      <ModulePlaceholder
        title="Permission test"
        description="You have permission to access this page."
      />
    </RequirePermission>
  }
/>

        <Route path="/company" element={<Records key="company" path="company" />} />
        <Route path="/customers" element={<Records key="customers" path="customers" />} />
        <Route path="/vendors" element={<Records key="vendors" path="vendors" />} />
        <Route path="/taxes" element={<Records key="taxes" path="taxes" />} />
        <Route path="/currencies" element={<Records key="currencies" path="currencies" />} />
        <Route path="/accounts" element={<Accountspage />} />
        <Route path="/journals" element={<JournalEntries />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/trial-balance" element={<Trialbalance />} />
        <Route path="/periods" element={<PeriodsPage />} />
      </Route>

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;