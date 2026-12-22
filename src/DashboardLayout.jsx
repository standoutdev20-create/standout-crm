import React from "react";
import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { House, Users, AlarmClock, User, Plus, RefreshCw } from "lucide-react";
import { logout } from "./lib/session.js";
import { useData } from "./hooks/useData.js";
import { brand } from "./components/Brand.jsx";
import { Loading } from "./components/Loading.jsx";
import { paths, useGo } from "./routing.js";
import { LeadsPage } from "./pages/LeadsPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { LeadEditor } from "./leads/LeadEditor.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
export function DashboardLayout() {
  const [version, setVersion] = useState(0),
    [id, setEditor] = useState(null);
  const refresh = () => setVersion((v) => v + 1);
  const nav = React.useRef(null);
  React.useLayoutEffect(() => {
    const bar = nav.current;
    const measure = () =>
      document.documentElement.style.setProperty(
        "--nav-height",
        bar.offsetHeight + "px",
      );
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    measure();
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--nav-height");
    };
  }, []);

  const location = useLocation();
  const go = useGo();
  const view =
    Object.keys(paths).find((k) => paths[k] === location.pathname) || "home";
  useEffect(() => {
    setEditor(null);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    window.addEventListener("focus", refresh);
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const { data, error } = useData("me", version),
    user = data?.user;
  const team = useData(user?.role === "customer" ? "team" : null, version);
  const props = { user, version, open: setEditor, team: team.data, refresh };
  return (
    <>
      <header className="top">
        {brand}
        <button aria-label="Refresh" onClick={refresh}>
          <RefreshCw />
        </button>
      </header>
      <main key={view}>
        {error || team.error ? (
          <p>
            {error || team.error} <button onClick={refresh}>Retry</button>
            <button onClick={logout}>Sign out</button>
          </p>
        ) : !user ? (
          <Loading />
        ) : (
          <Routes>
            <Route index element={<DashboardPage {...props} />} />
            <Route path="leads" element={<LeadsPage {...props} />} />
            <Route
              path="follow-ups"
              element={<LeadsPage follow {...props} />}
            />
            <Route path="profile" element={<ProfilePage {...props} />} />
            <Route path="*" element={<Navigate replace to={paths.home} />} />
          </Routes>
        )}{" "}
      </main>
      <nav ref={nav} aria-label="Main navigation">
        {[
          [House, "home", "Home"],
          [Users, "leads", "Leads"],
          [Plus, "add", ""],
          [AlarmClock, "follow", "Follow-ups"],
          [User, "profile", "Profile"],
        ].map(([Icon, v, label]) => (
          <button
            aria-label={label || "Add lead"}
            aria-current={view === v ? "page" : undefined}
            key={v}
            className={v === "add" ? "add" : view === v ? "selected" : ""}
            onClick={() => (v === "add" ? setEditor(v) : go(v))}
          >
            <Icon />
            {label && <span>{label}</span>}
          </button>
        ))}
      </nav>
      {id && <LeadEditor {...props} id={id} close={() => setEditor(null)} />}
    </>
  );
}
