import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  root: "./.mgx/src",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./.mgx/src"),
    },
  },
  server: {
    fs: {
      allow: ["./.mgx/src"],
    },
  },
});
