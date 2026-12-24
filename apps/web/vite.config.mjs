import { fileURLToPath } from 'node:url'
import { defineConfig, normalizePath } from 'vite'

const router = normalizePath(fileURLToPath(import.meta.resolve('react-router')))
// This app is entirely client-side. Move the router's directive to the
// top of the emitted client chunks, where it remains a directive after bundling.
export default defineConfig({
  plugins: [
    {
      name: 'preserve-router-client-boundary',
      apply: 'build',
      transform(code, id) {
        if (id !== router) return
        const first = this.parse(code).body[0]
        if (first?.directive === 'use client') {
          return code.slice(0, first.start) + code.slice(first.end)
        }
      },
    },
  ],
  build: { rolldownOptions: { output: { banner: '"use client";' } } },
})
