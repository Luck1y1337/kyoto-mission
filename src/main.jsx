import React from "react";
import ReactDOM from "react-dom/client";
import KyotoMissionDashboard from "./KyotoMissionDashboard.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <KyotoMissionDashboard />
  </React.StrictMode>
);

// Register the service worker in production so the dashboard installs to the
// home screen and keeps working offline. Skipped in dev to avoid stale caches.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* offline support is a progressive enhancement — ignore failures */
    });
  });
}
