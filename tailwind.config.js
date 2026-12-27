/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'farma-green': '#00994C',
        'farma-green-light': '#00B359',
        'farma-green-dark': '#007A3D',
        'clinical-blue': '#0284C7',
        'clinical-blue-light': '#0EA5E9',
        'warning-yellow': '#F59E0B',
        'warning-yellow-light': '#FBBF24',
        'alert-red': '#DC2626',
        'alert-red-light': '#EF4444',
        'sidebar-bg': '#1E293B',
        'sidebar-hover': '#334155',
        'sidebar-active': '#00994C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
