/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Quicksand', 'sans-serif'],
        body: ['Benton Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          green: '#536A58',
          'green-dark': '#4B5A43',
          sage: '#8A9781',
          copper: '#CF9163',
          'copper-dark': '#9C4614',
          teal: '#6B9299',
          cream: '#F5EDE5',
          charcoal: '#3C3C3C',
        },
      },
    },
  },
  plugins: [],
};
