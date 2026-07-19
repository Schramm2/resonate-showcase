import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./views/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./*.{js,ts,jsx,tsx,mdx}", // Include root files like App.tsx
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Avenir Next', 'Avenir', 'Segoe UI', 'sans-serif'],
        mono: ['SFMono-Regular', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          light: 'rgb(var(--ink-light) / <alpha-value>)',
          faint: 'rgb(var(--ink-faint) / <alpha-value>)'
        },
        paleslate: {
          DEFAULT: 'rgb(var(--paleslate) / <alpha-value>)',
          dark: 'rgb(var(--paleslate-dark) / <alpha-value>)',
        },
        azure: {
          DEFAULT: 'rgb(var(--azure) / <alpha-value>)',
          hover: 'rgb(var(--azure-hover) / <alpha-value>)',
          light: 'rgb(var(--azure-light) / <alpha-value>)',
          faint: 'rgb(var(--azure-faint) / <alpha-value>)'
        },
        highlight: {
          DEFAULT: 'rgb(var(--highlight) / <alpha-value>)',
          light: 'rgb(var(--highlight-light) / <alpha-value>)',
          dark: 'rgb(var(--highlight-dark) / <alpha-value>)',
        },
        gunmetal: {
          DEFAULT: 'rgb(var(--gunmetal) / <alpha-value>)',
          light: 'rgb(var(--gunmetal-light) / <alpha-value>)',
        },
        success: {
          DEFAULT: 'rgb(var(--success) / <alpha-value>)',
          hover: 'rgb(var(--success-hover) / <alpha-value>)'
        }
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scan': {
          '0%': { top: '0%', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { top: '100%', opacity: '0' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0)' },
          '100%': { transform: 'scale(1)' },
        },
        'zoom-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        }
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out',
        'scan': 'scan 3s ease-in-out infinite',
        'scale-in': 'scale-in 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'zoom-in': 'zoom-in 0.3s ease-out',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    // Plugin for 3D transforms
    function ({ addUtilities }: { addUtilities: any }) {
      addUtilities({
        '.perspective-1000': {
          'perspective': '1000px',
        },
        '.transform-style-3d': {
          'transform-style': 'preserve-3d',
        },
        '.rotate-y-12': {
          'transform': 'rotateY(12deg)',
        },
        '.rotate-y-0': {
          'transform': 'rotateY(0deg)',
        },
      })
    }
  ],
};
export default config;
