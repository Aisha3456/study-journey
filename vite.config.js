/*
  Student Names: Aisha Sapargali, Arailym Syzdyk, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Настройки Vite: подключаем плагин React
export default defineConfig({
  plugins: [react()],
  base: "./"
});
