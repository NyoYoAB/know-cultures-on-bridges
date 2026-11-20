// One place for the frontend configuration. VITE_* values are set at build time.
export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || "http://localhost:8000",
  },
  ui: {
    appName: "Know Cultures on Bridges",
  },
};
