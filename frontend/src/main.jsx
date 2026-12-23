import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk";
import App from "./App.jsx";
import "./index.css";
import { applyTheme, initialTheme } from "./utils/theme.js";

applyTheme(initialTheme()); // Before the first paint, so the page does not flash.

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
