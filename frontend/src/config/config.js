// One place for the frontend configuration. VITE_* values are set at build time.
export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || "http://localhost:8000",
  },
  // Sign-in methods that are switched on. Email code and Apple wait for their backend stories (S-31, S-32).
  features: {
    emailSignIn: import.meta.env.VITE_FEATURE_EMAIL_SIGNIN === "1",
    appleSignIn: import.meta.env.VITE_FEATURE_APPLE_SIGNIN === "1",
  },
  ui: {
    appName: "Know Cultures on Bridges",
  },
};
