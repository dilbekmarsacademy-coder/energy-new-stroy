import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { visualizer } from 'rollup-plugin-visualizer'

const analyze = process.env.ANALYZE === '1'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    analyze &&
      (visualizer({
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
        template: 'treemap',
      }) as PluginOption),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Vite 8 (rolldown): manualChunks o'rniga advancedChunks guruhlari
        advancedChunks: {
          groups: [
            { name: 'three', test: /node_modules[\\/](three|three-stdlib|three-mesh-bvh|troika-[^\\/]+|postprocessing|maath|meshline|camera-controls|stats-gl|@monogrid)[\\/]/, priority: 30 },
            { name: 'r3f', test: /node_modules[\\/]@react-three[\\/]/, priority: 25 },
            { name: 'gsap', test: /node_modules[\\/](gsap|lenis)[\\/]/, priority: 20 },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'i18n', test: /node_modules[\\/](i18next|react-i18next|react-helmet-async)[\\/]/, priority: 15 },
            // react + umumiy kichik kutubxonalar (zustand) eng yuqori ustuvorlikda: aks holda ular r3f guruhiga
            // "tortilib", asosiy bundle three.js'ni oldindan yuklab qo'yadi
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run|zustand|use-sync-external-store)[\\/]/, priority: 40 },
          ],
        },
      },
    },
  },
})
