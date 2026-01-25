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
        // Clay/Stone 톤 (designref.md 기반)
        clay: {
          bg: '#FBFAF8',
          accent: '#EBE9E4',
          dark: '#1A1A1A',
        },
        stone: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        // 보조 색상 (Purple accent)
        accent: {
          DEFAULT: '#764BA2',
          light: '#9F7AEA',
          dark: '#5A3A7A',
        },
        // 레거시 지원 (기존 컴포넌트 호환성)
        primary: {
          DEFAULT: '#764BA2',
          dark: '#5A3A7A',
          light: '#9F7AEA',
        },
        secondary: {
          DEFAULT: '#78716c',
          dark: '#57534e',
          light: '#a8a29e',
        },
      },
      fontFamily: {
        sans: [
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'sans-serif',
        ],
        display: ['Playfair Display', 'serif'],
        eulyoo: ['Eulyoo1945', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #764BA2 0%, #5A3A7A 100%)',
        'gradient-clay': 'linear-gradient(180deg, #FBFAF8 0%, #EBE9E4 100%)',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(28, 25, 23, 0.08)',
        DEFAULT: '0 4px 6px rgba(28, 25, 23, 0.1)',
        md: '0 4px 6px rgba(28, 25, 23, 0.1)',
        lg: '0 10px 15px rgba(28, 25, 23, 0.1)',
        xl: '0 20px 25px rgba(28, 25, 23, 0.15)',
        '2xl': '0 25px 50px rgba(28, 25, 23, 0.25)',
        accent: '0 10px 30px rgba(118, 75, 162, 0.2)',
        inner: 'inset 0 2px 4px rgba(28, 25, 23, 0.06)',
      },
    },
  },
  plugins: [],
}
export default config
