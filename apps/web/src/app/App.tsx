import { useState } from "react";
import { Routes, Route, Navigate } from "react-router";

import Login from "../features/auth/pages/Login";
import Dashboard from "../features/workspace/pages/Dashboard";
import DashboardLayout from "../layouts/DashboardLayout";
import ModulePlaceholder from "../shared/components/ModulePlaceholder";
import AccountsPage from "../features/accounts/accountspage";
import PeriodsPage from "../features/periods/PeriodsPage";
import TrialBalance from "../features/trial-balance/trialbalance";
import JournalEntries from "../features/journals/JournalEntries";
import ProductsPage from "../features/products/ProductsPage";
const TOKEN_KEY = "peldrow_demo_token";

function App() {
  const [isAuthenticated, setIsAuthenticated] =
    useState(() => {
      return Boolean(
        localStorage.getItem(TOKEN_KEY) ||
        sessionStorage.getItem(TOKEN_KEY)
      );
    });

  function handleLogin(rememberMe: boolean) {
    const demoToken = "peldrow-demo-access-token";

    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, demoToken);
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, demoToken);
      localStorage.removeItem(TOKEN_KEY);
    }

    setIsAuthenticated(true);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);

    setIsAuthenticated(false);
  }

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

      {/* Public login route */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      {/* Protected dashboard layout */}
      <Route
        element={
          isAuthenticated ? (
            <DashboardLayout onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

{/* Frontend 1 modules */}

<Route
  path="/company"
  element={
    <ModulePlaceholder
      title="Company"
      description="Manage company identity and fiscal settings."
    />
  }
/>

<Route
  path="/customers"
  element={
    <ModulePlaceholder
      title="Customers"
      description="Manage customer master records."
    />
  }
/>

<Route
  path="/vendors"
  element={
    <ModulePlaceholder
      title="Vendors"
      description="Manage vendor master records."
    />
  }
/>

<Route
  path="/taxes"
  element={
    <ModulePlaceholder
      title="Taxes"
      description="Manage tax codes and account mapping."
    />
  }
/>
<Route
  path="/currencies"
  element={
    <ModulePlaceholder
      title="Currencies"
      description="Manage currencies and exchange rates."
    />
  }
/>

{/* Frontend 2 modules - Sandeep */}

<Route
  path="/accounts"
  element={<AccountsPage />}
/>

<Route
  path="/journals"
  element={<JournalEntries />}
/>

<Route
  path="/trial-balance"
  element={<TrialBalance />}
/>
<Route
  path="/periods"
  element={<PeriodsPage />}
/>

<Route
  path="/products"
  element={<ProductsPage />}
/>


      </Route>

      {/* Unknown URL */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;