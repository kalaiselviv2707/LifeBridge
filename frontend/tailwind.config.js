/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101B2D',
        primary: '#2563EB',
        emergency: '#DC2626',
        success: '#16A34A',
        surface: '#F5F7FB'
      }
    }
  },
  plugins: []
};
