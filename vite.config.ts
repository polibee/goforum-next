import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  plugins: [react()],
  resolve: {
    preserveSymlinks: true,
    alias: {
      '@': path.resolve(__dirname, 'web/admin'),
    },
  },
  css: {
    postcss: {
      plugins: [
        tailwindcss(path.resolve(__dirname, 'tailwind.admin.config.js')),
        autoprefixer(),
      ],
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'web/static/dist'),
    emptyOutDir: false,
    manifest: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'web/admin/main.tsx'),
      output: {
        entryFileNames: 'admin.js',
        chunkFileNames: 'admin-[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'admin.css';
          }
          return 'admin-[name]-[hash][extname]';
        },
        inlineDynamicImports: true,
      },
    },
  },
});
