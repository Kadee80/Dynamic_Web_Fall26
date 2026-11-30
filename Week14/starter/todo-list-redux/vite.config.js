import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    // db.json sits inside the project, so every write json-server makes
    // looks like a source change and Vite reloads the page. That reload
    // refetches the list, which can hide a broken reducer: the screen
    // looks right because the page restarted, not because your code works.
    watch: {
      ignored: ['**/db.json'],
    },
  },
})
