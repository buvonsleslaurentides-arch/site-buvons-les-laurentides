/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Guide des normes graphiques : Sango (titres) et Benton Sans (texte).
        // Substituts web libres en attendant des licences web : Barlow Condensed et Libre Franklin.
        display: ['Sango', 'Barlow Condensed', 'Arial Narrow', 'sans-serif'],
        body: ['Benton Sans', 'Libre Franklin', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        sans: ['Benton Sans', 'Libre Franklin', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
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
        // Noms du guide des normes graphiques
        vert: { DEFAULT: '#536A58', sombre: '#4B5A43', doux: '#8A9781' },
        biere: '#CF9163',
        feuille: '#9C4614',
        riviere: '#6B9299',
        sable: '#F5EDE5',
        cendres: '#3C3C3C',
      },
    },
  },
  plugins: [],
};
