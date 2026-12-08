import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    build: {
        rollupOptions: {
            output: {
                // Split rarely-changing vendor code into its own long-cached chunks, so the
                // app chunk stays small and repeat visits re-download far less. Leaflet is
                // already isolated via the lazily-loaded map route.
                manualChunks: {
                    'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                    'vendor-supabase': ['@supabase/supabase-js'],
                },
            },
        },
    },
    server: {
        port: 5173,
        host: true,
    },
});
