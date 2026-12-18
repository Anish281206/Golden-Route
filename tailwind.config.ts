import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#236F9D",
          dark: "#1E638F",
          soft: "#EAF5FB",
        },
        ink: "#183247",
        muted: "#607789",
        canvas: "#FFFFFF",
        line: "#DFE9EF",
      },
      boxShadow: {
        panel: "0 8px 26px rgba(20, 61, 86, 0.06)",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
