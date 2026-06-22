import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        fairway: "#2f6f4e",
        ink: "#17211c",
        mist: "#f4f7f2"
      }
    }
  },
  plugins: []
};

export default config;
