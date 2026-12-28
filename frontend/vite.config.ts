import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, mode }) => {
  // A production build without the backend URL would quietly call localhost
  // in every visitor's browser, so stop the build instead.
  if (command === "build") {
    // loadEnv reads .env files and VITE_* variables from the shell or CI.
    const env = loadEnv(mode, ".", "VITE_");
    if (!env.VITE_API_BASE_URL) {
      throw new Error(
        "VITE_API_BASE_URL is not set. Set it to the backend URL, e.g. https://<app>.azurewebsites.net/api/v1",
      );
    }
  }

  return {
    plugins: [react()],
  };
});
