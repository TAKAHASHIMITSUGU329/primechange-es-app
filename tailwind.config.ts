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
        brand: {
          DEFAULT: '#c23b3a',
          light: '#d4605f',
          dark: '#a32e2d',
          50: '#fef2f2',
          100: '#fde3e3',
          500: '#c23b3a',
          600: '#a32e2d',
          700: '#8b2524',
        },
        charcoal: {
          DEFAULT: '#333333',
          light: '#555555',
          dark: '#1a1a1a',
        },
        surface: {
          DEFAULT: '#ffffff',
          secondary: '#f7f7f7',
          tertiary: '#f0f0f0',
        },
        border: {
          DEFAULT: '#e5e5e5',
          light: '#f0f0f0',
          dark: '#cccccc',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#156082',
        tier: {
          excellent: '#10B981',
          good: '#3B82F6',
          fair: '#F59E0B',
          poor: '#EF4444',
        },
      },
      fontFamily: {
        sans: [
          '"游ゴシック体"', 'YuGothic', '"游ゴシック Medium"',
          '"Yu Gothic Medium"', '"游ゴシック"', '"Yu Gothic"',
          '"Noto Sans JP"', 'sans-serif',
        ],
      },
      borderRadius: {
        pill: '100vh',
      },
      boxShadow: {
        card: 'rgba(100,100,111,0.2) 0px 7px 29px 0px',
        soft: '0 2px 8px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
export default config
