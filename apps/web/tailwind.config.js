/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './apps/web/src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      borderWidth: {
        '3': '3px',
      },
      fontFamily: {
        // Distinct tokens keep the visual hierarchy intentional while both
        // families retain Vietnamese glyph coverage through next/font.
        display: ['var(--font-plus-jakarta-sans)', 'system-ui', 'sans-serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Legacy amber/yellow utilities share the new blue palette so older screens
        // remain consistent while they migrate to semantic tokens.
        amber: { 50: '#F0F8FC', 100: '#DFEFF7', 200: '#C9E5F2', 300: '#B8DDF2', 400: '#B8DDF2', 500: '#91C5E2', 600: '#4B89A9', 700: '#245D7A', 800: '#17465E', 900: '#123448', 950: '#0F293A' },
        yellow: { 50: '#F0F8FC', 100: '#DFEFF7', 200: '#C9E5F2', 300: '#B8DDF2', 400: '#B8DDF2', 500: '#91C5E2', 600: '#4B89A9', 700: '#245D7A', 800: '#17465E', 900: '#123448', 950: '#0F293A' },
        kid: {
          cream: '#FAFBF9',
          card: '#FFFFFF',
          border: '#DCE8EC',
          surface: '#EEF5F7',
          // Vibrant playful tones with matching 3D shadow depths
          yellow: '#B8DDF2',
          'yellow-deep': '#76ACC9',
          green: '#C5E8D5',
          'green-deep': '#75B697',
          orange: '#F7D1C8',
          'orange-deep': '#C99084',
          blue: '#B8DDF2',
          'blue-deep': '#76ACC9',
          purple: '#DDD2F0',
          'purple-deep': '#AA98CA',
          coral: '#F7D1C8',
          'coral-deep': '#C99084',
          dark: '#2D3748',
          muted: '#718096',
        },
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'tactile-yellow': '0 4px 0 0 #76ACC9',
        'tactile-green': '0 4px 0 0 #75B697',
        'tactile-orange': '0 4px 0 0 #C99084',
        'tactile-blue': '0 4px 0 0 #76ACC9',
        'tactile-purple': '0 4px 0 0 #AA98CA',
        'tactile-coral': '0 4px 0 0 #C99084',
        'tactile-white': '0 4px 0 0 #CEDDE3',
      },
      borderRadius: {
        '2.5xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};
