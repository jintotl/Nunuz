import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sky: { soft: "#BDE3FA", DEFAULT: "#7EC8F2", deep: "#4FA8DE" },
        mint: { soft: "#D3F5E4", DEFAULT: "#9DE3C1", deep: "#5FC494" },
        blush: { soft: "#FDE4EE", DEFAULT: "#F9C6D8", deep: "#F094B8" },
        sun: { soft: "#FEF4CE", DEFAULT: "#FDE9A9", deep: "#F7D262" },
        lav: { soft: "#E9E1FA", DEFAULT: "#CBB9F2", deep: "#A488E8" },
        peach: { soft: "#FFEBDF", DEFAULT: "#FFD8C2", deep: "#FFB48C" },
        cream: "#FFFDFA",
        ink: { DEFAULT: "#3D3A50", soft: "#6B6784", faint: "#9B97B2" },
      },
      fontFamily: {
        display: ["var(--font-baloo)", "cursive"],
        body: ["var(--font-poppins)", "sans-serif"],
      },
      borderRadius: { blob: "2.5rem" },
      boxShadow: {
        puff: "0 10px 30px -8px rgba(126, 200, 242, 0.35)",
        card: "0 6px 24px -6px rgba(61, 58, 80, 0.10)",
        lift: "0 16px 40px -10px rgba(61, 58, 80, 0.18)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        drift: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(16px)" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        drift: "drift 12s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
