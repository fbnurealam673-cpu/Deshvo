module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--primary) / <alpha-value>)',
        pdark: 'rgb(var(--primary-dark) / <alpha-value>)',
      },
      fontFamily: { sans: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'Kalpurush', 'SolaimanLipi', 'Nirmala UI', 'Vrinda', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
