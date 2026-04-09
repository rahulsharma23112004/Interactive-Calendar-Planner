/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 20px 60px rgba(0,0,0,0.08)',
      },
      borderRadius: {
        xl: '1rem',
      },
      colors: {
        bg: 'var(--bg)',
        text: 'var(--text)',
        'text-h': 'var(--text-h)',
        border: 'var(--border)',
        accent: 'var(--accent)',
        'accent-bg': 'var(--accent-bg)',
        'accent-border': 'var(--accent-border)',
      },
    },
  },
  plugins: [],
};

