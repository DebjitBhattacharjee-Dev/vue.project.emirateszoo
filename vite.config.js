import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [vue()],

  // In production (bench), assets are served from /assets/epzr_one/epzr-one/
  // In development (localhost:5173), base is / so HMR works normally
  base: command === 'build' ? '/assets/epzr_one/epzr-one/' : '/',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  build: {
    // Output directly into Frappe app's public folder — committed to git
    outDir: './epzr_one/public/epzr-one',
    emptyOutDir: true,

    rollupOptions: {
      output: {
        // Stable filenames (no hashes) so epzr-one.html can reference them reliably
        entryFileNames: 'main.js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css'
          return 'assets/[name][extname]'
        },
      },
    },
  },

  server: {
    port: 5173,
    // In development, proxy Frappe API calls to local ERPNext server
    // Change the target to your local ERPNext URL if testing live API
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        // Only active if you have ERPNext running locally; mocks are used otherwise
      },
    },
  },
}))
