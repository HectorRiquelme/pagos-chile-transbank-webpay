/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        webpay: {
          red: '#E30613',
          darkred: '#B3040F',
          gray: '#4A4A4A'
        }
      }
    }
  },
  plugins: []
};
