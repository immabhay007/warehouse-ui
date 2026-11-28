import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // loadEnv with prefixes="" reads .env files AND real process env vars.
  const env = loadEnv(mode, ".", "");
  const apiBase =
    env.VITE_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    env.API_BASE_URL ||
    "";

  return {
    plugins: [react()],
    server: {
      host: env.HOST || "0.0.0.0",
      port: Number(env.PORT || 5173),
      strictPort: true,
    },
    define: {
      __API_BASE_URL__: JSON.stringify(apiBase),
    },
  };
});