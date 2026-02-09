/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'custom-primary': 'var(--custom-primary)',
        'custom-secondary': 'var(--custom-secondary)',
        'custom-accent': 'var(--custom-accent)',
        'custom-background': 'var(--custom-background)',
        'custom-surface': 'var(--custom-surface)',
        'custom-text': 'var(--custom-text)',
        'custom-text-secondary': 'var(--custom-text-secondary)',
      },
    },
  },
  plugins: [],
};
