import { defineConfig } from "vite";

// GitHub Pages serves the site from /garden-gate/.
// Dev and preview use the same base so asset paths match production.
export default defineConfig({
  base: "/garden-gate/",
  server: { host: "0.0.0.0", port: 5173 },
  preview: { host: "0.0.0.0", port: 4173 },
});
