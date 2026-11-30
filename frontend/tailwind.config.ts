import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "#0A84FF",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#3DDC97",
          foreground: "#000000",
        },
        dark: "#0D1117",
        light: "#F7FAFC",
      },
    },
  },
  plugins: [],
};
export default config;
