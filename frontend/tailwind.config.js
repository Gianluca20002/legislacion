/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Baloo 2"', '"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: { DEFAULT: '#324786', dark: '#24325E' },
        blue: { DEFAULT: '#4C63A8', light: '#E8EBF5' },
        green: { DEFAULT: '#57A43D', dark: '#3A7529' },
        bg: '#F2F1F0',
        card: '#FFFFFF',
        border: '#E6E4E1',
        ink: '#2B2B2E',
        muted: '#6A6969',
        link: '#4C63A8',
        areas: { DEFAULT: '#2554C7', dark: '#1B3E9E' },
        tramites: { DEFAULT: '#3F7D2E', dark: '#346A26' },
        municipio: { DEFAULT: '#76589A', dark: '#634A82' },
        search: { DEFAULT: '#467A36', dark: '#3A6A2C' },
        mark: '#FFE7A0',
      },
      boxShadow: {
        panel: '0 1px 3px rgba(50,71,134,.08)',
        card: '0 6px 18px rgba(50,71,134,.12)',
        dropdown: '0 10px 24px rgba(50,71,134,.14)',
      },
    },
  },
  plugins: [],
}
