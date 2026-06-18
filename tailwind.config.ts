import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light, premium, dusty palette
        bone: "#F7F4EF",      // off-white base
        parchment: "#EFE9DF", // dusty paper
        sand: "#E2D9C9",      // warm grey-beige
        ash: "#9A938A",       // dusty grey
        graphite: "#3B3733",  // soft near-black text
        gold: {
          DEFAULT: "#B8923E",
          soft: "#C9A862",
          deep: "#8C6D27",
        },
        maroon: {
          DEFAULT: "#6E2233",
          soft: "#8A3247",
          deep: "#511522",
        },
      },
      fontFamily: {
        // Roman / classical display
        display: ["var(--font-cinzel)", "Trajan Pro", "Times New Roman", "serif"],
        body: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        premium: "0 20px 60px -25px rgba(59,55,51,0.45)",
        gold: "0 0 0 1px rgba(184,146,62,0.35), 0 18px 45px -20px rgba(184,146,62,0.45)",
      },
      backgroundImage: {
        "gold-sheen":
          "linear-gradient(110deg, #8C6D27 0%, #C9A862 35%, #F3E3B8 50%, #C9A862 65%, #8C6D27 100%)",
        "paper-grain":
          "radial-gradient(circle at 20% 20%, rgba(184,146,62,0.06), transparent 40%), radial-gradient(circle at 80% 70%, rgba(110,34,51,0.05), transparent 45%)",
      },
      keyframes: {
        sheen: {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
        floatUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulseSoft: {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        sheen: "sheen 6s linear infinite",
        floatUp: "floatUp 0.7s ease-out both",
        pulseSoft: "pulseSoft 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
