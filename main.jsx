import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./src/App";
import "@fontsource-variable/inter/index.css";
import "./style.css";

if (import.meta.env.PROD && navigator.serviceWorker) {
  // Limit offline handling to the CRM, leaving the public website alone.
  for (const scope of ["/login", "/dashboard", "/leads/"]) {
    navigator.serviceWorker
      .register("/leads/sw.js", { scope })
      .catch(console.error);
  }
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
