import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F4F1',   // pearl — page
        ivory: '#FBFAF7',   // raised surface
        white: '#FFFFFF',
        stone: '#ECE8E0',   // muted stone — fills, placeholders
        ink: '#1C1C1A',     // charcoal
        olive: { DEFAULT: '#A49C8E', deep: '#6F685D', soft: '#D9D3C7' }, // stone accents (name kept for compatibility)
        mist: '#E3DFD6',    // hairlines
        clay: '#8C6F56',
      },
      fontFamily: {
        serif: ['"Bodoni Moda Variable"', '"Bodoni Moda"', 'Didot', 'Georgia', 'serif'],
        sans: ['"Inter Tight Variable"', '"Archivo Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['clamp(2.25rem, 4vw, 3.5rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        headline: ['clamp(1.6rem, 2.4vw, 2.25rem)', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
      },
      boxShadow: {
        soft: 'none',
        lift: '0 30px 80px -40px rgba(28,28,26,0.35)',
      },
      borderRadius: { xl2: '6px', '2xl': '8px', xl: '6px', lg: '4px' },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'none' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.2,.7,.2,1) both',
        marquee: 'marquee 90s linear infinite',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
export default config;
