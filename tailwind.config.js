/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: {
          light: 'rgba(255, 255, 255, 0.08)',
          card: 'rgba(28, 14, 14, 0.65)',
          border: 'rgba(255, 255, 255, 0.12)',
          highlight: 'rgba(255, 255, 255, 0.25)',
        },
        brand: {
          primary: '#F97316', // Solar Flame Orange
          secondary: '#EF4444', // Molten Crimson Red
          accent: '#F59E0B', // Ember Amber Gold
          warm: '#E11D48', // Electric Rose Ember
          glow: '#FB923C', // Blaze Glow
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glass-glow-orange': '0 0 24px 3px rgba(249, 115, 22, 0.28)',
        'glass-glow-red': '0 0 24px 3px rgba(239, 68, 68, 0.25)',
        'glass-glow-amber': '0 0 24px 3px rgba(245, 158, 11, 0.25)',
      }
    },
  },
  plugins: [],
}
