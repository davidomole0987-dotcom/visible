import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F6F2',
        ivory: '#F1EFE9',
        stone: '#E9E5DC',
        ink: '#252622',
        olive: { DEFAULT: '#A1A68F', deep: '#6E7360', soft: '#C9CCBC' },
        mist: '#D9D8D2',
        clay: '#8C6F56',
      },
      fontFamily: {
        serif: ['"Bodoni Moda Variable"', '"Bodoni Moda"', 'Didot', 'Georgia', 'serif'],
        sans: ['"Archivo Variable"', 'Archivo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['clamp(2.5rem, 5.2vw, 4.75rem)', { lineHeight: '0.98', letterSpacing: '-0.03em' }],
        headline: ['clamp(1.8rem, 3vw, 2.8rem)', { lineHeight: '1.02', letterSpacing: '-0.025em' }],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(37,38,34,0.04), 0 8px 24px -12px rgba(37,38,34,0.12)',
        lift: '0 2px 4px rgba(37,38,34,0.05), 0 22px 48px -20px rgba(37,38,34,0.28)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'none' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.2,.7,.2,1) both',
        marquee: 'marquee 60s linear infinite',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
export default config;
