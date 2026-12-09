/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { tea: '#2F5D3A', cream: '#F7F4EC', amber: '#C8892B', paid: '#3B7D4F', danger: '#B3261E' }, fontFamily: { sans: ['Inter', 'sans-serif'] } } },
  plugins: [],
};
