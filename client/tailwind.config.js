/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2fbf4",
          100: "#e0f7e6",
          200: "#c1efcf",
          300: "#92e2a9",
          400: "#5bcd7c",
          500: "#35b45b",
          600: "#1b7a38",
          700: "#1f7a3b",
          800: "#1e6133",
          900: "#1a502d",
          950: "#092c17",
        },
        ink: {
          50: "#f7f9f7",
          100: "#ecefeb",
          200: "#d9dfd9",
          300: "#b9c4ba",
          400: "#5f7063",
          500: "#4f5f53",
          600: "#405046",
          700: "#3c4a40",
          800: "#27332b",
          900: "#141d17",
        },
        cream: {
          50: "#fdfcf7",
          100: "#faf7ec",
          200: "#f3edd8",
        },
        sun: {
          300: "#fde047",
          400: "#facc15",
          500: "#eab308",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 18px 40px -22px rgba(20, 45, 27, 0.28)",
        soft: "0 10px 30px -18px rgba(20, 45, 27, 0.25)",
        lift: "0 24px 55px -20px rgba(20, 45, 27, 0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(-8px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        pop: {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-600px 0" },
          "100%": { backgroundPosition: "600px 0" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 9s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "toast-in": "toast-in 0.2s ease-out both",
        pop: "pop 0.25s ease-out both",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};
