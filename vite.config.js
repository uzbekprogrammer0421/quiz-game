import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Localhost ni barcha qurilmalarda ochish
    port: 5173, // Portni majburlab qo‘yish
    open: true, // Brauzerni avtomatik ochish
  },
});
