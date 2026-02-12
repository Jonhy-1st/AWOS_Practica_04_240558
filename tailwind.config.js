/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./views/**/*.ejs", "./public/**/*.js"],
  theme: {
    extend: {
      colors: {
        facebook: '#1877F2',
        twitch: '#9146FF',
        twitter: '#1DA1F2',
        github: '#333333',
        discord: '#5865F2'
      }
    },
  },
  plugins: [],
}