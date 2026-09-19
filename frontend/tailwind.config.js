/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        quest: {
          bg: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          gold: '#f59e0b',
          purple: '#8b5cf6',
          cyan: '#06b6d4',
          neon: '#10b981',
        },
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite',
        'level-up': 'levelUp 0.8s ease-out forwards',
        'complete-pop': 'completePop 0.5s ease-out forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(139, 92, 246, 0.5)' },
          '50%': { boxShadow: '0 0 25px rgba(139, 92, 246, 0.8)' },
        },
        levelUp: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '50%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        completePop: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
