// Note the extension: in a TypeScript project even the config is
// TypeScript. Nothing else about this file changes.
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
