import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        film: {
          black: "#0b0a08",
          coal: "#14120e",
          amber: "#d4a44c",
          cream: "#efe9dd",
          ivory: "#f3efe6",
          ink: "#1a1712",
          red: "#d9331f",
          clay: "#8a5a3b",
          smoke: "#9a938a",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      letterSpacing: { widest2: ".35em" },
    },
  },
  plugins: [],
};
export default config;
