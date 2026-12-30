const { fontFamily } = require('tailwindcss/defaultTheme.js');

const wrapper = process.env.IMPORTANT_WRAPPER && process.env.IMPORTANT_WRAPPER !== '.undefined' ? process.env.IMPORTANT_WRAPPER : false;
/** @type {import('tailwindcss').Config} */
module.exports = {
  important: wrapper,
  content: process.env.TAILWIND_CONTENT
    ? [process.env.TAILWIND_CONTENT]
    : [
      './scripts/**/*.js',
      './blocks/**/*.js',
      './templates/**/*.js',
      './**/*.html',
    ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Noto Sans', ...fontFamily.sans],
        noto: ['Noto Sans', ...fontFamily.sans],
        heading: ['Lubalin Graph Std', ...fontFamily.sans],
        serif: ['sans-serif'],
      },
      colors: {
        gradient: 'linear-gradient(90.42deg, #4BA6B3 0.44%, #C9D3B7 35.08%, #FF8730 69.72%, #C54428 99.71%)',
        grey: {
          0: '#CDCFD0',
          5: '#F2F2F2',
          10: '#E6E7E7',
          15: '#9CA0A0',
          17: '#939D9D',
          20: '#65797C',
          30: '#435656',
          35: '#454545',
          40: '#2a3c3c',
          neutral: '#6c7979',
          dark: '#071112',
        },
        'interactive-grey-transparent-hover': 'rgba(7, 17, 18, 0.05)',

        orange: {
          default: '#FF7223',
          5: '#FFF1E9',
          10: '#FFE3D3',
          15: '#FFD5BD',
          20: '#FFC7A7',
          30: '#FFAA7B',
          50: '#FF8E4F',
          70: '#994415',
          90: '#662E0E',
        },

        blue: {
          active: '#39868E',
          default: '#378189',
          hover: '#2A5F65',
          0: '#49A8B2',
          5: '#EDF6F7',
          10: '#DBEEF0',
          15: '#C8E5E8',
          20: '#B6DCE0',
          30: '#92CBD1',
          40: '#6DB9C1',
          60: '#3A868E',
          70: '#2C656B',
          80: '#1D4347',
          90: '#0F2224',
          95: '#071112',
        },
      },
      keyframes: {
        shimmer: {
          '100%': {
            transform: 'translateX(100%)',
          },
        },
      },
      screens: {
        ty: '476px',
      },
    },
  },
  plugins: [
    function addCustomUtilities({ addUtilities }) {
      addUtilities({
        /* Hide scrollbars but preserve scroll functionality */
        '.no-scrollbar': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
        '.no-scrollbar::-webkit-scrollbar': {
          display: 'none',
        },
      });
    },
  ],
};
