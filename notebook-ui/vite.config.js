import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    outDir: '../blogs/static/blogs/notebook',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/notebook.js',
        assetFileNames: asset => asset.names.some(name => name.endsWith('.css'))
          ? 'assets/notebook.css' : 'assets/[name]-[hash][extname]'
      }
    }
  }
})
