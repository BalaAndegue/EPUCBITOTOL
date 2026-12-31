import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./components/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: { nav: '1120px' },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        brand: {
          DEFAULT: 'var(--violet)',
          deep: 'var(--violet-deep)',
          soft: 'var(--violet-soft)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          soft: 'var(--ink-soft)',
        },
        // Le blanc du site : jamais de blanc pur.
        white: 'rgb(255 253 248 / <alpha-value>)',
        page: 'var(--page)',
        paper: 'var(--paper)',
        line: 'var(--line)',
        gold: {
          DEFAULT: 'var(--gold)',
          ink: 'var(--gold-ink)',
        },
        danger: 'var(--danger)',

        // Noms attendus par les composants de components/ui
        background: 'var(--page)',
        foreground: 'var(--ink)',
        card: { DEFAULT: 'var(--white)', foreground: 'var(--ink)' },
        popover: { DEFAULT: 'var(--white)', foreground: 'var(--ink)' },
        primary: { DEFAULT: 'var(--violet)', foreground: 'var(--white)' },
        secondary: { DEFAULT: 'var(--violet-soft)', foreground: 'var(--violet-deep)' },
        muted: { DEFAULT: 'var(--paper)', foreground: 'var(--ink-soft)' },
        accent: { DEFAULT: 'var(--violet-soft)', foreground: 'var(--violet-deep)' },
        destructive: { DEFAULT: 'var(--danger)', foreground: 'var(--white)' },
        border: 'var(--line)',
        input: 'var(--line)',
        ring: 'var(--violet)',
        chart: {
          '1': 'var(--violet)',
          '2': 'var(--gold)',
          '3': 'var(--violet-deep)',
          '4': 'var(--ink-soft)',
          '5': 'var(--ink)',
        },
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
