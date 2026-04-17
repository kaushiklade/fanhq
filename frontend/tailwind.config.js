/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        barlow: ['Barlow', 'sans-serif'],
        condensed: ['"Barlow Condensed"', 'sans-serif'],
      },
      colors: {
        bg:      '#08090B',
        surface: '#0F1115',
        card:    '#14171D',
        border:  '#1E2530',
        text:    '#EDF0F4',
        muted:   '#5A6478',
        dim:     '#8A96A8',
        accent:  '#E8FF47',
        danger:  '#FF4444',
        warn:    '#FF8C42',
        good:    '#2EE89A',
        info:    '#4DA8FF',
        purple:  '#A78BFA',
      },
      borderRadius: {
        xl2: '14px',
        xl3: '16px',
        phone: '46px',
      }
    },
  },
  plugins: [],
}
