/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#0E0F12',
          surface: '#17191E',
          card: '#1F222A',
          border: 'rgba(255, 255, 255, 0.08)',
          orange: '#FF5722',
          orangeHover: '#F4511E',
          amber: '#F59E0B',
          muted: '#9CA3AF'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
