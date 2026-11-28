import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth";
import { RequireAuth, RequireRole } from "./guards";
import LoginPage from "./LoginPage";
import AppShell from "./AppShell";
import WarehouseMapPage from "./WarehouseMapPage";
import ShuttlePage from "./ShuttlePage";
import DashboardPage from "./DashboardPage";
import UsersPage from "./UsersPage";

const theme = createTheme({ palette: { mode: "light" } });

function LoginGate() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;
  if (user) return <Navigate to="/" replace />;
  return <LoginPage />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginGate />} />
            <Route
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<WarehouseMapPage />} />
              <Route path="shuttle" element={<ShuttlePage />} />
              <Route
                path="dashboard"
                element={
                  <RequireRole roles={["admin", "auditor"]}>
                    <DashboardPage />
                  </RequireRole>
                }
              />
              <Route
                path="users"
                element={
                  <RequireRole roles={["admin"]}>
                    <UsersPage />
                  </RequireRole>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);