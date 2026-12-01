import tailwindcss from '@tailwindcss/vite'
import ssrAdapter from '@sveltejs/adapter-node'
import vercelAdapter from '@sveltejs/adapter-vercel'
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '0.0.0.0'
  },
  plugins: [
    tailwindcss(),
    sveltekit({
      preprocess: [vitePreprocess()],
      adapter: process.env.VERCEL ? vercelAdapter() : ssrAdapter()
    })
  ],
  build: {
    cssCodeSplit: true
  },
  ssr: {
    noExternal: []
  }
})
