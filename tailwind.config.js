/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          sidebar: '#213D48',
          sidebarHover: '#2C4F5E',
          sidebarActive: '#DCEEF3',
          sidebarActiveText: '#1A333E',
          canvas: '#DCEEF3',
          card: '#FFFFFF',
          border: '#B8D4DE',
          textDark: '#162B33',
          barFill: '#507382',
          barTrack: '#E4EFF3',
          mintBadge: '#E2F1EE',
          amberRisk: '#D99B78',
          slateRisk: '#DCE8EE',
          coralAlert: '#D9826C'
        }
      }
    },
  },
  plugins: [],
}
