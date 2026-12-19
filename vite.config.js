import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => ({
  base: process.env.VERCEL
    ? "/"
    : command === "build"
      ? "/batikrianakesuma-web-v2/"
      : "/",
  plugins: [react(), tailwindcss()],
}));
