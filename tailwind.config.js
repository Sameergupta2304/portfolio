/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F5EF',
        sand: '#F0EDE5',
        champagne: '#E9E4D9',
        taupe: '#C4B69C',
        gold: '#9C896A',
        ink: '#292820',
        muted: '#777368',
        line: '#E5E0D5',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        label: '0.28em',
      },
      maxWidth: {
        container: '1320px',
        prose: '68ch',
      },
      boxShadow: {
        lux: '0 30px 80px -48px rgba(41, 40, 32, 0.35)',
        glass:
          '0 24px 60px -32px rgba(41,40,32,0.25), inset 0 1px 0 rgba(255,255,255,0.8)',
      },
      transitionTimingFunction: {
        lux: 'cubic-bezier(.22,1,.36,1)',
      },
      keyframes: {
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        'drift-slow': {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(2%, -3%, 0) scale(1.06)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        'float-soft': 'float-soft 9s ease-in-out infinite',
        'drift-slow': 'drift-slow 22s ease-in-out infinite',
        'fade-up': 'fade-up .8s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [],
};
