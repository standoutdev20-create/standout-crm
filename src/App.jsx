import { useSyncExternalStore } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { getToken, subscribeSession } from "./lib/session";
import { LoginPage } from "./pages/LoginPage.jsx";
import { paths } from "./routing.js";
import { DashboardLayout } from "./DashboardLayout.jsx";
export function App() {
  const signedIn = Boolean(useSyncExternalStore(subscribeSession, getToken));
  const location = useLocation();
  const oldView = new URLSearchParams(location.search).get("view");
  const destination = Object.hasOwn(paths, oldView)
    ? paths[oldView]
    : paths.home;
  return (
    <Routes>
      <Route
        path="/login"
        element={
          signedIn ? (
            <Navigate replace to={location.state?.from || paths.home} />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/dashboard/*"
        element={
          signedIn ? (
            <DashboardLayout />
          ) : (
            <Navigate
              replace
              to="/login"
              state={{ from: location.pathname + location.search }}
            />
          )
        }
      />
      <Route
        path="*"
        element={<Navigate replace to={signedIn ? destination : "/login"} />}
      />
    </Routes>
  );
}
