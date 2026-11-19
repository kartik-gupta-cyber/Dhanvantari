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
        dhanvantari: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#0f5132', // Deep medical green
          850: '#0e4d44',
          900: '#0a3d24',
          950: '#0c3933', // Deep medical pine
          pine: '#0c3933',
          pineDark: '#0e4d44',
        },
        tealMed: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(10, 61, 36, 0.08), 0 4px 6px -2px rgba(10, 61, 36, 0.03)',
        'elevated': '0 10px 25px -5px rgba(10, 61, 36, 0.1), 0 8px 10px -6px rgba(10, 61, 36, 0.05)',
      }
    },
  },
  plugins: [],
};

export default config;
