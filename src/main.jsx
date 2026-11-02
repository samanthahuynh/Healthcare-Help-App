import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { initStore } from "./data/store.js";
import { initAuth } from "./lib/auth.js";
import "./index.css";

// Auth finishes a Google redirect in the background; the app renders right away.
initAuth();

initStore().then(() => {
  createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
