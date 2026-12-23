import { useState } from "react";
import { Routes, Route, Navigate } from "react-router";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout";

import "./App.css";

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