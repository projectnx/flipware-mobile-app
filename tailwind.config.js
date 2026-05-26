/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      borderRadius: {
        mobile: '18px',
        'mobile-sm': '12px',
        'mobile-lg': '24px',
      },
      boxShadow: {
        mobile: '0 1px 2px rgba(15, 23, 42, 0.08), 0 8px 24px rgba(15, 23, 42, 0.06)',
        'mobile-raised': '0 12px 32px rgba(15, 23, 42, 0.14)',
        'mobile-sheet': '0 -16px 48px rgba(15, 23, 42, 0.22)',
      },
      colors: {
        app: {
          bg: 'var(--app-bg)',
          surface: 'var(--app-surface)',
          elevated: 'var(--app-elevated)',
          line: 'var(--app-line)',
          text: 'var(--app-text)',
          muted: 'var(--app-muted)',
          primary: 'var(--app-primary)',
          'primary-soft': 'var(--app-primary-soft)',
          success: 'var(--app-success)',
          warning: 'var(--app-warning)',
          danger: 'var(--app-danger)',
        },
      },
      animation: {
        fadeIn: 'fadeIn 1s ease-in forwards',
        fadeUp: 'fadeUp 0.8s ease-out forwards',
        slideUpSoft: 'slideUpSoft 0.7s ease-out forwards',
      },
      transitionDelay: {
        150: '150ms',
        300: '300ms',
      },
    },
  },
  plugins: [],
};
