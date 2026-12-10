/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce6f2',
          200: '#bccde3',
          300: '#8fadcf',
          400: '#5f88b8',
          500: '#3d6b9e',
          600: '#2d5382',
          700: '#264369',
          800: '#223a57',
          900: '#16273c',
          950: '#0d1a2b',
        },
        skyblue: {
          50: '#eff8ff',
          100: '#dbedff',
          200: '#bfe1ff',
          300: '#92cfff',
          400: '#5db4fb',
          500: '#3795f5',
          600: '#1f78e8',
          700: '#1860d4',
          800: '#1b4fab',
          900: '#1d4387',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(13, 26, 43, 0.05), 0 8px 24px -8px rgba(13, 26, 43, 0.12)',
        'card-hover': '0 2px 4px rgba(13, 26, 43, 0.06), 0 16px 40px -12px rgba(13, 26, 43, 0.22)',
      },
    },
  },
  plugins: [],
};
