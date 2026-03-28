import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F2E9D9',
          light: '#FAF6F0',
          dark: '#E8D5BE',
          border: '#D4C4AE',
          deep: '#D0B99A',
        },
        espresso: {
          DEFAULT: '#2C1A0E',
          light: '#4A3728',
          muted: '#7A6254',
        },
        caramel: {
          DEFAULT: '#8B5E3C',
          light: '#C49A72',
          pale: '#EDE0D0',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem',
      },
      letterSpacing: {
        widest: '0.25em',
        ultra: '0.35em',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
        blink: 'blink 1s step-end infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      boxShadow: {
        'warm-sm': '0 1px 3px rgba(44, 26, 14, 0.08)',
        'warm-md': '0 4px 16px rgba(44, 26, 14, 0.10)',
        'warm-lg': '0 8px 32px rgba(44, 26, 14, 0.12)',
        'warm-xl': '0 16px 48px rgba(44, 26, 14, 0.16)',
      },
    },
  },
  plugins: [],
}

export default config
