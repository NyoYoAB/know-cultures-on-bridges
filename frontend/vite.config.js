import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // "prompt": a new version waits until the player accepts, so a level is never interrupted (S-28).
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Know Cultures on Bridges",
        short_name: "Bridges",
        description: "A playful crossword game for learning English on bridges around the world.",
        start_url: "/",
        display: "standalone",
        // Icons are added with the store assets (UI developer).
      },
      workbox: {
        // Shell, bundled level content and fonts/art/audio are precached for offline play (FR-11).
        globPatterns: ["**/*.{js,css,html,json,svg,png,webp,woff2,mp3,ogg,m4a}"],
        // Deep links open the app shell, but never an API route.
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [new RegExp("^/api/")],
        // No runtime caching rule: API responses are never cached.
        runtimeCaching: [],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  server: {
    // The game core is shared with the content tools (ADR-0003).
    fs: { allow: [".."] },
  },
  test: {
    include: ["src/**/*.test.{js,jsx}"],
    environment: "node",
    coverage: {
      include: ["src/game/core/**"],
      exclude: ["src/game/core/**/*.test.js", "src/game/core/types.js", "src/game/core/fixtures.js"],
      // The game core is shared with the validator: keep it well tested (S-04).
      thresholds: { lines: 90 },
    },
  },
})
