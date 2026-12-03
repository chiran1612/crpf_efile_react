import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        host:true,
        port: 5173,
        // 1011 START
        watch: {
            usePolling: true,
            interval: 1000,
            ignored: ['**/node_modules/**', '**/dist/**', '**/public/tinymce/**'],
        },
        // 1011 END
        proxy: {
            '/CRPF_EFILE': {
                // 1011 START
                target: 'http://localhost:8087',
                // 1011 END
                changeOrigin: true,
            },
        },
    },
});
