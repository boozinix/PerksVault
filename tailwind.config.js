/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./utils/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: '#080B14',
        surface: '#0D1117',
        card: '#111827',
        border: '#1E2840',
        gold: '#C9A84C',
        coral: '#FF6B35',
        success: '#00C48C',
        warning: '#FFB547',
        'text-primary': '#F0F4FF',
        'text-secondary': '#8896B3',
        'text-muted': '#4A5680',
        pro: '#7C3AED',
      },
      borderRadius: {
        card: '12px',
        button: '8px',
        chip: '4px',
      },
    },
  },
  plugins: [],
};
