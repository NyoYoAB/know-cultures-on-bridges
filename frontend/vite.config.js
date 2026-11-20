import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The game core is shared with the content tools (ADR-0003).
    fs: { allow: [".."] },
  },
  test: {
    include: ["src/**/*.test.{js,jsx}"],
    environment: "node",
  },
})
