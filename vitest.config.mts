import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    exclude: ["e2e/**", "e2e-fullflow/**", "node_modules/**"],
    // Typing-simulation tests can pass 5 s on a busy machine (seen in 2.8); a slow run is not a failure.
    testTimeout: 15_000,
  },
});
