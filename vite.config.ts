import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const isOffline = mode === 'offline';
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      ...(isOffline ? [viteSingleFile()] : []),
    ],
    build: {
      outDir: isOffline ? 'dist-offline' : 'dist',
      emptyOutDir: true,
      assetsInlineLimit: isOffline ? 100000000 : 4096,
      chunkSizeWarningLimit: 1200,
    },
  };
});
