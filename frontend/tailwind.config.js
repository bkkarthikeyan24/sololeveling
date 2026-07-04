/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#070913',
        panel: '#101527',
        cyan: '#37d5ff',
        violet: '#8b5cf6',
        ember: '#f59e0b',
      },
      boxShadow: {
        neon: '0 0 28px rgba(55,213,255,.22)',
        violet: '0 0 34px rgba(139,92,246,.25)',
      },
      keyframes: {
        pulseRing: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(55,213,255,.35)' },
          '50%': { boxShadow: '0 0 0 12px rgba(55,213,255,0)' },
        },
        levelFlash: {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '20%, 80%': { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0', transform: 'scale(1.04)' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 2s infinite',
        levelFlash: 'levelFlash 2.2s ease-out forwards',
      },
    },
  },
  plugins: [],
};
