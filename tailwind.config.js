/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#111214', 800: '#1A1B1E', 700: '#232428', 600: '#2E3035' },
        ice: { DEFAULT: '#F5F4F0', 200: '#ECEBE6', 300: '#E2E1DB' },
        mist: '#A8A8A5',
        graphite: '#4A4C52',
        silver: '#C9CBCF',
        lens: { DEFAULT: '#269CC5', light: '#6CC3E0', dark: '#1B7598' },
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { tightest: '-0.045em' },
      maxWidth: { site: '1360px' },
      transitionTimingFunction: { lux: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
}
