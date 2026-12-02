/*
  Student Names: Sapargali Aisha, Syzdyk Araylym, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "../styles.css";

// Точка входа: React рисует компонент App внутри <div id="root">
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
